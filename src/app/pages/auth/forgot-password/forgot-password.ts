import { Component, inject, signal, OnDestroy } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <div class="min-h-[80vh] flex items-center justify-center py-16 px-4 sm:px-6 lg:px-8">
      <div class="max-w-md w-full bg-slate-900 border border-slate-800 rounded-3xl p-8 sm:p-10 shadow-2xl space-y-6">

        <!-- Header -->
        <div class="text-center space-y-2">
          <div class="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-400 flex items-center justify-center text-2xl mx-auto border border-amber-500/20 shadow-lg shadow-amber-500/10">
            <i class="fa-solid fa-key"></i>
          </div>
          <h1 class="text-2xl font-black text-white font-display">Quên Mật Khẩu</h1>
          <p class="text-xs text-slate-400">
            @if (step() === 1) {
              Nhập email tài khoản của bạn để nhận mã xác thực đặt lại mật khẩu
            } @else {
              Xác thực mã OTP và thiết lập mật khẩu mới
            }
          </p>
        </div>

        <!-- Stepper Indicator -->
        <div class="flex items-center justify-center gap-2 pt-1 pb-2">
          <div class="flex items-center gap-2">
            <span
              class="w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center transition-colors"
              [ngClass]="step() >= 1 ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20' : 'bg-slate-800 text-slate-400'"
            >
              1
            </span>
            <span class="text-xs font-medium" [ngClass]="step() === 1 ? 'text-amber-400' : 'text-slate-400'">Gửi mã email</span>
          </div>
          <div class="w-8 h-0.5 bg-slate-800" [ngClass]="{'bg-amber-500': step() === 2}"></div>
          <div class="flex items-center gap-2">
            <span
              class="w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center transition-colors"
              [ngClass]="step() === 2 ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20' : 'bg-slate-800 text-slate-400'"
            >
              2
            </span>
            <span class="text-xs font-medium" [ngClass]="step() === 2 ? 'text-amber-400' : 'text-slate-400'">Đặt lại mật khẩu</span>
          </div>
        </div>

        <!-- Simulated Mailbox Box / Banner -->
        @if (simulatedEmail()) {
          <div class="p-4 rounded-2xl bg-gradient-to-r from-amber-500/10 via-amber-600/10 to-amber-400/10 border border-amber-500/30 text-xs space-y-2.5 animate-fadeIn">
            <div class="flex items-center justify-between">
              <span class="font-bold text-amber-400 flex items-center gap-1.5">
                <i class="fa-solid fa-envelope-open-text"></i> Hộp Thư Giả Lập (Simulated Email):
              </span>
              <span class="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-mono">Mới nhận</span>
            </div>
            <p class="text-slate-300 leading-relaxed text-[11px]">
              {{ simulatedEmail()?.preview }}
            </p>
            <div class="flex items-center justify-between pt-1 border-t border-amber-500/20">
              <div class="font-mono text-xs text-white">
                Mã OTP: <strong class="text-amber-400 text-sm tracking-wider font-bold">{{ simulatedEmail()?.code }}</strong>
              </div>
              <button
                type="button"
                (click)="applyOtp(simulatedEmail()!.code)"
                class="px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-[11px] font-bold transition-colors flex items-center gap-1"
              >
                <i class="fa-solid fa-wand-magic-sparkles"></i> Tự điền mã này
              </button>
            </div>
          </div>
        }

        @if (errorMessage()) {
          <div class="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs">
            {{ errorMessage() }}
          </div>
        }

        @if (successMessage()) {
          <div class="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs text-center font-medium">
            <i class="fa-solid fa-circle-check mr-1.5"></i> {{ successMessage() }}
          </div>
        }

        <!-- STEP 1: NHẬP EMAIL ĐỂ GỬI MÃ -->
        @if (step() === 1) {
          <form (ngSubmit)="onRequestCode()" class="space-y-4">
            <div>
              <label class="text-xs text-slate-300 font-semibold block mb-1.5">Địa chỉ Email đã đăng ký *</label>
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
              <p class="text-[11px] text-slate-500 mt-1">Hệ thống sẽ gửi mã xác thực khôi phục 6 số qua email giả lập</p>
            </div>

            <button
              type="submit"
              [disabled]="isLoading() || !email"
              class="w-full py-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm shadow-lg shadow-amber-500/20 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
            >
              @if (isLoading()) {
                <i class="fa-solid fa-spinner fa-spin"></i> Đang gửi mã xác nhận...
              } @else {
                <i class="fa-solid fa-paper-plane"></i> Gửi Mã Xác Nhận
              }
            </button>
          </form>
        }

        <!-- STEP 2: NHẬP MÃ OTP VÀ THIẾT LẬP MẬT KHẨU MỚI -->
        @if (step() === 2) {
          <form (ngSubmit)="onResetPassword()" class="space-y-4">
            <div class="p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-xs space-y-1">
              <span class="text-slate-400">Khôi phục cho tài khoản:</span>
              <div class="flex items-center justify-between">
                <span class="text-amber-400 font-semibold font-mono">{{ email }}</span>
                <button
                  type="button"
                  (click)="step.set(1)"
                  class="text-[11px] text-slate-400 hover:text-white underline"
                >
                  Đổi email khác
                </button>
              </div>
            </div>

            <div>
              <label class="text-xs text-slate-300 font-semibold block mb-1.5">Mã xác nhận 6 số *</label>
              <input
                type="text"
                maxlength="6"
                [(ngModel)]="code"
                name="code"
                required
                placeholder="Nhập 6 số (VD: 654321)"
                class="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-center text-lg tracking-[0.3em] font-mono font-bold text-amber-400 placeholder-slate-500 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label class="text-xs text-slate-300 font-semibold block mb-1.5">Mật khẩu mới *</label>
              <div class="relative">
                <input
                  [type]="showPassword() ? 'text' : 'password'"
                  [(ngModel)]="newPassword"
                  name="newPassword"
                  required
                  placeholder="Ít nhất 6 ký tự"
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

            <div>
              <label class="text-xs text-slate-300 font-semibold block mb-1.5">Xác nhận mật khẩu mới *</label>
              <div class="relative">
                <input
                  [type]="showPassword() ? 'text' : 'password'"
                  [(ngModel)]="confirmPassword"
                  name="confirmPassword"
                  required
                  placeholder="Nhập lại mật khẩu mới"
                  class="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 pl-10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                />
                <i class="fa-solid fa-shield-check absolute left-3.5 top-3 text-slate-400 text-xs"></i>
              </div>
            </div>

            <button
              type="submit"
              [disabled]="isLoading() || !code || !newPassword"
              class="w-full py-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm shadow-lg shadow-amber-500/20 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
            >
              @if (isLoading()) {
                <i class="fa-solid fa-spinner fa-spin"></i> Đang Cập Nhật...
              } @else {
                <i class="fa-solid fa-key"></i> Đặt Lại Mật Khẩu Mới
              }
            </button>

            <!-- Gửi lại mã -->
            <div class="text-center pt-2">
              @if (countdown() > 0) {
                <span class="text-xs text-slate-500">
                  Gửi lại mã xác nhận sau <strong class="text-slate-300 font-mono">{{ countdown() }}s</strong>
                </span>
              } @else {
                <button
                  type="button"
                  (click)="onRequestCode(true)"
                  [disabled]="isLoading()"
                  class="text-xs text-amber-400 hover:text-amber-300 font-semibold hover:underline inline-flex items-center gap-1"
                >
                  <i class="fa-solid fa-rotate-right"></i> Gửi lại mã xác nhận
                </button>
              }
            </div>
          </form>
        }

        <div class="pt-4 border-t border-slate-800 text-center text-xs text-slate-400">
          <a routerLink="/dang-nhap" class="text-amber-400 hover:underline inline-flex items-center gap-1">
            <i class="fa-solid fa-arrow-left"></i> Quay lại trang Đăng Nhập
          </a>
        </div>

      </div>
    </div>
  `
})
export class ForgotPasswordComponent implements OnDestroy {
  auth = inject(AuthService);
  router = inject(Router);

  email = '';
  code = '';
  newPassword = '';
  confirmPassword = '';

  step = signal<1 | 2>(1);
  isLoading = signal(false);
  errorMessage = signal('');
  successMessage = signal('');
  showPassword = signal(false);
  countdown = signal(0);
  simulatedEmail = signal<{ code: string; preview: string } | null>(null);

  private timer: any = null;

  ngOnDestroy(): void {
    if (this.timer) {
      clearInterval(this.timer);
    }
  }

  applyOtp(otp: string): void {
    this.code = otp;
  }

  startCountdown(seconds = 60): void {
    this.countdown.set(seconds);
    if (this.timer) clearInterval(this.timer);
    this.timer = setInterval(() => {
      const current = this.countdown();
      if (current <= 1) {
        clearInterval(this.timer);
        this.countdown.set(0);
      } else {
        this.countdown.set(current - 1);
      }
    }, 1000);
  }

  onRequestCode(isResend = false): void {
    if (!this.email.trim() || !this.email.includes('@')) {
      this.errorMessage.set('Vui lòng nhập địa chỉ email hợp lệ.');
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set('');
    if (!isResend) this.successMessage.set('');

    this.auth.sendForgotPasswordCode(this.email.trim()).subscribe({
      next: (res) => {
        this.isLoading.set(false);
        this.step.set(2);
        this.startCountdown(60);
        if (res.code) {
          this.simulatedEmail.set({
            code: res.code,
            preview: res.preview || `Mã xác nhận đặt lại mật khẩu là: ${res.code}`
          });
        }
        this.successMessage.set(isResend ? 'Đã gửi lại mã xác nhận qua email!' : 'Mã xác nhận đã được gửi thành công!');
      },
      error: (err) => {
        this.isLoading.set(false);
        this.errorMessage.set(err.error?.error || 'Không tìm thấy tài khoản với email này.');
      }
    });
  }

  onResetPassword(): void {
    if (!this.code || this.code.trim().length < 4) {
      this.errorMessage.set('Vui lòng nhập mã xác nhận 6 chữ số.');
      return;
    }
    if (!this.newPassword || this.newPassword.length < 6) {
      this.errorMessage.set('Mật khẩu mới phải có ít nhất 6 ký tự.');
      return;
    }
    if (this.newPassword !== this.confirmPassword) {
      this.errorMessage.set('Xác nhận mật khẩu không trùng khớp.');
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set('');
    this.successMessage.set('');

    this.auth.resetPassword({
      email: this.email.trim(),
      code: this.code.trim(),
      newPassword: this.newPassword
    }).subscribe({
      next: (res) => {
        this.isLoading.set(false);
        this.successMessage.set(res.message || 'Đặt lại mật khẩu thành công! Đang chuyển đến trang đăng nhập...');
        setTimeout(() => {
          this.router.navigate(['/dang-nhap']);
        }, 1500);
      },
      error: (err) => {
        this.isLoading.set(false);
        this.errorMessage.set(err.error?.error || 'Mã xác nhận không đúng hoặc đã hết hạn.');
      }
    });
  }
}
