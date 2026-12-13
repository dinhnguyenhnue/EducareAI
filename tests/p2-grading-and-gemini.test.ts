import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  DEFAULT_RUBRIC_SCORES,
  extractRubricScores,
} from "../src/app/giao-vien/cham-bai/TeacherGradingWorkspace";

const ROOT = process.cwd();

test("P2-1: extractRubricScores resets to defaults on ungraded submission and parses/clamps saved scores", () => {
  assert.deepEqual(extractRubricScores(null), DEFAULT_RUBRIC_SCORES);
  assert.deepEqual(
    extractRubricScores({ rubricScores: null }),
    DEFAULT_RUBRIC_SCORES
  );
  assert.deepEqual(
    extractRubricScores({ rubricScores: "{invalid-json" }),
    DEFAULT_RUBRIC_SCORES
  );

  const parsed = extractRubricScores({
    rubricScores: JSON.stringify({
      crit_1: 2.8,
      crit_2: 1.9,
      crit_3: 2.2,
      crit_4: 1.3,
    }),
  });
  assert.deepEqual(parsed, {
    crit1: 2.8,
    crit2: 1.9,
    crit3: 2.2,
    crit4: 1.3,
  });

  const clamped = extractRubricScores({
    rubricScores: { crit_1: 99, crit_2: -2, crit_3: 2.9, crit_4: 1.44 },
  });
  assert.deepEqual(clamped, {
    crit1: 3.0,
    crit2: 0,
    crit3: 2.5,
    crit4: 1.4,
  });
});

test("P2-1 & P2-2: TeacherGradingWorkspace syncs rubric on selectedSub?.id and calls server SUGGEST_FEEDBACK instead of hardcoded template", () => {
  const src = fs.readFileSync(
    path.join(ROOT, "src/app/giao-vien/cham-bai/TeacherGradingWorkspace.tsx"),
    "utf8"
  );
  assert.ok(
    !src.includes("Giáo viên đánh giá rất cao tinh thần tự nghiên cứu"),
    "Must not keep hardcoded sample feedback template"
  );
  assert.ok(src.includes("extractRubricScores(selectedSub)"));
  assert.ok(src.includes("[selectedSub?.id]"));
  assert.ok(src.includes('action: "SUGGEST_FEEDBACK"'));
});

test("P2-2: /api/grading SUGGEST_FEEDBACK checks class scope, redacts PII, and returns 503 when Gemini is unconfigured", () => {
  const src = fs.readFileSync(
    path.join(ROOT, "src/app/api/grading/route.ts"),
    "utf8"
  );
  assert.ok(src.includes('body?.action === "SUGGEST_FEEDBACK"'));
  assert.ok(src.includes("verifyTeacherClassScope"));
  assert.ok(src.includes("redactStudentPiiForExternalAi"));
  assert.ok(src.includes("callGeminiGenerateContentWithFallback"));
  assert.ok(src.includes("GEMINI_NOT_CONFIGURED"));
  assert.ok(src.includes("status: 503"));
});

test("G1: Gemini server helper provides model fallback chain and chat route uses it", () => {
  const gw = fs.readFileSync(
    path.join(ROOT, "src/lib/google-workspace.ts"),
    "utf8"
  );
  assert.ok(gw.includes("callGeminiGenerateContentWithFallback"));
  assert.ok(gw.includes("gemini-3.8-flash"));
  assert.ok(gw.includes("gemini-3.5-flash"));
  assert.ok(gw.includes("gemini-flash-lite-latest"));

  const chat = fs.readFileSync(
    path.join(ROOT, "src/app/api/ai/chat/route.ts"),
    "utf8"
  );
  assert.ok(chat.includes("callGeminiGenerateContentWithFallback"));
});
