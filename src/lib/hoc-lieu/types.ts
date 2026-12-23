export type HocLieuKind =
  | "slide-canva"
  | "video-bai-giang"
  | "video-youtube"
  | "khbd"
  | "slide-pptx"
  | "de-kiem-tra";

export type HocLieuSource = "canva" | "youtube" | "may-tinh" | "drive";

/** "all": học sinh và giáo viên; "giao-vien": chỉ giáo viên/quản trị. */
export type HocLieuAudience = "all" | "giao-vien";

/** Thư mục gốc trên máy chứa file; đường dẫn tuyệt đối không lưu trong catalog. */
export type HocLieuRootKey = "VIDEO" | "KHBD" | "KIEM_TRA";

export const HOC_LIEU_ROOT_DEFAULTS: Record<HocLieuRootKey, string> = {
  VIDEO: "D:\\AI\\Make-AI-video\\Tin_hoc",
  KHBD: "D:\\UNIGO\\KHBD_Tin_học",
  KIEM_TRA: "D:\\UNIGO\\Kiemtra_danhgia",
};

export interface HocLieuItem {
  id: string;
  kind: HocLieuKind;
  source: HocLieuSource;
  title: string;
  grade: number | null;
  /** Các bài SGK (slug) mà học liệu thuộc về; rỗng = chưa gắn. */
  sgkSlugs: string[];
  matchBy: "tieu-de" | "so-bai" | null;
  audience: HocLieuAudience;
  url?: string;
  embedUrl?: string;
  externalId?: string;
  file?: { root: HocLieuRootKey; rel: string; sizeMb: number };
}

export interface HocLieuCatalog {
  generatedAt: string;
  sources: Array<{ key: string; label: string; found: number; root?: string }>;
  items: HocLieuItem[];
}

export const HOC_LIEU_KIND_LABEL: Record<HocLieuKind, string> = {
  "slide-canva": "Slide Canva",
  "video-bai-giang": "Video bài giảng",
  "video-youtube": "Video trực tuyến",
  khbd: "Kế hoạch bài dạy",
  "slide-pptx": "Slide PowerPoint",
  "de-kiem-tra": "Đề kiểm tra",
};
