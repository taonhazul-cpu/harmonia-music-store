import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-verify-email',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="min-h-[80vh] flex items-center justify-center py-16 px-4 sm:px-6 lg:px-8">
      <div class="max-w-xl w-full bg-slate-900 border border-slate-800 rounded-3xl p-8 sm:p-10 shadow-2xl text-center space-y-6">

        <!-- LOADING STATE -->
        @if (isLoading()) {
          <div class="py-12 space-y-4">
            <div class="w-16 h-16 rounded-full border-4 border-amber-500/20 border-t-amber-500 animate-spin mx-auto"></div>
            <h3 class="text-lg font-bold text-white">Đang Xác Thực Tài Khoản...</h3>
            <p class="text-xs text-slate-400">Vui lòng đợi giây lát trong khi hệ thống kiểm tra mã bảo mật.</p>
          </div>
        }

        <!-- SUCCESS STATE (Chuẩn UserManageApp verify-success.ejs) -->
        @if (!isLoading() && isSuccess()) {
          <!-- Green Circle Check Icon -->
          <div class="w-20 h-20 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mx-auto text-4xl shadow-lg shadow-emerald-500/15">
            <i class="fa-solid fa-circle-check"></i>
          </div>

          <div class="space-y-2">
            <h2 class="text-2xl font-black text-emerald-400 font-display">Kích Hoạt Tài Khoản Thành Công!</h2>
            <p class="text-sm text-slate-300 leading-relaxed">
              Chúc mừng <strong class="text-white">{{ username() || 'bạn' }}</strong>! Địa chỉ email của bạn đã được xác minh thành công. Hệ thống đã tự động xác thực và cấp quyền truy cập.
            </p>
          </div>

          <!-- Mã JWT Token / API Key Box (Chuẩn UserManageApp) -->
          @if (jwtToken()) {
            <div class="bg-slate-950/80 p-4 rounded-2xl text-left border border-slate-800 space-y-2">
              <div class="flex items-center justify-between text-xs">
                <span class="font-bold text-slate-300 flex items-center gap-1.5">
                  <i class="fa-solid fa-key text-amber-400"></i> Mã JWT Token / API Key Của Bạn:
                </span>
                <button
                  type="button"
                  (click)="copyToken()"
                  class="px-2.5 py-1 rounded-lg border border-slate-700 hover:border-slate-500 text-slate-300 hover:text-white text-[11px] font-semibold transition-colors flex items-center gap-1 cursor-pointer"
                >
                  <i class="fa-regular" [ngClass]="isCopied() ? 'fa-circle-check text-emerald-400' : 'fa-copy'"></i>
                  <span>{{ isCopied() ? 'Đã sao chép!' : 'Sao chép' }}</span>
                </button>
              </div>
              <input
                type="text"
                [value]="jwtToken()"
                readonly
                class="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs font-mono text-slate-300 select-all focus:outline-none focus:border-amber-500"
              />
            </div>
          }

          <!-- Action Button: Vào Trang Cá Nhân -->
          <div class="pt-2">
            <a
              routerLink="/tai-khoan"
              class="w-full py-4 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black text-sm shadow-lg shadow-amber-500/25 transition-all text-center flex items-center justify-center gap-2 cursor-pointer"
            >
              <i class="fa-solid fa-circle-arrow-right text-base"></i>
              <span>👉 Vào Trang Cá Nhân</span>
            </a>
          </div>
        }

        <!-- ERROR STATE -->
        @if (!isLoading() && !isSuccess()) {
          <div class="w-20 h-20 rounded-full bg-rose-500/15 border border-rose-500/30 text-rose-400 flex items-center justify-center mx-auto text-4xl shadow-lg shadow-rose-500/15">
            <i class="fa-solid fa-circle-xmark"></i>
          </div>

          <div class="space-y-2">
            <h2 class="text-2xl font-black text-rose-400 font-display">Xác Thực Không Thành Công</h2>
            <p class="text-sm text-slate-300">
              {{ errorMessage() || 'Mã xác thực không hợp lệ hoặc đã hết hiệu lực.' }}
            </p>
          </div>

          <div class="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
            <a
              routerLink="/dang-ky"
              class="w-full sm:w-auto px-6 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs transition-colors"
            >
              Đăng Ký Tài Khoản Mới
            </a>
            <a
              routerLink="/dang-nhap"
              class="w-full sm:w-auto px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition-colors shadow-md shadow-amber-500/20"
            >
              Về Trang Đăng Nhập
            </a>
          </div>
        }

      </div>
    </div>
  `
})
export class VerifyEmailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private auth = inject(AuthService);

  isLoading = signal(true);
  isSuccess = signal(false);
  errorMessage = signal('');
  username = signal('');
  jwtToken = signal('');
  isCopied = signal(false);

  ngOnInit(): void {
    // Lấy token từ queryParams (?token=...) hoặc param (:token)
    this.route.queryParams.subscribe((queryParams) => {
      const qToken = queryParams['token'];
      if (qToken) {
        this.verify(qToken);
      } else {
        this.route.params.subscribe((params) => {
          const pToken = params['token'];
          if (pToken) {
            this.verify(pToken);
          } else {
            this.isLoading.set(false);
            this.isSuccess.set(false);
            this.errorMessage.set('Không tìm thấy mã xác thực token trên đường dẫn liên kết.');
          }
        });
      }
    });
  }

  private verify(token: string): void {
    this.isLoading.set(true);
    this.errorMessage.set('');

    this.auth.verifyEmail(token).subscribe({
      next: (res) => {
        this.isLoading.set(false);
        if (res.success) {
          this.isSuccess.set(true);
          this.username.set(res.user?.fullName || res.user?.email || 'Quý khách');
          this.jwtToken.set(res.token || '');
        } else {
          this.isSuccess.set(false);
          this.errorMessage.set(res.message || 'Mã xác thực không hợp lệ hoặc đã hết hạn.');
        }
      },
      error: (err) => {
        this.isLoading.set(false);
        this.isSuccess.set(false);
        const msg = err.error?.message || err.error?.error || 'Mã xác thực không hợp lệ hoặc tài khoản đã được kích hoạt trước đó.';
        this.errorMessage.set(msg);
      }
    });
  }

  copyToken(): void {
    const token = this.jwtToken();
    if (!token) return;

    if (navigator.clipboard) {
      navigator.clipboard.writeText(token).then(() => {
        this.isCopied.set(true);
        setTimeout(() => this.isCopied.set(false), 2500);
      }).catch(() => {
        this.fallbackCopy(token);
      });
    } else {
      this.fallbackCopy(token);
    }
  }

  private fallbackCopy(token: string): void {
    const el = document.createElement('textarea');
    el.value = token;
    document.body.appendChild(el);
    el.select();
    document.execCommand('copy');
    document.body.removeChild(el);
    this.isCopied.set(true);
    setTimeout(() => this.isCopied.set(false), 2500);
  }
}
