/**
 * Góc video Tin học: đăng link video, đặt câu hỏi hóc búa và trao đổi.
 * File này chỉ chứa luật thuần (không chạm DB) để kiểm thử bằng node:test.
 * Tài liệu: docs/GOC_VIDEO.md
 */

export type VideoRole = "STUDENT" | "PARENT" | "TEACHER" | "ADMIN";
export type VideoProvider = "YOUTUBE" | "DRIVE" | "VIMEO" | "LINK";
export type VideoStatus = "PENDING" | "APPROVED" | "REJECTED" | "HIDDEN";
export type VideoQuestionKind = "CHALLENGE" | "DISCUSSION";

export const VIDEO_STATUSES: VideoStatus[] = ["PENDING", "APPROVED", "REJECTED", "HIDDEN"];
export const VIDEO_TITLE_MAX = 160;
export const VIDEO_DESCRIPTION_MAX = 1000;
export const VIDEO_TEXT_MAX = 2000;
export const HIDDEN_TEXT = "Nội dung này đã được thầy cô ẩn.";

export function toVideoRole(systemRole: string | null | undefined): VideoRole | null {
  switch (systemRole) {
    case "STUDENT":
    case "PARENT":
    case "TEACHER":
      return systemRole;
    case "SCHOOL_ADMIN":
    case "SUPER_ADMIN":
      return "ADMIN";
    default:
      return null;
  }
}

/** Giáo viên và quản lý: duyệt video, gắn học liệu, ẩn nội dung. */
export const canModerate = (role: VideoRole) => role === "TEACHER" || role === "ADMIN";
/** Phụ huynh xem và trao đổi, không đăng video. */
export const canPostVideo = (role: VideoRole) => role !== "PARENT";
/** Video của học sinh phải chờ duyệt. */
export const initialStatus = (role: VideoRole): VideoStatus => (canModerate(role) ? "APPROVED" : "PENDING");

export function canViewVideo(role: VideoRole, userId: string, v: { status: string; authorId: string }): boolean {
  return v.status === "APPROVED" || canModerate(role) || v.authorId === userId;
}

export function canAcceptAnswer(role: VideoRole, userId: string, questionAuthorId: string): boolean {
  return canModerate(role) || userId === questionAuthorId;
}

export interface ParsedVideo {
  provider: VideoProvider;
  externalId: string | null;
  url: string;
  embedUrl: string | null;
}

const YT_ID = /^[A-Za-z0-9_-]{11}$/;
const DRIVE_ID = /^[A-Za-z0-9_-]{20,100}$/;

function youtubeId(u: URL, host: string): string | null {
  const parts = u.pathname.split("/").filter(Boolean);
  let id: string | null | undefined;
  if (host === "youtu.be") id = parts[0];
  else if (["shorts", "embed", "live", "v"].includes(parts[0] ?? "")) id = parts[1];
  else if (parts[0] === "watch") id = u.searchParams.get("v");
  return id && YT_ID.test(id) ? id : null;
}

/** Nhận link người dùng dán vào; trả null nếu không phải địa chỉ https hợp lệ. */
export function parseVideoUrl(input: unknown): ParsedVideo | null {
  if (typeof input !== "string") return null;
  const raw = input.trim();
  if (!raw || raw.length > 1000) return null;
  let u: URL;
  try {
    u = new URL(/^[a-z][a-z0-9+.-]*:/i.test(raw) ? raw : `https://${raw}`);
  } catch {
    return null;
  }
  if (u.protocol === "http:") u.protocol = "https:";
  if (u.protocol !== "https:" || u.username || u.password || !u.hostname.includes(".")) return null;
  const host = u.hostname.toLowerCase().replace(/^(www|m)\./, "");

  if (host === "youtu.be" || host === "youtube.com" || host === "music.youtube.com" || host === "youtube-nocookie.com") {
    const id = youtubeId(u, host);
    // Link kênh hoặc danh sách phát: không phải một video.
    if (!id) return null;
    return {
      provider: "YOUTUBE",
      externalId: id,
      url: `https://www.youtube.com/watch?v=${id}`,
      embedUrl: `https://www.youtube-nocookie.com/embed/${id}`,
    };
  }
  if (host === "drive.google.com") {
    const id = u.pathname.match(/\/file\/d\/([^/]+)/)?.[1] ?? u.searchParams.get("id");
    if (!id || !DRIVE_ID.test(id) || u.pathname.includes("/folders/")) return null;
    return {
      provider: "DRIVE",
      externalId: id,
      url: `https://drive.google.com/file/d/${id}/view`,
      embedUrl: `https://drive.google.com/file/d/${id}/preview`,
    };
  }
  if (host === "vimeo.com" || host === "player.vimeo.com") {
    const m = u.pathname.match(/^\/(?:video\/)?(\d{6,12})(?:\/([a-f0-9]{6,20}))?\/?$/i);
    if (m) {
      const hash = m[2] ?? u.searchParams.get("h");
      const h = hash && /^[a-f0-9]{6,20}$/i.test(hash) ? hash : null;
      return {
        provider: "VIMEO",
        externalId: m[1],
        url: `https://vimeo.com/${m[1]}${h ? `/${h}` : ""}`,
        embedUrl: `https://player.vimeo.com/video/${m[1]}${h ? `?h=${h}` : ""}`,
      };
    }
  }
  u.hash = "";
  return { provider: "LINK", externalId: null, url: u.toString(), embedUrl: null };
}

