import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterLink],
  template: `
    <footer class="bg-slate-950 border-t border-slate-800 text-slate-400 pt-16 pb-12 mt-auto">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-slate-800/80">

          <!-- Brand & Bio -->
          <div class="lg:col-span-2 space-y-4">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-600 to-amber-400 flex items-center justify-center text-slate-950 font-black text-xl shadow-lg shadow-amber-500/20">
                <i class="fa-solid fa-music"></i>
              </div>
              <span class="font-black text-2xl tracking-wider text-white font-display">
                HARMONIA<span class="text-amber-500">.</span>
              </span>
            </div>
            <p class="text-sm text-slate-400 leading-relaxed pr-6">
              Harmonia Music Store là điểm đến tin cậy của cộng đồng yêu âm nhạc tại Việt Nam. Chúng tôi phân phối nhạc cụ chính hãng từ các thương hiệu huyền thoại thế giới như Fender, Gibson, Yamaha, Roland, Steinway & Sons.
            </p>
            <div class="flex items-center gap-3 pt-2">
              <a href="https://facebook.com" target="_blank" class="w-9 h-9 rounded-lg bg-slate-900 border border-slate-800 hover:border-amber-500/50 hover:text-amber-400 flex items-center justify-center text-sm transition-all"><i class="fa-brands fa-facebook-f"></i></a>
              <a href="https://youtube.com" target="_blank" class="w-9 h-9 rounded-lg bg-slate-900 border border-slate-800 hover:border-amber-500/50 hover:text-amber-400 flex items-center justify-center text-sm transition-all"><i class="fa-brands fa-youtube"></i></a>
              <a href="https://tiktok.com" target="_blank" class="w-9 h-9 rounded-lg bg-slate-900 border border-slate-800 hover:border-amber-500/50 hover:text-amber-400 flex items-center justify-center text-sm transition-all"><i class="fa-brands fa-tiktok"></i></a>
              <a href="https://instagram.com" target="_blank" class="w-9 h-9 rounded-lg bg-slate-900 border border-slate-800 hover:border-amber-500/50 hover:text-amber-400 flex items-center justify-center text-sm transition-all"><i class="fa-brands fa-instagram"></i></a>
            </div>
          </div>

          <!-- Quick Navigation -->
          <div>
            <h4 class="text-sm font-bold text-white uppercase tracking-wider mb-4">Khám Phá Nhạc Cụ</h4>
            <ul class="space-y-2.5 text-sm">
              <li><a routerLink="/san-pham" [queryParams]="{category: 'guitar'}" class="hover:text-amber-400 transition-colors">Đàn Guitar Điện & Acoustic</a></li>
              <li><a routerLink="/san-pham" [queryParams]="{category: 'piano'}" class="hover:text-amber-400 transition-colors">Đàn Piano & Phím Điện Tử</a></li>
              <li><a routerLink="/san-pham" [queryParams]="{category: 'trong'}" class="hover:text-amber-400 transition-colors">Bộ Trống Jazz & Trống Điện</a></li>
              <li><a routerLink="/san-pham" [queryParams]="{category: 'ken-flute'}" class="hover:text-amber-400 transition-colors">Kèn Saxophone, Flute, Oboe</a></li>
              <li><a routerLink="/san-pham" [queryParams]="{category: 'violin'}" class="hover:text-amber-400 transition-colors">Đàn Violin & Nhạc Cụ Dây</a></li>
            </ul>
          </div>

          <!-- Customer Service -->
          <div>
            <h4 class="text-sm font-bold text-white uppercase tracking-wider mb-4">Chính Sách & Hỗ Trợ</h4>
            <ul class="space-y-2.5 text-sm">
              <li><a routerLink="/gioi-thieu" class="hover:text-amber-400 transition-colors">Về Chúng Tôi</a></li>
              <li><a routerLink="/lien-he" class="hover:text-amber-400 transition-colors">Chính Sách Bảo Hành 2 Năm</a></li>
              <li><a routerLink="/lien-he" class="hover:text-amber-400 transition-colors">Vận Chuyển Toàn Quốc</a></li>
              <li><a routerLink="/lien-he" class="hover:text-amber-400 transition-colors">Đổi Trả Hàng Trong 15 Ngày</a></li>
              <li><a routerLink="/bai-viet" class="hover:text-amber-400 transition-colors">Cẩm Nang Nhạc Cụ</a></li>
            </ul>
          </div>

          <!-- Store Addresses -->
          <div>
            <h4 class="text-sm font-bold text-white uppercase tracking-wider mb-4">Hệ Thống Showroom</h4>
            <div class="space-y-3 text-sm">
              <div>
                <p class="text-white font-medium">Showroom Quận 1</p>
                <p class="text-xs text-slate-400 mt-0.5">182 Nguyễn Du, P. Bến Thành, Q.1, TP.HCM</p>
              </div>
              <div>
                <p class="text-white font-medium">Showroom Quận 3</p>
                <p class="text-xs text-slate-400 mt-0.5">369 Điện Biên Phủ, P.4, Q.3, TP.HCM</p>
              </div>
              <div class="pt-2">
                <span class="text-amber-400 font-semibold block text-xs">Mở cửa: 08:30 - 21:30 hàng ngày</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Bottom Copyright -->
        <div class="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© 2026 Harmonia Music Store. Được xây dựng với kiến trúc Angular Standalone Frontend & Next.js Backend REST API.</p>
          <div class="flex items-center gap-6">
            <span class="text-slate-400">Next.js 16 Backend API (Port 3000)</span>
            <span class="text-amber-500">Angular 22+ Frontend (Port 4200)</span>
          </div>
        </div>
      </div>
    </footer>
  `
})
export class FooterComponent {}
