import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "@/lib/auth";
import {
  CONVERSATION_STATUSES,
  SUBJECT_MAX_LENGTH,
  canStartConversation,
  conversationKindFor,
  getMessagingContacts,
  newConversationInputError,
  presentMessageBody,
  sanitizeMessageBody,
  toMessagingRole,
} from "@/lib/messaging";

export const dynamic = "force-dynamic";

const LIST_LIMIT = 100;

export async function GET(req: Request) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "UNAUTHENTICATED" }, { status: 401 });
  }
  const role = toMessagingRole(session.role, session.isSuperAdmin);
  if (!role) {
    return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 });
  }

  const url = new URL(req.url);
  const statusFilter = url.searchParams.get("status");
  const kindFilter = url.searchParams.get("kind");
  const me = session.user.id;

  const where: Record<string, unknown> = {};
  if (role !== "ADMIN") where.participants = { some: { userId: me } };
  if (statusFilter && CONVERSATION_STATUSES.includes(statusFilter as never)) where.status = statusFilter;
  if (kindFilter === "STUDENT_TEACHER" || kindFilter === "PARENT_TEACHER") where.kind = kindFilter;

  try {
    const conversations = await prisma.conversation.findMany({
      where,
      orderBy: { lastMessageAt: "desc" },
      take: LIST_LIMIT,
      select: {
        id: true,
        kind: true,
        subject: true,
        status: true,
        lastMessageAt: true,
        student: { select: { id: true, user: { select: { fullName: true } }, schoolClass: { select: { name: true } } } },
        assignment: { select: { id: true, title: true } },
        participants: {
          select: { userId: true, role: true, lastReadAt: true, user: { select: { fullName: true } } },
        },
        messages: {
          orderBy: { createdAt: "desc" },
          take: 1,
          select: { body: true, status: true, senderId: true, createdAt: true },
        },
      },
    });

    const items = await Promise.all(
      conversations.map(async (c) => {
        const mine = c.participants.find((p) => p.userId === me);
        const unread = mine
          ? await prisma.conversationMessage.count({
              where: {
                conversationId: c.id,
                senderId: { not: me },
                status: "VISIBLE",
                ...(mine.lastReadAt ? { createdAt: { gt: mine.lastReadAt } } : {}),
              },
            })
          : 0;
        const last = c.messages[0];
        return {
          id: c.id,
          kind: c.kind,
          subject: c.subject,
          status: c.status,
          lastMessageAt: c.lastMessageAt,
          student: {
            id: c.student.id,
            fullName: c.student.user.fullName,
            className: c.student.schoolClass?.name ?? null,
          },
          assignment: c.assignment,
          participants: c.participants.map((p) => ({
            userId: p.userId,
            role: p.role,
            fullName: p.user.fullName,
          })),
          isParticipant: !!mine,
          unread,
          lastMessage: last
            ? {
                preview: presentMessageBody(role, last).slice(0, 140),
                fromMe: last.senderId === me,
                createdAt: last.createdAt,
              }
            : null,
        };
      })
    );

    return NextResponse.json({ role, conversations: items });
  } catch (err) {
    console.error("[messages/conversations] list failed:", err);
    return NextResponse.json({ error: "Không tải được hộp thư." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "UNAUTHENTICATED" }, { status: 401 });
  }
  const role = toMessagingRole(session.role, session.isSuperAdmin);
  if (!role) {
    return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Dữ liệu gửi lên không hợp lệ." }, { status: 400 });
  }

  const recipientUserId = typeof body.recipientUserId === "string" ? body.recipientUserId : "";
  const studentId = typeof body.studentId === "string" ? body.studentId : "";
  const assignmentId = typeof body.assignmentId === "string" && body.assignmentId ? body.assignmentId : null;
  const subject =
    sanitizeMessageBody(body.subject, SUBJECT_MAX_LENGTH)?.replace(/\s+/g, " ") ?? null;
  const message = sanitizeMessageBody(body.message);

  if (!recipientUserId || !studentId) {
    return NextResponse.json({ error: "Vui lòng chọn người nhận." }, { status: 400 });
  }
  const inputError = newConversationInputError(body.subject, body.message);
  if (inputError || !subject || !message) {
    return NextResponse.json({ error: inputError ?? "Dữ liệu gửi lên không hợp lệ." }, { status: 400 });
  }

  // Luôn tính lại danh bạ ở server — không tin quan hệ do client gửi lên.
  const contacts = await getMessagingContacts(prisma, { userId: session.user.id, role });
  const contact = contacts.find((c) => c.userId === recipientUserId && c.studentId === studentId);
  if (!contact || !canStartConversation(role, contact.role)) {
    return NextResponse.json(
      { error: "Bạn không thể nhắn người này về học sinh đã chọn." },
      { status: 403 }
    );
  }
  if (assignmentId && !contact.assignments.some((a) => a.id === assignmentId)) {
    return NextResponse.json({ error: "Bài tập không thuộc phạm vi cuộc trao đổi." }, { status: 400 });
  }

  try {
    const now = new Date();
    const created = await prisma.conversation.create({
      data: {
        kind: conversationKindFor(role, contact.role),
        subject,
        studentId,
        assignmentId,
        classId: contact.classId,
        createdById: session.user.id,
        lastMessageAt: now,
        participants: {
          create: [
            { userId: session.user.id, role, lastReadAt: now },
            { userId: recipientUserId, role: contact.role },
          ],
        },
        messages: {
          create: { senderId: session.user.id, senderRole: role, body: message, createdAt: now },
        },
      },
      select: { id: true },
    });
    return NextResponse.json({ success: true, conversationId: created.id }, { status: 201 });
  } catch (err) {
    console.error("[messages/conversations] create failed:", err);
    return NextResponse.json({ error: "Không tạo được cuộc trao đổi." }, { status: 500 });
  }
}
