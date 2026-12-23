import { inject } from '@angular/core';
import { CanActivateFn, Router, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { AuthService } from '../services/auth.service';

/**
 * Guard bảo vệ các trang cá nhân của thành viên (/tai-khoan, /lich-su-don-hang, /doi-mat-khau)
 */
export const authGuard: CanActivateFn = (route: ActivatedRouteSnapshot, state: RouterStateSnapshot) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (!auth.isLoggedIn()) {
    return router.createUrlTree(['/dang-nhap'], {
      queryParams: {
        returnUrl: state.url,
        notice: 'Vui lòng đăng nhập tài khoản để xem thông tin này.'
      }
    });
  }

  return true;
};
