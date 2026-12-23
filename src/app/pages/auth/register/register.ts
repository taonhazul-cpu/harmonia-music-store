import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <div class="min-h-[80vh] flex items-center justify-center py-16 px-4 sm:px-6 lg:px-8">
      <div class="max-w-md w-full bg-slate-900 border border-slate-800 rounded-3xl p-8 sm:p-10 shadow-2xl space-y-6">

        <!-- Header -->
        <div class="text-center space-y-2">
          <div class="w-14 h-14 rounded-2xl bg-gradient-to-tr from-amber-600 to-amber-400 flex items-center justify-center text-slate-950 font-black text-2xl mx-auto shadow-lg shadow-amber-500/20">
            <i class="fa-solid fa-user-plus"></i>
          </div>
          <h1 class="text-2xl font-black text-white font-display">Tạo Tài Khoản Mới</h1>
          <p class="text-xs text-slate-400">
            Gia nhập cộng đồng người yêu âm nhạc cùng Harmonia Music Store
          </p>
        </div>

        @if (errorMessage()) {
          <div class="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center gap-2">
            <i class="fa-solid fa-circle-exclamation flex-shrink-0 text-sm"></i>
            <span>{{ errorMessage() }}</span>
          </div>
        }

        <!-- FORM ĐĂNG KÝ (Chuẩn UserManageApp) -->
        <form (ngSubmit)="onRegister()" class="space-y-4">
          <div>
            <label class="text-xs text-slate-300 font-semibold block mb-1.5">Họ và tên / Tên tài khoản *</label>
            <div class="relative">
              <input
                type="text"
                [(ngModel)]="fullName"
                name="fullName"
                required
                placeholder="Nguyễn Văn A"
                class="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 pl-10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors"
              />
              <i class="fa-regular fa-user absolute left-3.5 top-3 text-slate-400 text-xs"></i>
            </div>
          </div>

          <div>
            <label class="text-xs text-slate-300 font-semibold block mb-1.5">Địa chỉ Email *</label>
            <div class="relative">
              <input
                type="email"
                [(ngModel)]="email"
                name="email"
                required
                placeholder="name@example.com"
                class="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 pl-10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors"
              />
              <i class="fa-regular fa-envelope absolute left-3.5 top-3 text-slate-400 text-xs"></i>
            </div>
            <p class="text-[11px] text-slate-500 mt-1">Hệ thống sẽ gửi email liên kết kích hoạt bảo mật tới hộp thư này</p>
          </div>

          <div>
            <label class="text-xs text-slate-300 font-semibold block mb-1.5">Số điện thoại (tùy chọn)</label>
            <div class="relative">
              <input
                type="tel"
                [(ngModel)]="phone"
                name="phone"
                placeholder="0901 234 567"
                class="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 pl-10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors"
              />
              <i class="fa-solid fa-phone absolute left-3.5 top-3 text-slate-400 text-xs"></i>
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
                placeholder="Ít nhất 6 ký tự"
                class="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 pl-10 pr-10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors"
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

          <div>
            <label class="text-xs text-slate-300 font-semibold block mb-1.5">Xác nhận mật khẩu *</label>
            <div class="relative">
              <input
                [type]="showConfirmPassword() ? 'text' : 'password'"
                [(ngModel)]="confirmPassword"
                name="confirmPassword"
                required
                placeholder="Nhập lại mật khẩu"
                class="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 pl-10 pr-10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors"
              />
              <i class="fa-solid fa-shield-halved absolute left-3.5 top-3 text-slate-400 text-xs"></i>
              <button
                type="button"
                (click)="showConfirmPassword.set(!showConfirmPassword())"
                class="absolute right-3.5 top-2.5 text-slate-400 hover:text-white"
              >
                <i class="fa-regular" [ngClass]="showConfirmPassword() ? 'fa-eye-slash' : 'fa-eye'"></i>
              </button>
            </div>
          </div>

          <div class="pt-2">
            <button
              type="submit"
              [disabled]="isLoading()"
              class="w-full py-3.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black text-sm shadow-lg shadow-amber-500/20 transition-all disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
            >
              @if (isLoading()) {
                <i class="fa-solid fa-spinner fa-spin"></i> Đang khởi tạo tài khoản...
              } @else {
                <i class="fa-solid fa-paper-plane"></i> Đăng Ký Tài Khoản
              }
            </button>
          </div>
        </form>

        <div class="pt-4 border-t border-slate-800 text-center text-xs text-slate-400">
          Đã có tài khoản Harmonia?
          <a routerLink="/dang-nhap" class="text-amber-400 font-bold hover:underline ml-1">Đăng nhập</a>
        </div>

      </div>
    </div>
  `
})
export class RegisterComponent {
  private auth = inject(AuthService);
  private router = inject(Router);

  fullName = '';
  email = '';
  phone = '';
  password = '';
  confirmPassword = '';

  isLoading = signal(false);
  errorMessage = signal('');
  showPassword = signal(false);
  showConfirmPassword = signal(false);

  onRegister(): void {
    this.errorMessage.set('');

    if (!this.fullName.trim()) {
      this.errorMessage.set('Vui lòng nhập họ và tên của bạn.');
      return;
    }

    if (!this.email.trim()) {
      this.errorMessage.set('Vui lòng nhập địa chỉ email.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(this.email.trim())) {
      this.errorMessage.set('Địa chỉ email không đúng định dạng hợp lệ.');
      return;
    }

    if (!this.password) {
      this.errorMessage.set('Vui lòng nhập mật khẩu.');
      return;
    }

    if (this.password.length < 6) {
      this.errorMessage.set('Mật khẩu phải có độ dài tối thiểu 6 ký tự.');
      return;
    }

    if (this.password !== this.confirmPassword) {
      this.errorMessage.set('Mật khẩu xác nhận không trùng khớp.');
      return;
    }

    this.isLoading.set(true);

    this.auth.register({
      fullName: this.fullName.trim(),
      email: this.email.trim().toLowerCase(),
      phone: this.phone.trim(),
      password: this.password,
      confirmPassword: this.confirmPassword
    }).subscribe({
      next: (res) => {
        this.isLoading.set(false);
        if (res.success && res.data) {
          // Chuyển hướng ngay lập tức tới trang kiểm tra email giống UserManageApp
          this.router.navigate(['/kiem-tra-email'], {
            queryParams: {
              email: res.data.email,
              token: res.data.verificationToken || '',
              previewUrl: res.data.previewUrl || ''
            }
          });
        } else {
          this.errorMessage.set(res.error || res.message || 'Không thể tạo tài khoản');
        }
      },
      error: (err) => {
        this.isLoading.set(false);
        const msg = err.error?.error || err.error?.message || 'Có lỗi xảy ra khi tạo tài khoản. Vui lòng thử lại.';
        this.errorMessage.set(msg);
      }
    });
  }
}
