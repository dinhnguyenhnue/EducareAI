import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();

test("Phase 3 — Teacher Dashboard prioritizes 'Việc cần làm hôm nay' queue with deep links", () => {
  const dashboard = fs.readFileSync(
    path.join(ROOT, "src/app/giao-vien/tong-quan/page.tsx"),
    "utf8"
  );
  assert.ok(dashboard.includes("Việc cần làm hôm nay"));
  assert.ok(dashboard.includes("/giao-vien/cham-bai?trang-thai=cho-cham"));
  assert.ok(dashboard.includes("/giao-vien/duyet-tro-choi?trang-thai=cho-duyet"));
  assert.ok(dashboard.includes("/giao-vien/lop-hoc?tab=phan-tich"));
  assert.ok(dashboard.includes("/giao-vien/bai-tap?tao=moi"));
});

test("Phase 3 — TeacherClassAnalyticsTabs (M-04) unifies /giao-vien/lop-hoc and /giao-vien/phan-tich with AI insight review controls", () => {
  const tabs = fs.readFileSync(
    path.join(ROOT, "src/components/teacher/TeacherClassAnalyticsTabs.tsx"),
    "utf8"
  );
  assert.ok(tabs.includes("1. Danh sách lớp & học sinh"));
  assert.ok(tabs.includes("2. Phân tích tiến độ & nhận xét AI"));

  const classesPage = fs.readFileSync(
    path.join(ROOT, "src/app/giao-vien/lop-hoc/page.tsx"),
    "utf8"
  );
  assert.ok(classesPage.includes("TeacherClassAnalyticsTabs"));
  assert.ok(classesPage.includes('redirect("/giao-vien/phan-tich")'));

  const analyticsPage = fs.readFileSync(
    path.join(ROOT, "src/app/giao-vien/phan-tich/page.tsx"),
    "utf8"
  );
  assert.ok(analyticsPage.includes("TeacherClassAnalyticsTabs"));
  assert.ok(analyticsPage.includes("TeacherInsightReviewList"));

  const reviewList = fs.readFileSync(
    path.join(ROOT, "src/components/teacher/TeacherInsightReviewList.tsx"),
    "utf8"
  );
  assert.ok(reviewList.includes("Duyệt nhận xét"));
  assert.ok(reviewList.includes("Chỉnh sửa"));
});

test("Phase 3 — Lesson Studio uses spacious max-w-4xl modal prioritizing Google Drive links and Assignment Studio supports ?tao=moi", () => {
  const lessonClient = fs.readFileSync(
    path.join(ROOT, "src/app/giao-vien/bai-giang/TeacherLessonsClient.tsx"),
    "utf8"
  );
  assert.ok(lessonClient.includes('maxWidth="max-w-4xl"'));
  assert.ok(
    lessonClient.indexOf("Cách chính: Dán liên kết Google Drive") <
      lessonClient.indexOf("<MultiFileAssetUploader")
  );

  const assignmentClient = fs.readFileSync(
    path.join(ROOT, "src/app/giao-vien/bai-tap/TeacherAssignmentsClient.tsx"),
    "utf8"
  );
  assert.ok(assignmentClient.includes('params.get("tao") === "moi"'));
  assert.ok(assignmentClient.includes("trang-thai=cho-cham"));
});

test("Phase 3 — TeacherGradingWorkspace supports ?trang-thai=cho-cham filter and 'Lưu & chấm bài tiếp'", () => {
  const grading = fs.readFileSync(
    path.join(ROOT, "src/app/giao-vien/cham-bai/TeacherGradingWorkspace.tsx"),
    "utf8"
  );
  assert.ok(grading.includes('params.get("trang-thai")'));
  assert.ok(grading.includes('trangThai === "cho-cham"'));
  assert.ok(grading.includes("Lưu & chấm bài tiếp"));
});

test("Phase 3 — Teacher Game Moderation supports ?trang-thai=cho-duyet filter", () => {
  const moderation = fs.readFileSync(
    path.join(ROOT, "src/app/giao-vien/duyet-tro-choi/page.tsx"),
    "utf8"
  );
  assert.ok(moderation.includes('params.get("trang-thai") === "cho-duyet"'));
  assert.ok(moderation.includes("Khung chơi thử an toàn"));
});
