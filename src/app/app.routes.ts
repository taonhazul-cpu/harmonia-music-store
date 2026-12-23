import { Routes } from '@angular/router';
import { adminGuard } from './guards/admin.guard';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/home/home').then(m => m.HomeComponent),
  },
  {
    path: 'san-pham',
    loadComponent: () => import('./pages/products/products').then(m => m.ProductsComponent),
  },
  {
    path: 'san-pham/:slug',
    loadComponent: () => import('./pages/product-detail/product-detail').then(m => m.ProductDetailComponent),
  },
  {
    path: 'gio-hang',
    loadComponent: () => import('./pages/cart/cart').then(m => m.CartComponent),
  },
  {
    path: 'thanh-toan',
    loadComponent: () => import('./pages/checkout/checkout').then(m => m.CheckoutComponent),
  },
  {
    path: 'bai-viet',
    loadComponent: () => import('./pages/articles/articles').then(m => m.ArticlesComponent),
  },
  {
    path: 'bai-viet/:slug',
    loadComponent: () => import('./pages/article-detail/article-detail').then(m => m.ArticleDetailComponent),
  },
  {
    path: 'gioi-thieu',
    loadComponent: () => import('./pages/about/about').then(m => m.AboutComponent),
  },
  {
    path: 'lien-he',
    loadComponent: () => import('./pages/contact/contact').then(m => m.ContactComponent),
  },
  {
    path: 'dang-nhap',
    loadComponent: () => import('./pages/auth/login/login').then(m => m.LoginComponent),
  },
  {
    path: 'dang-ky',
    loadComponent: () => import('./pages/auth/register/register').then(m => m.RegisterComponent),
  },
  {
    path: 'register',
    redirectTo: 'dang-ky',
  },
  {
    path: 'kiem-tra-email',
    loadComponent: () => import('./pages/auth/check-email/check-email').then(m => m.CheckEmailComponent),
  },
  {
    path: 'check-email',
    redirectTo: 'kiem-tra-email',
  },
  {
    path: 'xac-thuc-email',
    loadComponent: () => import('./pages/auth/verify-email/verify-email').then(m => m.VerifyEmailComponent),
  },
  {
    path: 'verify-email',
    loadComponent: () => import('./pages/auth/verify-email/verify-email').then(m => m.VerifyEmailComponent),
  },
  {
    path: 'verify-email/:token',
    loadComponent: () => import('./pages/auth/verify-email/verify-email').then(m => m.VerifyEmailComponent),
  },
  {
    path: 'quen-mat-khau',
    loadComponent: () => import('./pages/auth/forgot-password/forgot-password').then(m => m.ForgotPasswordComponent),
  },
  {
    path: 'doi-mat-khau',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/auth/change-password/change-password').then(m => m.ChangePasswordComponent),
  },
  {
    path: 'tai-khoan',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/profile/profile').then(m => m.ProfileComponent),
  },
  {
    path: 'profile',
    redirectTo: 'tai-khoan',
  },
  {
    path: 'lich-su-don-hang',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/orders/user-orders').then(m => m.UserOrdersComponent),
  },
  {
    path: 'don-hang',
    redirectTo: 'lich-su-don-hang',
  },
  {
    path: 'tai-khoan/don-hang',
    redirectTo: 'lich-su-don-hang',
  },

  // ================= ADMIN ROUTES (Chỉ Admin mới có quyền truy cập) =================
  {
    path: 'admin',
    canActivate: [adminGuard],
    loadComponent: () => import('./pages/admin/dashboard/admin-dashboard').then(m => m.AdminDashboardComponent),
  },
  {
    path: 'admin/san-pham',
    canActivate: [adminGuard],
    loadComponent: () => import('./pages/admin/products/admin-products').then(m => m.AdminProductsComponent),
  },
  {
    path: 'admin/san-pham/them',
    canActivate: [adminGuard],
    loadComponent: () => import('./pages/admin/add-product/admin-add-product').then(m => m.AdminAddProductComponent),
  },
  {
    path: 'admin/danh-muc',
    canActivate: [adminGuard],
    loadComponent: () => import('./pages/admin/categories/admin-categories').then(m => m.AdminCategoriesComponent),
  },
  {
    path: 'admin/users',
    canActivate: [adminGuard],
    loadComponent: () => import('./pages/admin/users/admin-users').then(m => m.AdminUsersComponent),
  },
  {
    path: 'admin/nguoi-dung',
    redirectTo: 'admin/users',
  },
  {
    path: 'admin/orders',
    canActivate: [adminGuard],
    loadComponent: () => import('./pages/admin/orders/admin-orders').then(m => m.AdminOrdersComponent),
  },
  {
    path: 'admin/don-hang',
    redirectTo: 'admin/orders',
  },
  {
    path: 'admin/chat',
    canActivate: [adminGuard],
    loadComponent: () => import('./pages/admin/chat/admin-chat').then(m => m.AdminChatComponent),
  },
  {
    path: 'admin/tin-nhan',
    redirectTo: 'admin/chat',
  },
  {
    path: 'admin/music',
    canActivate: [adminGuard],
    loadComponent: () => import('./pages/admin/music/admin-music').then(m => m.AdminMusicComponent),
  },
  {
    path: 'admin/nhac-nen',
    redirectTo: 'admin/music',
  },
  {
    path: 'admin/ho-tro',
    redirectTo: 'admin/chat',
  },
  {
    path: '**',
    redirectTo: '',
  }
];
