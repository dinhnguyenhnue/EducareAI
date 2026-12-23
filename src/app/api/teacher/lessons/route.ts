import { safeErrorMessage } from "@/lib/api-error";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "@/lib/auth";
import { createGoogleDocFromTemplate } from "@/lib/google-workspace";
import {
  parseAndNormalizeDriveMaterial,
  type DriveKindHint,
} from "@/lib/drive-url";

export async function POST(req: Request) {
  try {
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json({ error: "UNAUTHENTICATED" }, { status: 401 });
    }
    if (
      session.role !== "TEACHER" &&
      session.role !== "SCHOOL_ADMIN" &&
      session.role !== "SUPER_ADMIN"
    ) {
      return NextResponse.json(
        { error: "FORBIDDEN: Chỉ Giáo viên mới có quyền tạo bài giảng." },
        { status: 403 }
      );
    }

    const body = await req.json();
    const {
      topicId: requestedTopicId,
      newTopic,
      title,
      objectiveText,
      summaryParagraph,
      activityContent,
      driveFileUrl,
      driveMaterialTitle,
      driveMaterialDescription,
      driveKindHint,
      assetIds,
      createGoogleDoc,
    } = body;

    const newTopicName =
      typeof newTopic?.name === "string" ? newTopic.name.trim().slice(0, 200) : "";
    const newTopicSubjectId =
      typeof newTopic?.subjectId === "string" ? newTopic.subjectId : "";
    const wantsNewTopic = !requestedTopicId && Boolean(newTopicName && newTopicSubjectId);

    if ((!requestedTopicId && !wantsNewTopic) || typeof title !== "string" || !title.trim()) {
      return NextResponse.json(
        { error: "Vui lòng chọn Chủ đề và nhập Tiêu đề bài giảng." },
        { status: 400 }
      );
    }

    const normalizedMaterials: Array<{
      title: string;
      url: string;
      description: string;
      kind: string;
      resourceKey: string | null;
    }> = [];

    if (typeof driveFileUrl === "string" && driveFileUrl.trim().length > 0) {
      const parsedDrive = parseAndNormalizeDriveMaterial({
        url: driveFileUrl.trim(),
        title:
          (typeof driveMaterialTitle === "string" && driveMaterialTitle.trim()) ||
          `Tài liệu: ${title.trim()}`,
        description:
          typeof driveMaterialDescription === "string"
            ? driveMaterialDescription.trim()
            : "",
        kindHint: (driveKindHint as DriveKindHint) || "AUTO",
      });

      if (!parsedDrive.valid) {
        return NextResponse.json(
          { error: parsedDrive.error || "Liên kết Google Drive không hợp lệ." },
          { status: 400 }
        );
      }

      normalizedMaterials.push({
        title: parsedDrive.title,
        url: parsedDrive.rawUrl,
        description: parsedDrive.description,
        kind: parsedDrive.kind,
        resourceKey: parsedDrive.resourceKey,
      });
    }

    if (Array.isArray(assetIds) && assetIds.length > 0) {
      for (const aId of assetIds) {
        if (typeof aId === "string" && aId.trim()) {
          normalizedMaterials.push({
            title: `Tệp học liệu tải lên (${title.trim()})`,
            url: `/api/assets/${aId.trim()}`,
            description: "",
            kind: "INTERNAL_ASSET",
            resourceKey: null,
          });
        }
      }
    }

    const teacherProfileId =
      session.user.teacherProfile?.id ||
      (session.role === "TEACHER" ? undefined : (await prisma.teacherProfile.findFirst())?.id);
    if (!teacherProfileId) {
      return NextResponse.json(
        { error: "Không tìm thấy hồ sơ giáo viên." },
        { status: 404 }
      );
    }

    let topic = requestedTopicId
      ? await prisma.topic.findUnique({
          where: { id: String(requestedTopicId) },
          include: { subject: true },
        })
      : null;
    if (wantsNewTopic) {
      const subject = await prisma.subject.findUnique({ where: { id: newTopicSubjectId } });
      if (subject) {
        // Trùng tên trong cùng môn thì dùng lại, không tạo chủ đề thứ hai.
        topic =
          (await prisma.topic.findFirst({
            where: { subjectId: subject.id, name: newTopicName },
            include: { subject: true },
          })) ??
          (await prisma.topic.create({
            data: {
              subjectId: subject.id,
              name: newTopicName,
              orderIndex: await prisma.topic.count({ where: { subjectId: subject.id } }),
            },
            include: { subject: true },
          }));
      }
    }
    if (!topic) {
      return NextResponse.json(
        { error: "Không tìm thấy chủ đề hoặc môn học đã chọn. Vui lòng tải lại trang rồi chọn lại." },
        { status: 400 }
      );
    }

    let googleDocId: string | null = null;
    if (createGoogleDoc) {
      const docRes = await createGoogleDocFromTemplate(session.user.id, {
        title,
        templateType: "LESSON_PLAN",
        subjectName: topic.subject.name,
        gradeLevel: topic.subject.gradeLevel,
        topicName: topic.name,
        teacherName: session.user.fullName,
      });
      googleDocId = docRes.docId;
    }

    const contentBlocks = [
      ...(objectiveText
        ? [
            {
              type: "objective",
              content: String(objectiveText).trim(),
            },
          ]
        : []),
      { type: "heading", content: "1. Nội dung trọng tâm" },
      {
        type: "paragraph",
        content:
          summaryParagraph ||
          "Học sinh tự nghiên cứu học liệu, đặt câu hỏi phản biện và thực hành tạo sản phẩm số.",
      },
      ...(activityContent
        ? [
            {
              type: "activity",
              title: "Nhiệm vụ thực hành trên lớp",
              content: activityContent,
            },
          ]
        : []),
    ];

    const driveLinks =
      normalizedMaterials.length > 0
        ? JSON.stringify(normalizedMaterials)
        : null;

    const lesson = await prisma.lesson.create({
      data: {
        topicId: topic.id,
        teacherId: teacherProfileId,
        title: title.trim(),
        contentBlocks: JSON.stringify(contentBlocks),
        status: "PUBLISHED",
        publishedAt: new Date(),
        googleDocId,
        driveFileLinks: driveLinks,
      },
      include: {
        topic: { include: { subject: true } },
        teacher: { include: { user: true } },
      },
    });

    return NextResponse.json({ success: true, lesson });
  } catch (err: any) {
    return NextResponse.json({ error: safeErrorMessage(err) }, { status: 500 });
  }
}
