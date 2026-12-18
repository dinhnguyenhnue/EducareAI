import fs from "node:fs";
import path from "node:path";
import {
  HOC_LIEU_ROOT_DEFAULTS,
  type HocLieuCatalog,
  type HocLieuItem,
  type HocLieuRootKey,
} from "./types";

/**
 * Kho học liệu Tin học: đọc data/hoc-lieu/catalog.json (do scripts/hoc-lieu/build-catalog.ts sinh ra)
 * và data/hoc-lieu/overrides.json (thầy sửa tay khi máy ghép sai bài). Không chạm cơ sở dữ liệu.
 */

const DATA_DIR = path.join(process.cwd(), "data", "hoc-lieu");

/** overrides.json: { "<itemId>": ["<sgkSlug>", ...] } — mảng rỗng để gỡ khỏi mọi bài. */
type Overrides = Record<string, string[]>;

let cache: { mtimeMs: number; catalog: HocLieuCatalog } | null = null;

function readJson<T>(file: string, fallback: T): T {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8")) as T;
  } catch {
    return fallback;
  }
}

export function getHocLieuCatalog(): HocLieuCatalog {
  const catalogFile = path.join(DATA_DIR, "catalog.json");
  const overridesFile = path.join(DATA_DIR, "overrides.json");
  let mtimeMs = 0;
  try {
    mtimeMs = Math.max(
      fs.statSync(catalogFile).mtimeMs,
      fs.existsSync(overridesFile) ? fs.statSync(overridesFile).mtimeMs : 0
    );
  } catch {
    return { generatedAt: "", sources: [], items: [] };
  }
  if (cache && cache.mtimeMs === mtimeMs) return cache.catalog;

  const raw = readJson<HocLieuCatalog>(catalogFile, { generatedAt: "", sources: [], items: [] });
  const overrides = readJson<Overrides>(overridesFile, {});
  const items = raw.items.map((item) =>
    Array.isArray(overrides[item.id])
      ? { ...item, sgkSlugs: overrides[item.id], matchBy: "tieu-de" as const }
      : item
  );
  const catalog = { ...raw, items };
  cache = { mtimeMs, catalog };
  return catalog;
}

export interface LessonHocLieu {
  slides: HocLieuItem[];
  videos: HocLieuItem[];
  teacherDocs: HocLieuItem[];
}

export function getHocLieuForLesson(
  sgkSlug: string,
  options: { includeTeacherOnly: boolean }
): LessonHocLieu {
  const items = getHocLieuCatalog().items.filter(
    (i) => i.sgkSlugs.includes(sgkSlug) && (options.includeTeacherOnly || i.audience === "all")
  );
  // Video YouTube trước (xem được ở mọi nơi), video trên máy sau.
  const videoOrder = (i: HocLieuItem) => (i.kind === "video-youtube" ? 0 : 1);
  return {
    slides: items.filter((i) => i.kind === "slide-canva"),
    videos: items
      .filter((i) => i.kind === "video-youtube" || i.kind === "video-bai-giang")
      .sort((a, b) => videoOrder(a) - videoOrder(b)),
    teacherDocs: items.filter((i) => i.kind === "khbd" || i.kind === "slide-pptx"),
  };
}

export function getHocLieuItem(id: string): HocLieuItem | null {
  return getHocLieuCatalog().items.find((i) => i.id === id) ?? null;
}

/**
 * File trên máy chỉ phát được khi web chạy trên chính máy đó (bản dev),
 * hoặc khi bật HOC_LIEU_LOCAL_FILES=1. Bản triển khai trên Vercel không có ổ D:.
 */
export function isLocalFileServingEnabled(env: Record<string, string | undefined> = process.env): boolean {
  if (env.HOC_LIEU_LOCAL_FILES === "0") return false;
  return env.NODE_ENV !== "production" || env.HOC_LIEU_LOCAL_FILES === "1";
}

export function rootDir(key: HocLieuRootKey, env: Record<string, string | undefined> = process.env): string {
  return env[`HOC_LIEU_ROOT_${key}`] || HOC_LIEU_ROOT_DEFAULTS[key];
}

/** Trả về đường dẫn tuyệt đối nếu file tồn tại và nằm trong thư mục gốc đã khai báo. */
export function resolveLocalFile(item: HocLieuItem): string | null {
  if (!item.file) return null;
  const root = path.resolve(rootDir(item.file.root));
  const full = path.resolve(root, item.file.rel);
  if (full !== root && !full.startsWith(root + path.sep)) return null;
  return fs.existsSync(full) ? full : null;
}

/** Chuyển học liệu của một bài sang dữ liệu cho LessonHocLieuPanel (chạy phía server). */
export function buildLessonPanelData(sgkSlug: string, options: { isTeacher: boolean }) {
  const { slides, videos, teacherDocs } = getHocLieuForLesson(sgkSlug, {
    includeTeacherOnly: options.isTeacher,
  });
  const localOk = isLocalFileServingEnabled();
  const fileHref = (id: string) => `/api/hoc-lieu/tep/${id}`;

  return {
    videos: videos
      .map((v) =>
        v.kind === "video-youtube" && v.embedUrl
          ? { id: v.id, title: v.title, mode: "youtube" as const, src: v.embedUrl, url: v.url }
          : localOk && v.file
            ? { id: v.id, title: v.title, mode: "file" as const, src: fileHref(v.id) }
            : null
      )
      .filter((v): v is NonNullable<typeof v> => v !== null),
    slides: slides.map((s) => ({
      id: s.id,
      title: s.title,
      embedUrl: s.embedUrl ?? "",
      viewUrl: s.url ?? "",
      editUrl: s.externalId ? `https://www.canva.com/design/${s.externalId}/edit` : undefined,
      approximate: s.matchBy === "so-bai",
    })),
    teacherDocs: teacherDocs.map((d) => ({
      id: d.id,
      title: d.title,
      href: localOk && d.file ? fileHref(d.id) : null,
      sizeMb: d.file?.sizeMb ?? null,
    })),
  };
}
