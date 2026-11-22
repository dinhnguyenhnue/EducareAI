import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();

test("Phase 4 — ParentChildSwitcher is persistently embedded across all 4 Parent Portal routes with ?studentId support", () => {
  const switcher = fs.readFileSync(
    path.join(ROOT, "src/components/parent/ParentChildSwitcher.tsx"),
    "utf8"
  );
  assert.ok(switcher.includes("Bộ chọn con học sinh cố định của Phụ huynh"));
  assert.ok(switcher.includes("studentId="));

  for (const relPath of [
    "src/app/phu-huynh/tong-quan/page.tsx",
    "src/app/phu-huynh/bai-tap-kiem-tra/page.tsx",
    "src/app/phu-huynh/diem-manh-can-cai-thien/page.tsx",
    "src/app/phu-huynh/goi-y-dong-hanh/page.tsx",
  ]) {
    const src = fs.readFileSync(path.join(ROOT, relPath), "utf8");
    assert.ok(
      src.includes("ParentChildSwitcher"),
      `${relPath} must embed ParentChildSwitcher`
    );
    assert.ok(
      src.includes("requestedStudentId"),
      `${relPath} must read ?studentId from searchParams`
    );
  }
});

test("Phase 4 — AdminSchoolTabs (M-05) unifies /quan-tri/lop-hoc and /quan-tri/mon-hoc with ?tab=mon-hoc support", () => {
  const tabs = fs.readFileSync(
    path.join(ROOT, "src/components/admin/AdminSchoolTabs.tsx"),
    "utf8"
  );
  assert.ok(tabs.includes("1. Lớp học & năm học"));
  assert.ok(tabs.includes("2. Danh mục môn học & chủ đề"));

  const classesPage = fs.readFileSync(
    path.join(ROOT, "src/app/quan-tri/lop-hoc/page.tsx"),
    "utf8"
  );
  assert.ok(classesPage.includes("AdminSchoolTabs"));
  assert.ok(classesPage.includes('redirect("/quan-tri/mon-hoc")'));
  assert.ok(classesPage.includes("/quan-tri/nguoi-dung?nhap=excel"));

  const subjectsPage = fs.readFileSync(
    path.join(ROOT, "src/app/quan-tri/mon-hoc/page.tsx"),
    "utf8"
  );
  assert.ok(subjectsPage.includes("AdminSchoolTabs"));
});

test("Phase 4 — Unified Integrations Hub (/quan-tri/tich-hop, M-06) and User Management (?nhap=excel) are wired", () => {
  const adminOverview = fs.readFileSync(
    path.join(ROOT, "src/app/quan-tri/tong-quan/page.tsx"),
    "utf8"
  );
  assert.ok(adminOverview.includes('href="/quan-tri/tich-hop"'));
  assert.ok(adminOverview.includes('href="/quan-tri/nguoi-dung?nhap=excel"'));

  const hubPage = fs.readFileSync(
    path.join(ROOT, "src/app/quan-tri/tich-hop/page.tsx"),
    "utf8"
  );
  assert.ok(hubPage.includes("1. Google Workspace (Drive & Sheets)"));
  assert.ok(hubPage.includes("2. Gemini Server API (Gia sư nội bộ)"));
  assert.ok(hubPage.includes("3. Kỹ năng AI theo môn (Gem / Agent)"));
  assert.ok(hubPage.includes("1. Đã lưu cấu hình"));
  assert.ok(hubPage.includes("2. Chờ cấp quyền"));
  assert.ok(hubPage.includes("3. Đã kiểm tra kết nối"));
  assert.ok(hubPage.includes("4. Đồng bộ thành công"));

  const userTable = fs.readFileSync(
    path.join(ROOT, "src/app/quan-tri/nguoi-dung/UserManagementTable.tsx"),
    "utf8"
  );
  assert.ok(userTable.includes('params.get("nhap") === "excel"'));
  assert.ok(userTable.includes("oneTimeCredentials"));
});
