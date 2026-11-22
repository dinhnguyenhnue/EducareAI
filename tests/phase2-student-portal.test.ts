import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();

test("Phase 2 — 3-tab Learning Workspace & 4-tab Creative Game Studio are embedded across student routes", () => {
  const learningTabs = fs.readFileSync(
    path.join(ROOT, "src/components/materials/StudentLearningTabs.tsx"),
    "utf8"
  );
  assert.ok(learningTabs.includes("1. Chương trình & bài học"));
  assert.ok(learningTabs.includes("2. Lớp thí điểm (Khối 6–8)"));
  assert.ok(learningTabs.includes("3. Ôn tập lớp 6 (KNTT)"));

  for (const relPath of [
    "src/app/hoc-sinh/mon-hoc/page.tsx",
    "src/app/hoc-sinh/thi-diem/page.tsx",
    "src/app/hoc-sinh/on-tap/page.tsx",
  ]) {
    const src = fs.readFileSync(path.join(ROOT, relPath), "utf8");
    assert.ok(
      src.includes("StudentLearningTabs"),
      `${relPath} must render StudentLearningTabs`
    );
  }

  const creativeTabs = fs.readFileSync(
    path.join(ROOT, "src/components/game/StudentCreativeTabs.tsx"),
    "utf8"
  );
  assert.ok(creativeTabs.includes("1. Chơi trò chơi"));
  assert.ok(creativeTabs.includes("2. Tạo trò chơi của em"));
  assert.ok(creativeTabs.includes("3. Sản phẩm của em"));
  assert.ok(creativeTabs.includes("4. Cộng đồng học tập"));

  for (const relPath of [
    "src/app/hoc-sinh/xuong-tro-choi/page.tsx",
    "src/app/hoc-sinh/san-pham/page.tsx",
    "src/app/hoc-sinh/cong-dong/page.tsx",
  ]) {
    const src = fs.readFileSync(path.join(ROOT, relPath), "utf8");
    assert.ok(
      src.includes("StudentCreativeTabs"),
      `${relPath} must render StudentCreativeTabs`
    );
  }
});

test("Phase 2 — Lesson detail links to Game with returnTo, AI Tutor with mon/bai, and Exam with tab=kiem-tra", () => {
  const lessonPage = fs.readFileSync(
    path.join(ROOT, "src/app/hoc-sinh/mon-hoc/[id]/page.tsx"),
    "utf8"
  );
  assert.ok(lessonPage.includes("returnTo="));
  assert.ok(lessonPage.includes("mon:"));
  assert.ok(lessonPage.includes("bai:"));
  assert.ok(lessonPage.includes("tab=kiem-tra&mode=EXAM"));
});

test("Phase 2 — Assignment upload supports 6 explicit states, 'Chọn tệp từ máy' button, #nop-bai/#phan-hoi anchors, and confirmation Modal", () => {
  const uploader = fs.readFileSync(
    path.join(ROOT, "src/components/assets/MultiFileAssetUploader.tsx"),
    "utf8"
  );
  for (const stateLabel of [
    "Đã chọn",
    "Đang tải lên",
    "Đang xử lý kiểm tra",
    "Hoàn tất",
    "Lỗi tải lên",
    "Bị chặn an toàn",
  ]) {
    assert.ok(
      uploader.includes(stateLabel),
      `MultiFileAssetUploader must define upload state label "${stateLabel}"`
    );
  }
  assert.ok(uploader.includes("Chọn tệp từ máy"));
  assert.ok(!uploader.includes("Magic Bytes & chống Zip Slip"));

  const assignmentDetail = fs.readFileSync(
    path.join(ROOT, "src/app/hoc-sinh/bai-tap/[id]/page.tsx"),
    "utf8"
  );
  assert.ok(assignmentDetail.includes('id="nop-bai"'));
  assert.ok(assignmentDetail.includes('id="phan-hoi"'));

  const submissionForm = fs.readFileSync(
    path.join(ROOT, "src/app/hoc-sinh/bai-tap/[id]/AssignmentSubmissionForm.tsx"),
    "utf8"
  );
  assert.ok(submissionForm.includes("<Modal"));
  assert.ok(submissionForm.includes("Xác nhận nộp bài tập"));
});

test("Phase 2 — Exam room supports ?tab=kiem-tra|luyen-tap, sticky status bar, data-exam-active, and submit confirmation Modal", () => {
  const examPage = fs.readFileSync(
    path.join(ROOT, "src/app/hoc-sinh/kiem-tra/page.tsx"),
    "utf8"
  );
  assert.ok(examPage.includes('initialTabParam === "luyen-tap"'));
  assert.ok(examPage.includes('initialTabParam === "kiem-tra"'));
  assert.ok(examPage.includes("dataset.examActive = \"true\""));
  assert.ok(examPage.includes("Thanh trạng thái làm bài kiểm tra"));
  assert.ok(examPage.includes("Xác nhận nộp bài kiểm tra"));
});

test("Phase 2 — Competency profile separates 3 score categories on Scale 10 with tabular-nums", () => {
  const profilePage = fs.readFileSync(
    path.join(ROOT, "src/app/hoc-sinh/ho-so-nang-luc/page.tsx"),
    "utf8"
  );
  assert.ok(profilePage.includes("1. Điểm kiểm tra chính thức (EXAM)"));
  assert.ok(profilePage.includes("2. Điểm bài nộp & dự án (Submission)"));
  assert.ok(profilePage.includes("3. Điểm tự luyện & trò chơi"));
  assert.ok(
    profilePage.includes("Điểm tự luyện (không tính vào điểm chính thức)")
  );
  assert.ok(profilePage.includes("HTML_GAME_PLAY"));
  assert.ok(profilePage.includes("tabular-nums"));
});
