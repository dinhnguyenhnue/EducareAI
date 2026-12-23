import { getServerSession } from "./auth";
import { emptyTeacherScope, getTeacherClassScope, type TeacherClassScope } from "./teacher-scope";

/**
 * Phạm vi lớp của người đang đăng nhập, dùng trong Server Component của cổng Giáo viên.
 * Không có phiên → phạm vi rỗng (middleware vốn đã chuyển hướng về trang đăng nhập).
 */
export async function getCurrentTeacherScope(): Promise<TeacherClassScope> {
  const session = await getServerSession();
  if (!session) {
    return emptyTeacherScope();
  }
  return getTeacherClassScope(session.user.id, session.role);
}
