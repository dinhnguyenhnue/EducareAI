import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "@/lib/auth";
import {
  canChangeStatus,
  canModerateMessages,
  canPostMessage,
  canViewConversation,
  presentMessageBody,
  sanitizeMessageBody,
  toMessagingRole,
  type MessagingRole,
} from "@/lib/messaging";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

async function loadContext(conversationId: string) {
  const session = await getServerSession();
  if (!session) return { error: NextResponse.json({ error: "UNAUTHENTICATED" }, { status: 401 }) };
  const role = toMessagingRole(session.role, session.isSuperAdmin);
  if (!role) return { error: NextResponse.json({ error: "FORBIDDEN" }, { status: 403 }) };

  const conversation = await prisma.conversation.findUnique({
    where: { id: conversationId },
    select: {
      id: true,
      kind: true,
      subject: true,
      status: true,
      createdAt: true,
      student: { select: { id: true, user: { select: { fullName: true } }, schoolClass: { select: { name: true } } } },
      assignment: { select: { id: true, title: true, dueAt: true } },
      participants: {
        select: { userId: true, role: true, lastReadAt: true, user: { select: { fullName: true } } },
      },
    },
  });
  // Trả 404 cả khi không có quyền xem để không lộ sự tồn tại của cuộc trao đổi.
  if (!conversation) return { error: NextResponse.json({ error: "NOT_FOUND" }, { status: 404 }) };
  const isParticipant = conversation.participants.some((p) => p.userId === session.user.id);
  if (!canViewConversation(role, isParticipant)) {
    return { error: NextResponse.json({ error: "NOT_FOUND" }, { status: 404 }) };
  }
  return { session, role, conversation, isParticipant };
}

function serializeMessage(
  viewer: MessagingRole,
  me: string,
  m: {
    id: string;
    senderId: string;
    senderRole: string;
    body: string;
    status: string;
    hiddenReason: string | null;
    createdAt: Date;
    sender: { fullName: string };
  }
) {
  return {
    id: m.id,
    senderId: m.senderId,
    senderName: m.sender.fullName,
    senderRole: m.senderRole,
    body: presentMessageBody(viewer, m),
    hidden: m.status === "HIDDEN",
    hiddenReason: viewer === "ADMIN" ? m.hiddenReason : null,
    fromMe: m.senderId === me,
    createdAt: m.createdAt,
  };
}

const MESSAGE_SELECT = {
  id: true,
  senderId: true,
  senderRole: true,
  body: true,
  status: true,
  hiddenReason: true,
  createdAt: true,
  sender: { select: { fullName: true } },
} as const;

export async function GET(_req: Request, context: Ctx) {
  const { id } = await context.params;
  const ctx = await loadContext(id);
  if ("error" in ctx) return ctx.error;
  const { session, role, conversation, isParticipant } = ctx;

  const messages = await prisma.conversationMessage.findMany({
    where: { conversationId: id },
    orderBy: { createdAt: "asc" },
    take: 500,
    select: MESSAGE_SELECT,
  });

  if (isParticipant) {
    await prisma.conversationParticipant.update({
      where: { conversationId_userId: { conversationId: id, userId: session.user.id } },
      data: { lastReadAt: new Date() },
    });
  }

  return NextResponse.json({
    role,
    conversation: {
      id: conversation.id,
      kind: conversation.kind,
      subject: conversation.subject,
      status: conversation.status,
      createdAt: conversation.createdAt,
      student: {
        id: conversation.student.id,
        fullName: conversation.student.user.fullName,
        className: conversation.student.schoolClass?.name ?? null,
      },
      assignment: conversation.assignment,
      participants: conversation.participants.map((p) => ({
        userId: p.userId,
        role: p.role,
        fullName: p.user.fullName,
      })),
      isParticipant,
      canPost: canPostMessage(role, isParticipant, conversation.status),
      canModerate: canModerateMessages(role),
    },
    messages: messages.map((m) => serializeMessage(role, session.user.id, m)),
  });
}

