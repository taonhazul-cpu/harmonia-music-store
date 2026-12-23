import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';

@Component({
  selector: 'app-check-email',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="min-h-[80vh] flex items-center justify-center py-16 px-4 sm:px-6 lg:px-8">
      <div class="max-w-xl w-full bg-slate-900 border border-slate-800 rounded-3xl p-8 sm:p-10 shadow-2xl text-center space-y-6">

        <!-- Circular Envelope Check Icon -->
        <div class="w-20 h-20 rounded-full bg-blue-500/15 border border-blue-500/30 text-blue-400 flex items-center justify-center mx-auto text-3xl shadow-lg shadow-blue-500/10">
          <i class="fa-solid fa-envelope-circle-check"></i>
        </div>

        <!-- Title -->
        <div class="space-y-2">
          <h2 class="text-2xl font-black text-white font-display">Kiểm Tra Hộp Thư Email</h2>
          <p class="text-sm text-slate-400">
            Hệ thống đã gửi liên kết kích hoạt bảo mật tới hộp thư:
          </p>
          <div class="pt-1">
            <span class="inline-block px-4 py-2 rounded-xl bg-slate-800 border border-slate-700 text-blue-400 font-mono text-xs sm:text-sm font-bold shadow-inner">
              {{ email || 'email@example.com' }}
            </span>
          </div>
        </div>

        <!-- Action Button (Preview URL / Gmail) -->
        <div class="my-6 py-2 space-y-3">
          @if (previewUrl) {
            <a
              [href]="previewUrl"
              target="_blank"
              class="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-sm shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 transition-all cursor-pointer"
            >
              <i class="fa-solid fa-envelope-open text-base"></i>
              <span>Xem Email Xác Thực Gửi Đến {{ email }}</span>
            </a>
            <p class="text-xs text-slate-400">
              Vui lòng mở thư và nhấn vào liên kết xác nhận bên trong để kích hoạt tài khoản.
            </p>
          } @else {
            <a
              href="https://mail.google.com"
              target="_blank"
              class="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-sm shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 transition-all cursor-pointer"
            >
              <i class="fa-brands fa-google text-base"></i>
              <span>Mở Hộp Thư Gmail Của Bạn</span>
            </a>
            <p class="text-xs text-slate-400">
              Vui lòng mở hộp thư và nhấn vào liên kết xác nhận bên trong email để kích hoạt tài khoản.
            </p>
          }
        </div>

        <!-- Footer Links -->
        <div class="flex items-center justify-between pt-4 border-t border-slate-800 text-xs">
          <a
            routerLink="/dang-ky"
            class="text-slate-400 hover:text-white transition-colors flex items-center gap-1.5"
          >
            <i class="fa-solid fa-arrow-left"></i> Đăng ký lại
          </a>
          <a
            routerLink="/dang-nhap"
            class="px-3.5 py-1.5 rounded-xl border border-slate-700 hover:border-slate-600 text-slate-300 hover:text-white transition-colors"
          >
            Về trang Đăng Nhập
          </a>
        </div>

      </div>
    </div>
  `
})
export class CheckEmailComponent implements OnInit {
  private route = inject(ActivatedRoute);

  email = '';
  token = '';
  previewUrl = '';

  ngOnInit(): void {
    this.route.queryParams.subscribe((params) => {
      this.email = params['email'] || '';
      this.token = params['token'] || '';
      this.previewUrl = params['previewUrl'] || '';
    });
  }
}
