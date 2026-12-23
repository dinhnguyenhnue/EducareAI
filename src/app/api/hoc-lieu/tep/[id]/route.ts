import fs from "node:fs";
import path from "node:path";
import { Readable } from "node:stream";
import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/session-token";
import { getHocLieuItem, isLocalFileServingEnabled, resolveLocalFile } from "@/lib/hoc-lieu/library";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const TEACHER_ROLES = new Set(["TEACHER", "SCHOOL_ADMIN", "SUPER_ADMIN"]);

const MIME: Record<string, string> = {
  ".mp4": "video/mp4",
  ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ".pptx": "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ".xls": "application/vnd.ms-excel",
};

/** Phát file học liệu nằm trên máy thầy (video bài giảng, KHBD, slide, đề). */
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!isLocalFileServingEnabled()) {
    return NextResponse.json({ error: "Bản web này không đọc được file trên máy giáo viên." }, { status: 404 });
  }

  const session = await verifySessionToken(request.cookies.get(SESSION_COOKIE_NAME)?.value);
  if (!session) return NextResponse.json({ error: "Cần đăng nhập." }, { status: 401 });

  const { id } = await params;
  const item = getHocLieuItem(id);
  if (!item?.file) return NextResponse.json({ error: "Không có học liệu này." }, { status: 404 });
  if (item.audience === "giao-vien" && !TEACHER_ROLES.has(session.role)) {
    return NextResponse.json({ error: "Học liệu này chỉ dành cho giáo viên." }, { status: 403 });
  }

  const full = resolveLocalFile(item);
  if (!full) return NextResponse.json({ error: "Không tìm thấy file trên máy." }, { status: 404 });

  const ext = path.extname(full).toLowerCase();
  const contentType = MIME[ext] ?? "application/octet-stream";
  const size = fs.statSync(full).size;
  const baseHeaders: Record<string, string> = {
    "Content-Type": contentType,
    "Accept-Ranges": "bytes",
    "Cache-Control": "private, max-age=3600",
  };
  if (ext !== ".mp4") {
    baseHeaders["Content-Disposition"] = `attachment; filename*=UTF-8''${encodeURIComponent(path.basename(full))}`;
  }

  // Video cần Range để tua được.
  const range = request.headers.get("range");
  const m = range?.match(/bytes=(\d*)-(\d*)/);
  if (m && (m[1] || m[2])) {
    let start = m[1] ? Number(m[1]) : size - Number(m[2]);
    let end = m[1] && m[2] ? Number(m[2]) : size - 1;
    start = Math.max(0, start);
    end = Math.min(size - 1, end);
    if (start > end) {
      return new NextResponse(null, { status: 416, headers: { "Content-Range": `bytes */${size}` } });
    }
    const stream = Readable.toWeb(fs.createReadStream(full, { start, end })) as ReadableStream;
    return new NextResponse(stream, {
      status: 206,
      headers: { ...baseHeaders, "Content-Range": `bytes ${start}-${end}/${size}`, "Content-Length": String(end - start + 1) },
    });
  }

  const stream = Readable.toWeb(fs.createReadStream(full)) as ReadableStream;
  return new NextResponse(stream, { status: 200, headers: { ...baseHeaders, "Content-Length": String(size) } });
}