export async function POST(req: Request, context: Ctx) {
  const { id } = await context.params;
  const ctx = await loadContext(id);
  if ("error" in ctx) return ctx.error;
  const { session, role, conversation, isParticipant } = ctx;

  if (!canPostMessage(role, isParticipant, conversation.status)) {
    return NextResponse.json(
      { error: "Cuộc trao đổi đã bị khoá, không gửi thêm tin được." },
      { status: 403 }
    );
  }

  let payload: Record<string, unknown>;
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json({ error: "Dữ liệu gửi lên không hợp lệ." }, { status: 400 });
  }
  const body = sanitizeMessageBody(payload.body);
  if (!body) {
    return NextResponse.json({ error: "Nội dung trống hoặc quá dài (tối đa 4000 ký tự)." }, { status: 400 });
  }

  const now = new Date();
  const created = await prisma.$transaction(async (tx) => {
    const msg = await tx.conversationMessage.create({
      data: { conversationId: id, senderId: session.user.id, senderRole: role, body, createdAt: now },
      select: MESSAGE_SELECT,
    });
    // Quản lý trả lời lần đầu → trở thành thành viên để thấy tin chưa đọc.
    await tx.conversationParticipant.upsert({
      where: { conversationId_userId: { conversationId: id, userId: session.user.id } },
      create: { conversationId: id, userId: session.user.id, role, lastReadAt: now },
      update: { lastReadAt: now },
    });
    await tx.conversation.update({
      where: { id },
      // Có tin mới thì mở lại cuộc trao đổi đã "giải quyết".
      data: { lastMessageAt: now, ...(conversation.status === "RESOLVED" ? { status: "OPEN" } : {}) },
    });
    return msg;
  });

  return NextResponse.json(
    { success: true, message: serializeMessage(role, session.user.id, created) },
    { status: 201 }
  );
}

/**
 * Body: { status: "OPEN" | "RESOLVED" | "LOCKED" }
 *    or { hideMessageId: string, reason?: string } / { unhideMessageId: string }  (chỉ quản lý)
 */
export async function PATCH(req: Request, context: Ctx) {
  const { id } = await context.params;
  const ctx = await loadContext(id);
  if ("error" in ctx) return ctx.error;
  const { session, role, conversation, isParticipant } = ctx;

  let payload: Record<string, unknown>;
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json({ error: "Dữ liệu gửi lên không hợp lệ." }, { status: 400 });
  }

  const audit = (action: string, details: Record<string, unknown>) =>
    prisma.auditLog.create({
      data: {
        actorId: session.user.id,
        actorEmail: session.user.email,
        actorRole: session.role,
        action,
        resource: "CONVERSATION",
        resourceId: id,
        status: "SUCCESS",
        details: JSON.stringify(details),
      },
    });

  if (typeof payload.status === "string") {
    const next = payload.status;
    if (!canChangeStatus(role, isParticipant, conversation.status, next)) {
      return NextResponse.json({ error: "Bạn không có quyền đổi trạng thái này." }, { status: 403 });
    }
    await prisma.conversation.update({ where: { id }, data: { status: next } });
    if (next === "LOCKED" || conversation.status === "LOCKED") {
      await audit("CONVERSATION_STATUS_CHANGED", { from: conversation.status, to: next });
    }
    return NextResponse.json({ success: true, status: next });
  }

  const hideId = typeof payload.hideMessageId === "string" ? payload.hideMessageId : null;
  const unhideId = typeof payload.unhideMessageId === "string" ? payload.unhideMessageId : null;
  if (hideId || unhideId) {
    if (!canModerateMessages(role)) {
      return NextResponse.json({ error: "Chỉ quản lý mới được ẩn tin nhắn." }, { status: 403 });
    }
    const messageId = (hideId || unhideId) as string;
    const reason =
      typeof payload.reason === "string" ? payload.reason.trim().slice(0, 300) || null : null;
    const result = await prisma.conversationMessage.updateMany({
      where: { id: messageId, conversationId: id },
      data: hideId
        ? { status: "HIDDEN", hiddenById: session.user.id, hiddenReason: reason }
        : { status: "VISIBLE", hiddenById: null, hiddenReason: null },
    });
    if (result.count === 0) {
      return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
    }
    await audit(hideId ? "CONVERSATION_MESSAGE_HIDDEN" : "CONVERSATION_MESSAGE_UNHIDDEN", {
      messageId,
      reason,
    });
    return NextResponse.json({ success: true });
  }

  return NextResponse.json({ error: "Không có thay đổi nào được yêu cầu." }, { status: 400 });
}
