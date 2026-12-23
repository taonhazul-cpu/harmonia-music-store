import { Component, inject, signal, OnInit } from '@angular/core';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <div class="min-h-[80vh] flex items-center justify-center py-16 px-4 sm:px-6 lg:px-8">
      <div class="max-w-md w-full bg-slate-900 border border-slate-800 rounded-3xl p-8 sm:p-10 shadow-2xl space-y-6">

        <div class="text-center space-y-2">
          <div class="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-600 to-amber-400 flex items-center justify-center text-slate-950 font-black text-2xl mx-auto shadow-lg shadow-amber-500/20">
            <i class="fa-solid fa-music"></i>
          </div>
          <h1 class="text-2xl font-black text-white font-display">Đăng Nhập Tài Khoản</h1>
          <p class="text-xs text-slate-400">Chào mừng bạn quay trở lại với Harmonia Music Store</p>
        </div>

        <!-- Quick Demo Account Fill -->
        <div class="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 space-y-2 text-xs">
          <span class="text-amber-400 font-bold block flex items-center gap-1.5">
            <i class="fa-solid fa-lightbulb"></i> Tài Khoản Thử Nghiệm (Demo):
          </span>
          <div class="flex gap-2">
            <button
              type="button"
              (click)="fillDemo('admin@musicstore.vn', 'admin123')"
              class="flex-1 py-1.5 px-2 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-300 font-semibold text-[11px] transition-colors"
            >
              👑 Quản Trị Viên (Admin)
            </button>
            <button
              type="button"
              (click)="fillDemo('nha@gmail.com', '123123')"
              class="flex-1 py-1.5 px-2 rounded-lg bg-slate-800 hover:bg-slate-750 border border-slate-700 text-slate-300 font-semibold text-[11px] transition-colors"
            >
              👤 Khách Hàng (User)
            </button>
          </div>
        </div>

        @if (noticeMessage()) {
          <div class="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-center gap-2">
            <i class="fa-solid fa-triangle-exclamation text-amber-400"></i>
            <span>{{ noticeMessage() }}</span>
          </div>
        }

        @if (errorMessage()) {
          <div class="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center gap-2">
            <i class="fa-solid fa-circle-exclamation text-rose-400"></i>
            <span>{{ errorMessage() }}</span>
          </div>
        }

        <form (ngSubmit)="onLogin()" class="space-y-4">
          <div>
            <label class="text-xs text-slate-300 font-semibold block mb-1.5">Địa chỉ Email *</label>
            <div class="relative">
              <input
                type="email"
                [(ngModel)]="email"
                name="email"
                required
                placeholder="name@example.com"
                class="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 pl-10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
              />
              <i class="fa-regular fa-envelope absolute left-3.5 top-3 text-slate-400 text-xs"></i>
            </div>
          </div>

          <div>
            <label class="text-xs text-slate-300 font-semibold block mb-1.5">Mật khẩu *</label>
            <div class="relative">
              <input
                [type]="showPassword() ? 'text' : 'password'"
                [(ngModel)]="password"
                name="password"
                required
                placeholder="••••••••"
                class="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 pl-10 pr-10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
              />
              <i class="fa-solid fa-lock absolute left-3.5 top-3 text-slate-400 text-xs"></i>
              <button
                type="button"
                (click)="showPassword.set(!showPassword())"
                class="absolute right-3.5 top-2.5 text-slate-400 hover:text-white"
              >
                <i class="fa-regular" [ngClass]="showPassword() ? 'fa-eye-slash' : 'fa-eye'"></i>
              </button>
            </div>
          </div>

          <!-- Ghi nhớ đăng nhập & Quên mật khẩu -->
          <div class="flex items-center justify-between pt-1">
            <label class="flex items-center gap-2 cursor-pointer select-none group">
              <input
                type="checkbox"
                [(ngModel)]="rememberMe"
                name="rememberMe"
                class="w-4 h-4 rounded border-slate-700 bg-slate-800 text-amber-500 focus:ring-amber-500/30 focus:ring-offset-0 focus:ring-2 accent-amber-500 cursor-pointer"
              />
              <span class="text-xs text-slate-300 group-hover:text-amber-400 transition-colors">
                Ghi nhớ đăng nhập
              </span>
            </label>
            <a routerLink="/quen-mat-khau" class="text-xs text-amber-400 hover:underline">
              Quên mật khẩu?
            </a>
          </div>

          <button
            type="submit"
            [disabled]="isLoading()"
            class="w-full py-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm shadow-lg shadow-amber-500/20 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
          >
            @if (isLoading()) {
              <i class="fa-solid fa-spinner fa-spin"></i> Đang Đăng Nhập...
            } @else {
              <i class="fa-solid fa-right-to-bracket"></i> Đăng Nhập
            }
          </button>
        </form>

        <div class="pt-4 border-t border-slate-800 text-center text-xs text-slate-400">
          Chưa có tài khoản Harmonia?
          <a routerLink="/dang-ky" class="text-amber-400 font-bold hover:underline ml-1">Đăng ký ngay</a>
        </div>

      </div>
    </div>
  `
})
export class LoginComponent implements OnInit {
  auth = inject(AuthService);
  router = inject(Router);
  route = inject(ActivatedRoute);

  email = '';
  password = '';
  rememberMe = true;
  isLoading = signal(false);
  errorMessage = signal('');
  noticeMessage = signal('');
  showPassword = signal(false);

  private readonly REMEMBER_EMAIL_KEY = 'harmonia_remembered_email';
  private readonly REMEMBER_FLAG_KEY = 'harmonia_remember_me';

  ngOnInit(): void {
    // 1. Đọc thông báo từ Guard nếu có (khi người dùng bị chặn truy cập)
    const qParams = this.route.snapshot.queryParams;
    if (qParams['error']) {
      this.errorMessage.set(qParams['error']);
    }
    if (qParams['notice']) {
      this.noticeMessage.set(qParams['notice']);
    }

    // 2. Tải email đã ghi nhớ
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const savedFlag = localStorage.getItem(this.REMEMBER_FLAG_KEY);
        const savedEmail = localStorage.getItem(this.REMEMBER_EMAIL_KEY);
        if (savedFlag !== null) {
          this.rememberMe = savedFlag === 'true';
        }
        if (this.rememberMe && savedEmail) {
          this.email = savedEmail;
        }
      }
    } catch (e) {
      console.error(e);
    }
  }

  fillDemo(email: string, pass: string): void {
    this.email = email;
    this.password = pass;
    this.errorMessage.set('');
    this.noticeMessage.set('');
  }

  onLogin(): void {
    if (!this.email || !this.password) {
      this.errorMessage.set('Vui lòng nhập email và mật khẩu');
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set('');
    this.noticeMessage.set('');

    this.auth.login(this.email, this.password, this.rememberMe).subscribe({
      next: (res) => {
        try {
          if (typeof window !== 'undefined' && window.localStorage) {
            if (this.rememberMe) {
              localStorage.setItem(this.REMEMBER_EMAIL_KEY, this.email);
              localStorage.setItem(this.REMEMBER_FLAG_KEY, 'true');
            } else {
              localStorage.removeItem(this.REMEMBER_EMAIL_KEY);
              localStorage.setItem(this.REMEMBER_FLAG_KEY, 'false');
            }
          }
        } catch (e) {
          console.error(e);
        }

        this.isLoading.set(false);

        // Chuyển hướng theo vai trò và returnUrl
        const returnUrl = this.route.snapshot.queryParams['returnUrl'];
        const isUserAdmin = res.user?.isAdmin || res.user?.role === 'admin';

        if (isUserAdmin) {
          // Là Admin: ưu tiên returnUrl nếu có, hoặc về /admin
          if (returnUrl) {
            this.router.navigateByUrl(returnUrl);
          } else {
            this.router.navigate(['/admin']);
          }
        } else {
          // Là Khách hàng thường: nếu returnUrl là trang admin thì về trang chủ, ngược lại về returnUrl
          if (returnUrl && !returnUrl.startsWith('/admin')) {
            this.router.navigateByUrl(returnUrl);
          } else {
            this.router.navigate(['/']);
          }
        }
      },
      error: (err) => {
        this.isLoading.set(false);
        this.errorMessage.set(err.error?.error || 'Đăng nhập thất bại. Kiểm tra lại thông tin.');
      }
    });
  }
}
