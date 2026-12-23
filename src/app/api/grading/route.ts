import { safeErrorMessage } from "@/lib/api-error";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "@/lib/auth";
import { verifyTeacherClassScope } from "@/lib/submission-guard";
import {
  autoSyncClassTrackingSheetNonBlocking,
  getEffectiveGeminiServerConfig,
  redactStudentPiiForExternalAi,
  callGeminiGenerateContentWithFallback,
} from "@/lib/google-workspace";

export async function POST(req: Request) {
  try {
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json(
        { error: "UNAUTHENTICATED: Vui lòng đăng nhập." },
        { status: 401 }
      );
    }

    if (
      session.role !== "TEACHER" &&
      session.role !== "SCHOOL_ADMIN" &&
      session.role !== "SUPER_ADMIN"
    ) {
      await prisma.auditLog.create({
        data: {
          actorId: session.user.id,
          actorEmail: session.user.email,
          actorRole: session.role,
          action: "UNAUTHORIZED_GRADING_ATTEMPT",
          resource: "GRADE",
          status: "DENIED",
        },
      });
      return NextResponse.json(
        { error: "FORBIDDEN: Học sinh và Phụ huynh không có quyền chấm điểm." },
        { status: 403 }
      );
    }

    const body = await req.json();

    if (body?.action === "SUGGEST_FEEDBACK") {
      const targetSubmissionId =
        typeof body.submissionId === "string" ? body.submissionId.trim() : "";
      if (!targetSubmissionId) {
        return NextResponse.json(
          { error: "Thiếu mã bài nộp (submissionId)." },
          { status: 400 }
        );
      }

      const targetSub = await prisma.submission.findUnique({
        where: { id: targetSubmissionId },
        include: {
          assignment: { include: { subject: true, schoolClass: true } },
        },
      });
      if (!targetSub) {
        return NextResponse.json(
          { error: "Không tìm thấy bài nộp." },
          { status: 404 }
        );
      }

      const suggestScopeCheck = await verifyTeacherClassScope(
        session.user.id,
        session.role,
        targetSub.assignment.classId
      );
      if (!suggestScopeCheck.allowed) {
        await prisma.auditLog.create({
          data: {
            actorId: session.user.id,
            actorEmail: session.user.email,
            actorRole: session.role,
            action: "CROSS_CLASS_GRADING_BLOCKED",
            resource: "GRADE",
            resourceId: targetSubmissionId,
            status: "DENIED",
            details: JSON.stringify({ reason: suggestScopeCheck.reason }),
          },
        });
        return NextResponse.json(
          { error: suggestScopeCheck.reason || "FORBIDDEN_CLASS_SCOPE" },
          { status: 403 }
        );
      }

      const gemini = await getEffectiveGeminiServerConfig();
      if (!gemini.isConfigured || !gemini.apiKey) {
        return NextResponse.json(
          {
            code: "GEMINI_NOT_CONFIGURED",
            error:
              "Chưa cấu hình khóa Gemini API trên máy chủ nên chưa thể tạo gợi ý AI. Thầy/Cô vui lòng nhập nhận xét trực tiếp.",
          },
          { status: 503 }
        );
      }

      const safeContent = redactStudentPiiForExternalAi(
        targetSub.content || "(Học sinh không nhập phần văn bản)"
      );
      let attachmentSummaries = "Không có";
      if (targetSub.attachments) {
        try {
          const parsedAtt = JSON.parse(targetSub.attachments);
          if (Array.isArray(parsedAtt) && parsedAtt.length > 0) {
            attachmentSummaries = parsedAtt
              .map((a: any) =>
                redactStudentPiiForExternalAi(
                  String(a?.title || a?.fileName || a?.url || "Tệp đính kèm")
                )
              )
              .join(", ");
          }
        } catch {
          // Ignore malformed attachments JSON
        }
      }

      const rScores =
        body.rubricScores && typeof body.rubricScores === "object"
          ? body.rubricScores
          : {};
      const promptText = [
        `Môn học: ${targetSub.assignment.subject?.name || "Tin học"}`,
        `Bài tập: ${targetSub.assignment.title}`,
        `Yêu cầu bài tập: ${targetSub.assignment.description || ""}`,
        `Nội dung bài làm của học sinh (đã ẩn PII): ${safeContent}`,
        `Tệp/Liên kết đính kèm: ${attachmentSummaries}`,
        `Điểm dự kiến 4 tiêu chí Rubric — Chính xác & khoa học: ${rScores.crit_1 ?? "?"}/3.0; Sáng tạo & thẩm mỹ: ${rScores.crit_2 ?? "?"}/3.0; Ứng dụng & phản biện: ${rScores.crit_3 ?? "?"}/2.5; Tự đánh giá & trách nhiệm: ${rScores.crit_4 ?? "?"}/1.5.`,
      ].join("\n");

      const geminiResult = await callGeminiGenerateContentWithFallback({
        apiKey: gemini.apiKey,
        preferredModel: gemini.modelName,
        systemInstruction:
          "Bạn là trợ lý sư phạm của Giáo viên bộ môn trên nền tảng Educare AI. Hãy viết 2 đến 4 câu nhận xét ngắn gọn, khách quan, mang tính khích lệ (xưng 'Thầy/Cô' - 'em') dựa CHÍNH XÁC trên nội dung bài nộp, tệp đính kèm và điểm 4 tiêu chí Rubric được cung cấp. Nếu bài nộp thiếu nội dung chi tiết, hãy nêu đúng mức độ quan sát được và gợi ý hướng hoàn thiện. Tuyệt đối KHÔNG bịa đặt chi tiết không có trong bài nộp. Chỉ trả về đoạn văn tiếng Việt thuần, không tiêu đề, không markdown.",
        contents: [{ role: "user", parts: [{ text: promptText }] }],
      });

      if (!geminiResult.ok || !geminiResult.text) {
        return NextResponse.json(
          {
            error:
              geminiResult.errorMessage ||
              "Không thể kết nối Gemini AI để tạo gợi ý nhận xét lúc này. Thầy/Cô vui lòng thử lại hoặc tự nhập nhận xét.",
          },
          { status: 502 }
        );
      }

      await prisma.submission
        .update({
          where: { id: targetSub.id },
          data: { aiSuggestion: geminiResult.text },
        })
        .catch(() => null);

      return NextResponse.json({
        suggestion: geminiResult.text,
        modelUsed: geminiResult.modelUsed,
      });
    }

    const { submissionId, score, teacherComment, rubricScores, gradedBy } = body;
    const numericScore = parseFloat(score);
    if (!Number.isFinite(numericScore) || numericScore < 0) {
      return NextResponse.json(
        { error: "INVALID_SCORE: Điểm số không hợp lệ." },
        { status: 400 }
      );
    }

    const existingSub = await prisma.submission.findUnique({
      where: { id: submissionId },
      include: { assignment: { include: { schoolClass: true } } },
    });

    if (!existingSub) {
      return NextResponse.json(
        { error: "Không tìm thấy bài nộp." },
        { status: 404 }
      );
    }

    if (numericScore > existingSub.assignment.maxScore) {
      return NextResponse.json(
        {
          error: `INVALID_SCORE: Điểm chấm (${numericScore}) vượt quá điểm tối đa (${existingSub.assignment.maxScore}).`,
        },
        { status: 400 }
      );
    }

    // Kiểm tra phân công lớp của Giáo viên (chống IDOR chấm bài lớp khác)
    const scopeCheck = await verifyTeacherClassScope(
      session.user.id,
      session.role,
      existingSub.assignment.classId
    );
    if (!scopeCheck.allowed) {
      await prisma.auditLog.create({
        data: {
          actorId: session.user.id,
          actorEmail: session.user.email,
          actorRole: session.role,
          action: "CROSS_CLASS_GRADING_BLOCKED",
          resource: "GRADE",
          resourceId: submissionId,
          status: "DENIED",
          details: JSON.stringify({ reason: scopeCheck.reason }),
        },
      });
      return NextResponse.json(
        { error: scopeCheck.reason || "FORBIDDEN_CLASS_SCOPE" },
        { status: 403 }
      );
    }

    const updated = await prisma.submission.update({
      where: { id: submissionId },
      data: {
        score: numericScore,
        teacherComment,
        rubricScores: JSON.stringify(rubricScores),
        gradedBy: gradedBy || session.user.fullName,
        status: "GRADED",
        gradedAt: new Date(),
      },
    });

    const assignment = existingSub.assignment;

    if (assignment) {
      // Upsert official Grade record
      const existingGrade = await prisma.grade.findFirst({
        where: { submissionId: updated.id },
      });

      if (existingGrade) {
        await prisma.grade.update({
          where: { id: existingGrade.id },
          data: {
            score: numericScore,
            gradedBy: gradedBy || session.user.fullName,
            feedback: teacherComment,
            recordedAt: new Date(),
          },
        });
      } else {
        await prisma.grade.create({
          data: {
            studentId: updated.studentId,
            subjectId: assignment.subjectId,
            academicYearId: assignment.schoolClass.academicYearId,
            assignmentId: assignment.id,
            submissionId: updated.id,
            score: numericScore,
            maxScore: assignment.maxScore,
            gradeType: assignment.type,
            gradedBy: gradedBy || session.user.fullName,
            feedback: teacherComment,
          },
        });
      }

      await prisma.learningRecord.create({
        data: {
          studentId: updated.studentId,
          subjectId: assignment.subjectId,
          activityType: "ASSIGNMENT",
          score: numericScore,
          accuracyRate: numericScore * 10,
          detailData: JSON.stringify({
            assignmentId: updated.assignmentId,
            rubricScores,
          }),
        },
      });
    }

    await prisma.auditLog.create({
      data: {
        actorId: session.user.id,
        actorEmail: session.user.email,
        actorRole: session.role,
        action: "SUBMISSION_GRADED",
        resource: "GRADE",
        resourceId: updated.id,
        status: "SUCCESS",
        details: JSON.stringify({
          submissionId: updated.id,
          score: numericScore,
        }),
      },
    });

    // Tự động cập nhật Google Sheet của đúng lớp sau khi giáo viên chấm hoặc sửa điểm (kể cả điểm 0)
    const sheetSync = assignment?.classId
      ? await autoSyncClassTrackingSheetNonBlocking(
          session.user.id,
          assignment.classId,
          { academicYearId: assignment.schoolClass?.academicYearId }
        )
      : { syncStatus: "PENDING_SYNC" as const, spreadsheetId: null, errorMessage: null };

    return NextResponse.json({
      success: true,
      submission: updated,
      sheetSyncState: sheetSync.syncStatus,
      sheetSyncError: sheetSync.errorMessage,
    });
  } catch (err: any) {
    console.error("Grading API Error:", err);
    return NextResponse.json(
      { error: safeErrorMessage(err) },
      { status: 500 }
    );
  }
}
