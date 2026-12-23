import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  getHocLieuCatalog,
  getHocLieuForLesson,
  isLocalFileServingEnabled,
  resolveLocalFile,
} from "../src/lib/hoc-lieu/library";
import { getSgkLessonBySlug } from "../src/lib/sgk-tin-hoc-library";
import type { HocLieuItem } from "../src/lib/hoc-lieu/types";

test("HLL-1: catalog nạp được, mọi slug gắn kèm đều là bài SGK có thật", () => {
  const { items } = getHocLieuCatalog();
  assert.ok(items.length > 0);
  for (const item of items) {
    for (const slug of item.sgkSlugs) assert.ok(getSgkLessonBySlug(slug), `slug lạ: ${slug} (${item.title})`);
  }
});

test("HLL-2: catalog không lưu đường dẫn tuyệt đối của máy thầy", () => {
  for (const item of getHocLieuCatalog().items) {
    if (!item.file) continue;
    assert.ok(!/^[A-Za-z]:|^\//.test(item.file.rel), item.file.rel);
  }
});

test("HLL-3: học sinh không nhận KHBD/đề, giáo viên thì có", () => {
  const slug = getHocLieuCatalog().items.find((i) => i.audience === "giao-vien" && i.sgkSlugs.length)?.sgkSlugs[0];
  assert.ok(slug, "cần ít nhất một KHBD đã gắn bài");
  const student = getHocLieuForLesson(slug!, { includeTeacherOnly: false });
  const teacher = getHocLieuForLesson(slug!, { includeTeacherOnly: true });
  assert.equal(student.teacherDocs.length, 0);
  assert.ok(teacher.teacherDocs.length > 0);
});

test("HLL-4: chỉ phát file trên máy ở bản dev hoặc khi bật rõ ràng", () => {
  assert.equal(isLocalFileServingEnabled({ NODE_ENV: "development" }), true);
  assert.equal(isLocalFileServingEnabled({ NODE_ENV: "production" }), false);
  assert.equal(isLocalFileServingEnabled({ NODE_ENV: "production", HOC_LIEU_LOCAL_FILES: "1" }), true);
  assert.equal(isLocalFileServingEnabled({ NODE_ENV: "development", HOC_LIEU_LOCAL_FILES: "0" }), false);
});

test("HLL-5: resolveLocalFile chặn đường dẫn thoát khỏi thư mục gốc", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "hoclieu-"));
  fs.writeFileSync(path.join(dir, "a.mp4"), "x");
  const prev = process.env.HOC_LIEU_ROOT_VIDEO;
  process.env.HOC_LIEU_ROOT_VIDEO = dir;
  try {
    const base: HocLieuItem = {
      id: "t",
      kind: "video-bai-giang",
      source: "may-tinh",
      title: "t",
      grade: 3,
      sgkSlugs: [],
      matchBy: null,
      audience: "all",
      file: { root: "VIDEO", rel: "a.mp4", sizeMb: 0 },
    };
    assert.equal(resolveLocalFile(base), path.join(dir, "a.mp4"));
    assert.equal(resolveLocalFile({ ...base, file: { ...base.file!, rel: "../../etc/passwd" } }), null);
    assert.equal(resolveLocalFile({ ...base, file: { ...base.file!, rel: "khong-co.mp4" } }), null);
  } finally {
    if (prev === undefined) delete process.env.HOC_LIEU_ROOT_VIDEO;
    else process.env.HOC_LIEU_ROOT_VIDEO = prev;
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
