import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Các route cần được bảo vệ (yêu cầu đăng nhập)
const protectedRoutes = ["/dashboard", "/tasks", "/submissions", "/comments"];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Kiểm tra xem URL hiện tại có nằm trong danh sách cần bảo vệ không
  const isProtectedRoute = protectedRoutes.some((route) =>
    pathname.startsWith(route)
  );

  if (isProtectedRoute) {
    // Chúng ta đã set cookie "accessToken" ở AuthContext lúc login
    const token = request.cookies.get("accessToken")?.value;

    if (!token) {
      // Nếu chưa đăng nhập, chuyển hướng về trang /login
      const loginUrl = new URL("/login", request.url);
      return NextResponse.redirect(loginUrl);
    }
  }

  // Nếu đã đăng nhập hoặc không phải route bảo vệ, cho đi trang tiếp
  return NextResponse.next();
}

// Cấu hình matcher để middleware chỉ chạy trên các đường dẫn cụ thể, tối ưu hiệu năng
export const config = {
  matcher: ["/dashboard/:path*", "/tasks/:path*", "/submissions/:path*", "/comments/:path*"],
};
