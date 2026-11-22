import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { buildNavigationGroups } from "../src/components/layout/AppSidebar";
import { inferViewRoleFromPathname } from "../src/context/RoleContext";
import { AI_CENTER_TABS } from "../src/components/ai/StudentAiCenterTabs";

const ROOT = process.cwd();

function readProjectFile(relPath: string): string {
  const fullPath = path.join(ROOT, relPath);
  assert.ok(fs.existsSync(fullPath), `Expected file to exist: ${relPath}`);
  return fs.readFileSync(fullPath, "utf8");
}

test("Phase 1 IA: AppSidebar enforces <= 6 groups and <= 4 items per group across all 4 roles", () => {
  const navByRole = buildNavigationGroups(true);
  for (const [role, groups] of Object.entries(navByRole)) {
    assert.ok(
      groups.length <= 6,
      `Role ${role} has ${groups.length} groups (must be <= 6)`
    );
    for (const grp of groups) {
      assert.ok(
        grp.items.length <= 4,
        `Role ${role} group "${grp.groupLabel}" has ${grp.items.length} items (must be <= 4)`
      );
    }
  }

  // Verify target item counts per Master Prompt Section 4
  assert.equal(navByRole.STUDENT.length, 5, "Student sidebar must have 5 groups");
  assert.equal(navByRole.TEACHER.length, 5, "Teacher sidebar must have 5 groups");
  assert.equal(navByRole.PARENT.length, 4, "Parent sidebar must have 4 groups");
  assert.equal(navByRole.ADMIN.length, 4, "Admin sidebar must have 4 groups");
});

test("Phase 1 IA: Student navigation labels contain zero forbidden technical jargon", () => {
  const navByRole = buildNavigationGroups(false);
  const forbiddenTerms = [/sandbox/i, /rbac/i, /rest api/i, /3 tab/i, /ocean blue/i];

  for (const grp of navByRole.STUDENT) {
    for (const item of grp.items) {
      for (const regex of forbiddenTerms) {
        assert.ok(
          !regex.test(item.label),
          `Student sidebar label "${item.label}" must not contain technical jargon matching ${regex}`
        );
      }
    }
  }

  for (const tab of AI_CENTER_TABS) {
    for (const regex of forbiddenTerms) {
      assert.ok(
        !regex.test(tab.label) && !regex.test(tab.desc),
        `Student AI tab "${tab.label}" must not contain technical jargon matching ${regex}`
      );
    }
  }
});

test("Phase 1 IA: RoleContext infers portal view role from pathname so sidebar and breadcrumb always match", () => {
  assert.equal(inferViewRoleFromPathname("/hoc-sinh/tong-quan"), "STUDENT");
  assert.equal(inferViewRoleFromPathname("/giao-vien/cham-bai"), "TEACHER");
  assert.equal(inferViewRoleFromPathname("/phu-huynh/tong-quan"), "PARENT");
  assert.equal(inferViewRoleFromPathname("/quan-tri/tich-hop"), "ADMIN");
  assert.equal(inferViewRoleFromPathname("/admin/overview"), "ADMIN");
  assert.equal(inferViewRoleFromPathname("/dang-nhap"), null);
});

test("Phase 1 IA: Legacy integration routes redirect to unified /quan-tri/tich-hop hub", () => {
  for (const relPath of [
    "src/app/quan-tri/google-integrations/page.tsx",
    "src/app/quan-tri/gemini-config/page.tsx",
    "src/app/admin/settings/integrations/page.tsx",
  ]) {
    const content = readProjectFile(relPath);
    assert.ok(
      content.includes('redirect("/quan-tri/tich-hop'),
      `${relPath} must redirect to /quan-tri/tich-hop`
    );
  }
});

test("Phase 1 IA: StudentAiCenterTabs exposes all 4 canonical AI tabs and FloatingAIAssistant enforces IME-safe Enter & Exam Room suppression", () => {
  assert.equal(AI_CENTER_TABS.length, 4, "StudentAiCenterTabs must have 4 tabs");
  assert.deepEqual(
    AI_CENTER_TABS.map((t) => t.href),
    [
      "/hoc-sinh/ai-tutor",
      "/hoc-sinh/prompt-lab",
      "/hoc-sinh/gemini-gems",
      "/hoc-sinh/sang-tao-cung-ai",
    ]
  );

  const floatingAi = readProjectFile("src/components/ai/FloatingAIAssistant.tsx");
  assert.ok(
    floatingAi.includes("isComposing") && floatingAi.includes("229"),
    "FloatingAIAssistant must check IME composition (isComposing || keyCode === 229) before submitting on Enter"
  );
  assert.ok(
    floatingAi.includes('"/hoc-sinh/kiem-tra"') &&
      floatingAi.includes('"/hoc-sinh/ai-tutor"'),
    "FloatingAIAssistant must suppress itself in the exam room and dedicated AI Tutor page"
  );
});
