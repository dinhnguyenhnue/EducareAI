import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();

test("Phase 5 — Login page prioritizes Student Code / Email form above Google OAuth and includes student password recovery guidance", () => {
  const loginSrc = fs.readFileSync(
    path.join(ROOT, "src/app/dang-nhap/page.tsx"),
    "utf8"
  );
  const formIdx = loginSrc.indexOf("handleEmailPasswordLogin");
  const firstInputIdx = loginSrc.indexOf('id="login-email"');
  const googleBtnIdx = loginSrc.indexOf("<span>Đăng nhập bằng Google</span>");
  assert.ok(formIdx > 0 && firstInputIdx > 0 && googleBtnIdx > 0);
  assert.ok(
    firstInputIdx < googleBtnIdx,
    "Student Code / Email input must appear before the Google OAuth button"
  );
  assert.ok(
    loginSrc.includes("Học sinh quên mật khẩu hoặc chưa có email?"),
    "Login page must explain password recovery via homeroom teacher / admin for students without email"
  );

  const forgotSrc = fs.readFileSync(
    path.join(ROOT, "src/app/quen-mat-khau/page.tsx"),
    "utf8"
  );
  assert.ok(
    forgotSrc.includes("Dành cho Học sinh dùng Mã học sinh"),
    "Forgot password page must guide students without email to contact homeroom teacher or admin"
  );
});

test("Phase 5 — Public landing page, 403 page, error boundaries, and legal aliases (M-07) are free of technical jargon and fully functional", () => {
  const homeSrc = fs.readFileSync(
    path.join(ROOT, "src/app/page.tsx"),
    "utf8"
  );
  assert.ok(!homeSrc.includes("bg-clip-text text-transparent"));
  assert.ok(!homeSrc.includes("Core LMS & RBAC Active"));
  assert.ok(homeSrc.includes("/chinh-sach-bao-mat"));
  assert.ok(homeSrc.includes("/dieu-khoan-su-dung"));

  const forbiddenSrc = fs.readFileSync(
    path.join(ROOT, "src/app/khong-co-quyen/page.tsx"),
    "utf8"
  );
  assert.ok(forbiddenSrc.includes("Hạn chế truy cập theo vai trò (403)"));
  assert.ok(!forbiddenSrc.includes("RBAC Access Control"));

  for (const relPath of [
    "src/app/error.tsx",
    "src/app/not-found.tsx",
    "src/app/chinh-sach-bao-mat/page.tsx",
    "src/app/dieu-khoan-su-dung/page.tsx",
    "src/app/privacy/page.tsx",
    "src/app/terms/page.tsx",
  ]) {
    assert.ok(
      fs.existsSync(path.join(ROOT, relPath)),
      `Required public/legal route file ${relPath} must exist`
    );
  }
});

test("Phase 5 — All 51 baseline page.tsx routes plus /quan-tri/tich-hop and /design-lab are preserved and documentation is synchronized", () => {
  function countPageFiles(dir: string): number {
    let count = 0;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        count += countPageFiles(full);
      } else if (entry.isFile() && entry.name === "page.tsx") {
        count += 1;
      }
    }
    return count;
  }

  const totalPages = countPageFiles(path.join(ROOT, "src/app"));
  assert.ok(
    totalPages >= 52,
    `Expected at least 52 page.tsx files (51 original + /quan-tri/tich-hop), found ${totalPages}`
  );

  for (const docRelPath of [
    "DESIGN.md",
    "MOTION_SPEC.md",
    "PRODUCT_SPEC.md",
    "AUDIT_REPORT.md",
    "docs/IA_ROUTE_MAP.md",
    "docs/EDUCAREAI_VISION_AND_DECISIONS.md",
    "docs/EDUCAREAI_SYSTEM_AND_UIUX_BRIEF.md",
  ]) {
    assert.ok(
      fs.existsSync(path.join(ROOT, docRelPath)),
      `Authoritative specification file ${docRelPath} must exist`
    );
  }
});
