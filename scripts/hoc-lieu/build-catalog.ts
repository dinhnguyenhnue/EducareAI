/**
 * Quét học liệu Tin học trên máy thầy + ảnh chụp Canva/YouTube, ghép vào bài SGK,
 * ghi ra data/hoc-lieu/catalog.json (chỉ đọc nguồn, không ghi cơ sở dữ liệu).
 *
 * Chạy:  npx tsx scripts/hoc-lieu/build-catalog.ts
 * Đổi thư mục nguồn bằng biến môi trường HOC_LIEU_ROOT_<TÊN> (xem ROOT_DEFAULTS).
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { getAllSgkBooks } from "../../src/lib/sgk-tin-hoc-library";
import {
  canvaEmbedUrl,
  canvaViewUrl,
  matchLesson,
  parseLessonRef,
  youtubeEmbedUrl,
  youtubeIdFromUrl,
  type MatchableLesson,
} from "../../src/lib/hoc-lieu/matching";
import {
  HOC_LIEU_ROOT_DEFAULTS,
  type HocLieuCatalog,
  type HocLieuItem,
  type HocLieuRootKey,
} from "../../src/lib/hoc-lieu/types";

const REPO = process.cwd();
const OUT = path.join(REPO, "data", "hoc-lieu", "catalog.json");

function rootPath(key: HocLieuRootKey): string {
  return process.env[`HOC_LIEU_ROOT_${key}`] || HOC_LIEU_ROOT_DEFAULTS[key];
}

function makeId(...parts: string[]): string {
  return crypto.createHash("sha1").update(parts.join("|")).digest("hex").slice(0, 12);
}

function walk(dir: string, filter: (p: string) => boolean, out: string[] = []): string[] {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith(".") || entry.name === "node_modules" || entry.name === "images") continue;
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(p, filter, out);
    else if (filter(p)) out.push(p);
  }
  return out;
}

const sizeMb = (p: string) => Math.round((fs.statSync(p).size / 1048576) * 10) / 10;
const rel = (root: string, p: string) => path.relative(root, p).split(path.sep).join("/");

const lessons: MatchableLesson[] = getAllSgkBooks().flatMap((b) =>
  b.topics.flatMap((t) =>
    t.lessons.map((l) => ({
      slug: l.slug,
      grade: l.grade,
      lessonNumber: l.lessonNumber,
      lessonTitle: l.lessonTitle,
    }))
  )
);

const items: HocLieuItem[] = [];
const sourceStats: HocLieuCatalog["sources"] = [];

function attach(item: Omit<HocLieuItem, "sgkSlugs" | "matchBy">, refTitle: string, gradeHint?: number | null) {
  const ref = parseLessonRef(refTitle);
  if (gradeHint && !ref.grade) ref.grade = gradeHint;
  const m = matchLesson(ref, lessons);
  items.push({ ...item, grade: item.grade ?? ref.grade, sgkSlugs: m?.slugs ?? [], matchBy: m?.by ?? null });
}

// 1. Slide Canva (ảnh chụp từ connector Canva).
{
  const file = path.join(REPO, "data", "hoc-lieu", "sources", "canva-designs.json");
  const { designs } = JSON.parse(fs.readFileSync(file, "utf8")) as { designs: [string, string][] };
  const seen = new Set<string>();
  for (const [id, title] of designs) {
    if (seen.has(id)) continue;
    seen.add(id);
    attach(
      {
        id: makeId("canva", id),
        kind: "slide-canva",
        source: "canva",
        title: title.replace(/\s*\|\s*Mẫu Bài 9\s*$/, ""),
        grade: null,
        audience: "all",
        url: canvaViewUrl(id),
        embedUrl: canvaEmbedUrl(id),
        externalId: id,
      },
      title
    );
  }
  sourceStats.push({ key: "canva", label: "Canva (slide bài giảng)", found: seen.size });
}

// 2. Video bài giảng hoạt hình đã dựng trên máy (mỗi bài một thư mục có lesson.json).
{
  const root = rootPath("VIDEO");
  let count = 0;
  for (const lessonJson of walk(root, (p) => p.endsWith("lesson.json") && /Lop_\d+[\\/]Bai_/.test(p))) {
    const dir = path.dirname(lessonJson);
    if (path.basename(dir) === "cartoon") continue;
    const film = path.join(dir, "cartoon", "film_16x9.mp4");
    if (!fs.existsSync(film)) continue;
    const meta = JSON.parse(fs.readFileSync(lessonJson, "utf8")) as { grade: number; lesson: number; title: string };
    count++;
    attach(
      {
        id: makeId("video", rel(root, film)),
        kind: "video-bai-giang",
        source: "may-tinh",
        title: `Tin học ${meta.grade} · Bài ${meta.lesson}: ${meta.title}`,
        grade: meta.grade,
        audience: "all",
        file: { root: "VIDEO", rel: rel(root, film), sizeMb: sizeMb(film) },
      },
      `Tin học ${meta.grade} Bài ${meta.lesson} ${meta.title}`
    );
  }
  sourceStats.push({ key: "VIDEO", label: "Video bài giảng trên máy", found: count, root });
}

// 3. Video đã đăng YouTube (danh sách kênh do tác vụ đăng video thu thập).
{
  const file = path.join(rootPath("VIDEO"), "_social", "n8n", "comment", "inv.json");
  let count = 0;
  if (fs.existsSync(file)) {
    const inv = JSON.parse(fs.readFileSync(file, "utf8")) as Array<{ p: string; url: string; g: number; b: string; full?: string; t?: string }>;
    for (const v of inv) {
      if (v.p !== "youtube") continue;
      const vid = youtubeIdFromUrl(v.url);
      if (!vid) continue;
      count++;
      const title = (v.full || v.t || `Tin học ${v.g} · Bài ${v.b}`).replace(/\s*#shorts?\s*$/i, "").trim();
      attach(
        {
          id: makeId("youtube", vid),
          kind: "video-youtube",
          source: "youtube",
          title,
          grade: v.g,
          audience: "all",
          url: v.url,
          embedUrl: youtubeEmbedUrl(vid),
          externalId: vid,
        },
        title
      );
    }
  }
  sourceStats.push({ key: "youtube", label: "YouTube @tinhoc_teacherN", found: count });
}

// 4. KHBD + slide PowerPoint theo tuần (lớp 1–8). Chỉ giáo viên thấy.
{
  const root = rootPath("KHBD");
  let count = 0;
  for (const f of walk(root, (p) => /\.(docx|pptx)$/i.test(p))) {
    const name = path.basename(f).replace(/\.(docx|pptx)$/i, "");
    const gradeMatch = rel(root, f).match(/Lớp_(\d+)/);
    const grade = gradeMatch ? Number(gradeMatch[1]) : null;
    const tiet = name.match(/Tiet(\d+)_(.+)$/);
    const topic = (tiet ? tiet[2] : name).replace(/_/g, " ");
    const isSlide = /\.pptx$/i.test(f);
    count++;
    attach(
      {
        id: makeId("khbd", rel(root, f)),
        kind: isSlide ? "slide-pptx" : "khbd",
        source: "may-tinh",
        title: `${isSlide ? "Slide" : "KHBD"} lớp ${grade ?? "?"}${tiet ? ` · Tiết ${Number(tiet[1])}` : ""} · ${topic}`,
        grade,
        audience: "giao-vien",
        file: { root: "KHBD", rel: rel(root, f), sizeMb: sizeMb(f) },
      },
      topic,
      grade
    );
  }
  sourceStats.push({ key: "KHBD", label: "KHBD và slide theo tuần (UNIGO)", found: count, root });
}

// 5. Đề kiểm tra, đề cương, đáp án. Chỉ giáo viên thấy, gắn theo khối (không gắn bài).
{
  const root = rootPath("KIEM_TRA");
  let count = 0;
  for (const f of walk(root, (p) => /\.(docx|xlsx|xls)$/i.test(p))) {
    const name = path.basename(f).replace(/\.\w+$/, "");
    const g = name.match(/Lop_(\d+)/);
    count++;
    items.push({
      id: makeId("kiemtra", rel(root, f)),
      kind: "de-kiem-tra",
      source: "may-tinh",
      title: name.replace(/_/g, " "),
      grade: g ? Number(g[1]) : null,
      audience: "giao-vien",
      file: { root: "KIEM_TRA", rel: rel(root, f), sizeMb: sizeMb(f) },
      sgkSlugs: [],
      matchBy: null,
    });
  }
  sourceStats.push({ key: "KIEM_TRA", label: "Đề kiểm tra, đề cương, đáp án", found: count, root });
}

items.sort((a, b) => (a.grade ?? 99) - (b.grade ?? 99) || a.kind.localeCompare(b.kind) || a.title.localeCompare(b.title, "vi"));

const catalog: HocLieuCatalog = {
  generatedAt: new Date().toISOString(),
  sources: sourceStats.map((s) => ({ ...s, root: undefined })),
  items,
};
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify(catalog, null, 1) + "\n", "utf8");

const matched = items.filter((i) => i.sgkSlugs.length).length;
console.log(`Đã ghi ${items.length} học liệu (${matched} gắn được vào bài SGK) → ${path.relative(REPO, OUT)}`);
for (const s of sourceStats) console.log(`  ${s.label}: ${s.found}${s.root ? `  (${s.root})` : ""}`);
