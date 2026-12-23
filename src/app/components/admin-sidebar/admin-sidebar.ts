import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';
import { ChatService } from '../../services/chat.service';
import { MusicService } from '../../services/music.service';

@Component({
  selector: 'app-admin-sidebar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  template: `
    <aside class="w-full lg:w-72 bg-slate-900 border border-slate-800 rounded-2xl lg:rounded-3xl p-3 sm:p-5 shadow-2xl flex-shrink-0 lg:sticky lg:top-24 transition-all">
      
      <!-- Mobile Bar Header (chỉ hiện trên Mobile & Tablet < lg) -->
      <div class="flex items-center justify-between lg:hidden">
        <div class="flex items-center gap-2.5 min-w-0">
          <div class="w-9 h-9 rounded-lg overflow-hidden bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-sm text-amber-400 shrink-0">
            @if (auth.currentUser()?.avatar) {
              <img [src]="auth.getAvatarUrl(auth.currentUser()?.avatar)" alt="Avatar" class="w-full h-full object-cover" />
            } @else {
              {{ (auth.currentUser()?.fullName || 'A').charAt(0).toUpperCase() }}
            }
          </div>
          <div class="truncate">
            <p class="text-sm font-bold text-white truncate">{{ auth.currentUser()?.fullName || 'Quản Trị Viên' }}</p>
            <span class="text-xs text-amber-400 font-semibold uppercase">Super Admin</span>
          </div>
        </div>

        <button
          type="button"
          (click)="toggleMobileMenu()"
          class="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-200 text-sm font-bold flex items-center gap-2 border border-slate-700 transition"
        >
          <i class="fa-solid fa-bars-staggered text-amber-400"></i>
          <span>{{ isMobileOpen() ? 'Đóng Menu' : 'Menu Quản Trị' }}</span>
          @if (chatService.unreadAdminCount() > 0) {
            <span class="w-2 h-2 rounded-full bg-rose-500 animate-pulse"></span>
          }
          <i class="fa-solid text-xs text-slate-400 transition-transform duration-200" [class.fa-chevron-up]="isMobileOpen()" [class.fa-chevron-down]="!isMobileOpen()"></i>
        </button>
      </div>

      <!-- Menu Container: Luôn hiện trên Desktop (lg:block), Ẩn/Hiện trên Mobile (< lg) -->
      <div [class.hidden]="!isMobileOpen()" class="lg:!block mt-3 lg:mt-0 space-y-4 lg:space-y-6 pt-3 lg:pt-0 border-t border-slate-800 lg:border-t-0">
        
        <!-- Admin Profile Box (Chỉ hiện trên Desktop) -->
        <div class="hidden lg:flex p-3.5 rounded-2xl bg-slate-950 border border-slate-800 items-center gap-3">
          <div class="w-11 h-11 rounded-xl overflow-hidden bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-base text-amber-400 flex-shrink-0">
            @if (auth.currentUser()?.avatar) {
              <img [src]="auth.getAvatarUrl(auth.currentUser()?.avatar)" alt="Avatar" class="w-full h-full object-cover" />
            } @else {
              {{ (auth.currentUser()?.fullName || 'A').charAt(0).toUpperCase() }}
            }
          </div>
          <div class="overflow-hidden min-w-0">
            <p class="text-sm font-bold text-white truncate">{{ auth.currentUser()?.fullName || 'Quản Trị Viên' }}</p>
            <div class="flex items-center gap-1.5 mt-0.5">
              <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <span class="text-xs text-amber-400 font-semibold uppercase tracking-wider">Super Admin</span>
            </div>
          </div>
        </div>

        <!-- Navigation Links: Grid 2 cột trên Mobile, Danh sách dọc trên Desktop -->
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-1.5 text-sm font-semibold">
          <span class="col-span-full text-xs uppercase font-bold text-slate-500 tracking-wider px-3 pb-1 block">
            Menu Quản Trị
          </span>

          <!-- 1. Dashboard -->
          <a
            routerLink="/admin"
            routerLinkActive="bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20 font-bold"
            [routerLinkActiveOptions]="{exact: true}"
            (click)="closeMobileMenu()"
            class="flex items-center gap-2.5 sm:gap-3 px-3 py-2.5 lg:py-3 rounded-xl lg:rounded-2xl text-slate-300 hover:text-white hover:bg-slate-800 transition-all group whitespace-nowrap text-sm"
          >
            <i class="fa-solid fa-gauge-high text-base w-5 text-center group-hover:scale-110 transition-transform"></i>
            <span class="truncate whitespace-nowrap">Tổng Quan (Dashboard)</span>
          </a>

          <!-- 2. Quản Lý Đơn Hàng -->
          <a
            routerLink="/admin/orders"
            routerLinkActive="bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20 font-bold"
            (click)="closeMobileMenu()"
            class="flex items-center justify-between px-3 py-2.5 lg:py-3 rounded-xl lg:rounded-2xl text-slate-300 hover:text-white hover:bg-slate-800 transition-all group whitespace-nowrap text-sm"
          >
            <div class="flex items-center gap-2.5 sm:gap-3 truncate">
              <i class="fa-solid fa-receipt text-base w-5 text-center group-hover:scale-110 transition-transform text-blue-400 group-hover:text-inherit"></i>
              <span class="truncate whitespace-nowrap">Quản Lý Đơn Hàng</span>
            </div>
          </a>

          <!-- 3. Quản Lý Box Chat -->
          <a
            routerLink="/admin/chat"
            routerLinkActive="bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20 font-bold"
            (click)="closeMobileMenu()"
            class="flex items-center justify-between px-3 py-2.5 lg:py-3 rounded-xl lg:rounded-2xl text-slate-300 hover:text-white hover:bg-slate-800 transition-all group whitespace-nowrap"
          >
            <div class="flex items-center gap-2.5 sm:gap-3 truncate">
              <i class="fa-solid fa-comments text-base w-5 text-center group-hover:scale-110 transition-transform text-amber-400 group-hover:text-inherit"></i>
              <span class="truncate whitespace-nowrap">Quản Lý Box Chat</span>
            </div>
            @if (chatService.unreadAdminCount() > 0) {
              <span class="px-2 py-0.5 rounded-full text-xs bg-rose-500 text-white font-black animate-pulse flex-shrink-0">
                {{ chatService.unreadAdminCount() }}
              </span>
            }
          </a>

          <!-- 4. Quản Lý Sản Phẩm -->
          <a
            routerLink="/admin/san-pham"
            routerLinkActive="bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20 font-bold"
            [routerLinkActiveOptions]="{exact: true}"
            (click)="closeMobileMenu()"
            class="flex items-center justify-between px-3 py-2.5 lg:py-3 rounded-xl lg:rounded-2xl text-slate-300 hover:text-white hover:bg-slate-800 transition-all group whitespace-nowrap text-sm"
          >
            <div class="flex items-center gap-2.5 sm:gap-3 truncate">
              <i class="fa-solid fa-guitar text-base w-5 text-center group-hover:scale-110 transition-transform text-emerald-400 group-hover:text-inherit"></i>
              <span class="truncate whitespace-nowrap">Quản Lý Sản Phẩm</span>
            </div>
          </a>

          <!-- 5. Thêm Sản Phẩm Mới -->
          <a
            routerLink="/admin/san-pham/them"
            routerLinkActive="bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20 font-bold"
            (click)="closeMobileMenu()"
            class="flex items-center gap-2.5 sm:gap-3 px-3 py-2.5 lg:py-3 rounded-xl lg:rounded-2xl text-slate-300 hover:text-white hover:bg-slate-800 transition-all group whitespace-nowrap text-sm"
          >
            <i class="fa-solid fa-plus-circle text-base w-5 text-center group-hover:scale-110 transition-transform text-emerald-300 group-hover:text-inherit"></i>
            <span class="truncate whitespace-nowrap">Thêm Sản Phẩm Mới</span>
          </a>

          <!-- 6. Quản Lý Danh Mục -->
          <a
            routerLink="/admin/danh-muc"
            routerLinkActive="bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20 font-bold"
            (click)="closeMobileMenu()"
            class="flex items-center gap-2.5 sm:gap-3 px-3 py-2.5 lg:py-3 rounded-xl lg:rounded-2xl text-slate-300 hover:text-white hover:bg-slate-800 transition-all group whitespace-nowrap text-sm"
          >
            <i class="fa-solid fa-folder-tree text-base w-5 text-center group-hover:scale-110 transition-transform text-pink-400 group-hover:text-inherit"></i>
            <span class="truncate whitespace-nowrap">Quản Lý Danh Mục</span>
          </a>



          <!-- 9. Người Dùng & Phân Quyền -->
          <a
            routerLink="/admin/users"
            routerLinkActive="bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20 font-bold"
            (click)="closeMobileMenu()"
            class="flex items-center gap-2.5 sm:gap-3 px-3 py-2.5 lg:py-3 rounded-xl lg:rounded-2xl text-slate-300 hover:text-white hover:bg-slate-800 transition-all group whitespace-nowrap text-sm"
          >
            <i class="fa-solid fa-users-gear text-base w-5 text-center group-hover:scale-110 transition-transform text-purple-400 group-hover:text-inherit"></i>
            <span class="truncate whitespace-nowrap">Người Dùng & Phân Quyền</span>
          </a>

          <!-- 8. Quản Lý Nhạc Nền -->
          <a
            routerLink="/admin/music"
            routerLinkActive="bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20 font-bold"
            (click)="closeMobileMenu()"
            class="flex items-center justify-between px-3 py-2.5 lg:py-3 rounded-xl lg:rounded-2xl text-slate-300 hover:text-white hover:bg-slate-800 transition-all group whitespace-nowrap text-sm"
          >
            <div class="flex items-center gap-2.5 sm:gap-3 truncate">
              <i class="fa-solid fa-music text-base w-5 text-center group-hover:scale-110 transition-transform text-amber-400 group-hover:text-inherit"></i>
              <span class="truncate whitespace-nowrap">Quản Lý Nhạc Nền</span>
            </div>
            @if (music.currentMusic()?.isEnabled) {
              <span class="w-2.5 h-2.5 rounded-full bg-amber-400 animate-pulse flex-shrink-0"></span>
            }
          </a>
        </div>

        <!-- Quick Actions / Footer Links -->
        <div class="pt-3 lg:pt-4 border-t border-slate-800 space-y-1.5 text-sm">
          <a
            routerLink="/"
            (click)="closeMobileMenu()"
            class="flex items-center gap-2.5 px-3 py-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors text-sm"
          >
            <i class="fa-solid fa-store w-4 text-center text-amber-500"></i>
            <span>Xem Cửa Hàng Ngoài Web</span>
          </a>
        </div>

      </div>

    </aside>
  `
})
export class AdminSidebarComponent {
  auth = inject(AuthService);
  chatService = inject(ChatService);
  music = inject(MusicService);

  isMobileOpen = signal<boolean>(false);

  toggleMobileMenu(): void {
    this.isMobileOpen.update((v: boolean) => !v);
  }

  closeMobileMenu(): void {
    this.isMobileOpen.set(false);
  }
}