/** "2:15" hoặc "1:02:03" hoặc "135" → giây. Trả null nếu để trống, undefined nếu sai. */
export function parseTimestamp(input: unknown): number | null | undefined {
  if (input === null || input === undefined || input === "") return null;
  const parts = String(input).trim().split(":");
  if (parts.length > 3 || parts.some((p) => !/^\d{1,5}$/.test(p))) return undefined;
  if (parts.slice(1).some((p) => Number(p) > 59)) return undefined;
  const total = parts.reduce((sum, p) => sum * 60 + Number(p), 0);
  return total <= 43_200 ? total : undefined;
}

export function formatTimestamp(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = String(seconds % 60).padStart(2, "0");
  return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${s}` : `${m}:${s}`;
}

/** Địa chỉ nhúng khi người xem bấm phát, có thể từ một mốc thời gian (Drive không hỗ trợ). */
export function embedAt(provider: string, embedUrl: string, seconds: number | null): string {
  const sep = embedUrl.includes("?") ? "&" : "?";
  if (provider === "YOUTUBE") return `${embedUrl}${sep}${seconds ? `start=${seconds}&` : ""}autoplay=1`;
  if (provider === "VIMEO") return `${embedUrl}${sep}autoplay=1${seconds ? `#t=${seconds}s` : ""}`;
  return embedUrl;
}

/** Ảnh bìa do nơi lưu video cung cấp. Trả null nếu nơi đó không có địa chỉ ảnh cố định. */
export function coverUrl(provider: string, externalId: string | null): string | null {
  if (!externalId) return null;
  if (provider === "YOUTUBE") return `https://i.ytimg.com/vi/${externalId}/hqdefault.jpg`;
  // Chỉ hiện khi tệp Drive được chia sẻ cho người có link.
  if (provider === "DRIVE") return `https://drive.google.com/thumbnail?id=${externalId}&sz=w640`;
  return null;
}

export function cleanText(input: unknown, max: number): string | null {
  if (typeof input !== "string") return null;
  const text = input.replace(/\r\n/g, "\n").trim();
  return text && text.length <= max ? text : null;
}

export const PROVIDER_LABEL: Record<string, string> = {
  YOUTUBE: "YouTube",
  DRIVE: "Google Drive",
  VIMEO: "Vimeo",
  LINK: "Trang khác",
};

interface PanelVideoLike {
  id: string;
  title: string;
  mode: "youtube" | "file";
  src: string;
  url?: string;
  hint?: string;
  discussHref?: string;
}

/**
 * Gộp video từ Góc video vào danh sách video sẵn có của bài.
 * Video đã có trong kho thì chỉ thêm đường dẫn sang trang trao đổi, không hiện hai lần.
 */
export function mergeLearningVideos(
  existing: PanelVideoLike[],
  posts: Array<{ id: string; title: string; url: string; embedUrl: string | null; provider: string }>,
  basePath: string
): PanelVideoLike[] {
  const merged = existing.map((v) => ({ ...v }));
  for (const p of posts) {
    if (!p.embedUrl) continue;
    const discussHref = `${basePath}?video=${p.id}`;
    const same = merged.find((v) => v.src === p.embedUrl);
    if (same) same.discussHref = discussHref;
    else {
      merged.push({
        id: `goc-video-${p.id}`,
        title: p.title,
        mode: "youtube",
        src: p.embedUrl,
        url: p.url,
        hint: PROVIDER_LABEL[p.provider],
        discussHref,
      });
    }
  }
  return merged;
}
