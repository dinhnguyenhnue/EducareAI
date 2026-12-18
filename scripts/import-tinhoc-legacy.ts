/**
 * Nhập bài học và câu hỏi từ dự án cũ tinhoc_thayNguyen vào EducareAI.
 *
 *   pnpm exec tsx scripts/import-tinhoc-legacy.ts --teacher-email=<email GV>            # chạy thử, không ghi
 *   pnpm exec tsx scripts/import-tinhoc-legacy.ts --teacher-email=<email GV> --apply    # ghi vào DB
 *
 * An toàn:
 *  - Mặc định chỉ in kế hoạch (dry-run). Cần --apply mới ghi.
 *  - Từ chối DATABASE_URL không phải localhost/127.0.0.1 trừ khi có --allow-remote (để thầy tự chạy trên DB thật khi sẵn sàng).
 *  - Câu hỏi dùng mã cố định LEGACY-TH-Q<id 4 chữ số> → chạy lại không tạo trùng.
 *  - Câu hỏi nhập vào ở trạng thái PENDING_REVIEW (giáo viên duyệt trong Ngân hàng câu hỏi); thêm --approve để duyệt luôn.
 *  - Bài học đã có cùng tên trong cùng chủ đề sẽ được giữ nguyên (không ghi đè).
 */
import fs from "node:fs";
import path from "node:path";
import { PrismaClient } from "@prisma/client";
import { planLegacyImport, type LegacyContent } from "../src/lib/legacy-tinhoc-import";

const args = process.argv.slice(2);
const flag = (name: string) => args.includes(name);
const value = (name: string) => args.find((a) => a.startsWith(`${name}=`))?.split("=").slice(1).join("=");

const APPLY = flag("--apply");
const ALLOW_REMOTE = flag("--allow-remote");
const APPROVE = flag("--approve");
const TEACHER_EMAIL = value("--teacher-email");
const DATA_FILE = value("--file") ?? path.join(process.cwd(), "data/legacy/tinhoc-thaynguyen-content.json");

function isLocalDatabase(url: string | undefined): boolean {
  if (!url) return false;
  try {
    const host = new URL(url).hostname;
    return host === "localhost" || host === "127.0.0.1" || host === "::1";
  } catch {
    return false;
  }
}

async function main() {
  const data = JSON.parse(fs.readFileSync(DATA_FILE, "utf8")) as LegacyContent;
  const plan = planLegacyImport(data);

  console.log(
    `Kế hoạch: ${plan.subjects.length} môn (khối), ${plan.topics.length} chủ đề, ${plan.lessons.length} bài học, ` +
      `${plan.questions.length} câu hỏi (bỏ qua ${plan.skippedQuestions.length}).`
  );
  if (!APPLY) {
    console.log("Chạy thử: chưa ghi gì. Thêm --apply để ghi.");
    return;
  }
  if (!isLocalDatabase(process.env.DATABASE_URL) && !ALLOW_REMOTE) {
    throw new Error("DATABASE_URL không phải localhost. Thêm --allow-remote nếu thật sự muốn ghi vào CSDL này.");
  }
  if (!TEACHER_EMAIL) throw new Error("Cần --teacher-email=<email giáo viên sở hữu bài học>.");

  const prisma = new PrismaClient();
  try {
    const teacherUser = await prisma.user.findUnique({
      where: { email: TEACHER_EMAIL },
      select: { id: true, teacherProfile: { select: { id: true } } },
    });
    if (!teacherUser?.teacherProfile) throw new Error(`Không tìm thấy hồ sơ giáo viên cho ${TEACHER_EMAIL}.`);
    const teacherProfileId = teacherUser.teacherProfile.id;

    const subjectIdByCode = new Map<string, string>();
    let subjectsCreated = 0;
    for (const s of plan.subjects) {
      const existing = await prisma.subject.findUnique({ where: { code: s.code }, select: { id: true } });
      if (existing) {
        subjectIdByCode.set(s.code, existing.id);
      } else {
        const created = await prisma.subject.create({ data: s, select: { id: true } });
        subjectIdByCode.set(s.code, created.id);
        subjectsCreated++;
      }
    }

    const topicIdByLegacy = new Map<number, string>();
    let topicsCreated = 0;
    for (const t of plan.topics) {
      const subjectId = subjectIdByCode.get(t.subjectCode);
      if (!subjectId) continue;
      const existing = await prisma.topic.findFirst({ where: { subjectId, name: t.name }, select: { id: true } });
      if (existing) {
        topicIdByLegacy.set(t.legacyId, existing.id);
      } else {
        const created = await prisma.topic.create({
          data: { subjectId, name: t.name, orderIndex: t.orderIndex },
          select: { id: true },
        });
        topicIdByLegacy.set(t.legacyId, created.id);
        topicsCreated++;
      }
    }

    let lessonsCreated = 0;
    let lessonsKept = 0;
    for (const l of plan.lessons) {
      const topicId = topicIdByLegacy.get(l.legacyTopicId);
      if (!topicId) continue;
      const existing = await prisma.lesson.findFirst({ where: { topicId, title: l.title }, select: { id: true } });
      if (existing) {
        lessonsKept++;
        continue;
      }
      await prisma.lesson.create({
        data: {
          topicId,
          teacherId: teacherProfileId,
          title: l.title,
          contentBlocks: JSON.stringify(l.contentBlocks),
          status: "PUBLISHED",
          publishedAt: new Date(),
        },
      });
      lessonsCreated++;
    }

    const status = APPROVE ? "APPROVED" : "PENDING_REVIEW";
    for (const q of plan.questions) {
      const shared = { ...q, status, approvedById: APPROVE ? teacherUser.id : null };
      await prisma.question.upsert({
        where: { code: q.code },
        update: shared,
        create: { ...shared, authorId: teacherUser.id, version: 1, isAiDraft: false, isDemoData: false },
      });
    }

    await prisma.auditLog.create({
      data: {
        actorId: teacherUser.id,
        actorEmail: TEACHER_EMAIL,
        actorRole: "SYSTEM_IMPORT",
        action: "LEGACY_TINHOC_IMPORTED",
        resource: "CONTENT",
        status: "SUCCESS",
        details: JSON.stringify({ subjectsCreated, topicsCreated, lessonsCreated, lessonsKept, questions: plan.questions.length, status }),
      },
    });

    console.log(
      `Đã ghi: ${subjectsCreated} môn mới, ${topicsCreated} chủ đề mới, ${lessonsCreated} bài học mới ` +
        `(giữ nguyên ${lessonsKept} bài đã có), ${plan.questions.length} câu hỏi (${status}).`
    );
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
