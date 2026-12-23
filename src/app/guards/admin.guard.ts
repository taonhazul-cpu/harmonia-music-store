import { inject } from '@angular/core';
import { CanActivateFn, Router, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { AuthService } from '../services/auth.service';

/**
 * Guard bảo vệ các trang quản trị hệ thống (/admin/*)
 * Chỉ cho phép người dùng đã đăng nhập VÀ có quyền Admin truy cập.
 * Nếu chưa đăng nhập hoặc không phải admin, chặn và chuyển hướng kèm thông báo.
 */
export const adminGuard: CanActivateFn = (route: ActivatedRouteSnapshot, state: RouterStateSnapshot) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  // 1. Trường hợp CHƯA ĐĂNG NHẬP
  if (!auth.isLoggedIn()) {
    return router.createUrlTree(['/dang-nhap'], {
      queryParams: {
        returnUrl: state.url,
        notice: 'Vui lòng đăng nhập bằng tài khoản Quản trị viên để truy cập trang quản trị.'
      }
    });
  }

  // 2. Trường hợp ĐÃ ĐĂNG NHẬP NHƯNG KHÔNG PHẢI ADMIN (User/Customer thường)
  if (!auth.isAdmin()) {
    return router.createUrlTree(['/dang-nhap'], {
      queryParams: {
        returnUrl: state.url,
        error: 'Tài khoản của bạn không có quyền Quản trị viên (Admin)! Vui lòng đăng nhập bằng tài khoản Admin để truy cập.'
      }
    });
  }

  // 3. Đúng là tài khoản Admin hợp lệ
  return true;
};
