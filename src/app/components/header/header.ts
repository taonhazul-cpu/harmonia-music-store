import { Component, OnInit, OnDestroy, inject, signal, HostListener } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject, of, Subscription } from 'rxjs';
import { debounceTime, distinctUntilChanged, switchMap, tap, catchError } from 'rxjs/operators';
import { CartService } from '../../services/cart.service';
import { AuthService } from '../../services/auth.service';
import { ChatService } from '../../services/chat.service';
import { MusicService } from '../../services/music.service';
import { ProductService } from '../../services/product.service';
import { Product } from '../../models/music.model';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, FormsModule],
  template: `
    <!-- Top Announcement Bar -->
    <div class="bg-slate-950 text-slate-400 text-xs py-1.5 sm:py-2 border-b border-slate-800">
      <div class="max-w-[1920px] mx-auto w-full px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 flex justify-between items-center text-[11px] sm:text-xs">
        <div class="flex items-center gap-3 sm:gap-4 truncate">
          <span class="flex items-center gap-1.5 whitespace-nowrap"><i class="fa-solid fa-phone text-amber-500"></i> Hotline: <strong class="text-slate-200">1900 6868</strong></span>
          <span class="hidden md:flex items-center gap-1.5 whitespace-nowrap"><i class="fa-solid fa-envelope text-amber-500"></i> contact&#64;harmonia.vn</span>
          <span class="hidden lg:flex items-center gap-1.5 whitespace-nowrap"><i class="fa-solid fa-location-dot text-amber-500"></i> Showroom: Q.1 & Q.3, TP.HCM</span>
        </div>
        <div class="flex items-center gap-3 whitespace-nowrap">
          <span class="text-amber-400 font-medium hidden sm:inline whitespace-nowrap"><i class="fa-solid fa-certificate"></i> Cam kết 100% chính hãng</span>
          <span class="text-slate-700 hidden sm:inline">|</span>
          <a routerLink="/lien-he" class="hover:text-amber-400 transition-colors whitespace-nowrap">Hỗ Trợ Kỹ Thuật</a>
        </div>
      </div>
    </div>

    <!-- Main Navigation Header -->
    <header class="sticky top-0 z-50 bg-slate-900/95 backdrop-blur-md border-b border-slate-800 shadow-xl transition-all">
      <div class="max-w-[1920px] mx-auto w-full px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16">
        <div class="flex items-center justify-between md:grid h-16 sm:h-20 w-full gap-2 sm:gap-4" style="grid-template-columns: 1fr auto 1fr; align-items: center;">

          <!-- Left: Brand Logo (Căn trái trong ô Grid 1) -->
          <div class="flex items-center justify-start min-w-0">
            <a routerLink="/" class="flex items-center gap-2 sm:gap-3 group flex-shrink-0">
              <div class="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-tr from-amber-600 to-amber-400 flex items-center justify-center text-slate-950 font-black text-lg sm:text-xl shadow-lg shadow-amber-500/20 group-hover:scale-105 transition-transform flex-shrink-0">
                <i class="fa-solid fa-music"></i>
              </div>
              <div class="flex-shrink-0">
                <div class="font-extrabold text-lg sm:text-xl xl:text-2xl tracking-wider text-white font-display group-hover:text-amber-400 transition-colors whitespace-nowrap leading-none">
                  HARMONIA<span class="text-amber-500">.</span>
                </div>
                <div class="hidden 2xl:block text-[9px] uppercase tracking-wider text-slate-400 mt-0.5 font-semibold whitespace-nowrap">
                  Cửa Hàng Nhạc Cụ Chính Hãng
                </div>
              </div>
            </a>
          </div>

          <!-- Center: Main Navigation Links (Căn chính giữa tuyệt đối, khoảng cách đều nhau) -->
          <nav class="hidden md:flex items-center justify-center gap-2 lg:gap-3 xl:gap-4 font-semibold text-xs lg:text-sm text-slate-300 flex-shrink-0 justify-self-center">
            <a routerLink="/" routerLinkActive="text-amber-400 bg-slate-800 shadow-sm font-bold" [routerLinkActiveOptions]="{exact: true}" class="px-3 xl:px-3.5 py-1.5 lg:py-2 rounded-xl hover:text-white hover:bg-slate-800/60 transition-all whitespace-nowrap">
              Trang Chủ
            </a>
            <a routerLink="/san-pham" routerLinkActive="text-amber-400 bg-slate-800 shadow-sm font-bold" class="px-3 xl:px-3.5 py-1.5 lg:py-2 rounded-xl hover:text-white hover:bg-slate-800/60 transition-all whitespace-nowrap">
              Sản Phẩm
            </a>
            <a routerLink="/bai-viet" routerLinkActive="text-amber-400 bg-slate-800 shadow-sm font-bold" class="px-3 xl:px-3.5 py-1.5 lg:py-2 rounded-xl hover:text-white hover:bg-slate-800/60 transition-all whitespace-nowrap">
              Bài Viết
            </a>
            <a routerLink="/gioi-thieu" routerLinkActive="text-amber-400 bg-slate-800 shadow-sm font-bold" class="px-3 xl:px-3.5 py-1.5 lg:py-2 rounded-xl hover:text-white hover:bg-slate-800/60 transition-all whitespace-nowrap">
              Giới Thiệu
            </a>
            <a routerLink="/lien-he" routerLinkActive="text-amber-400 bg-slate-800 shadow-sm font-bold" class="px-3 xl:px-3.5 py-1.5 lg:py-2 rounded-xl hover:text-white hover:bg-slate-800/60 transition-all whitespace-nowrap">
              Liên Hệ
            </a>
          </nav>

          <!-- Right: Search Bar & Actions (Căn phải trong ô Grid 3) -->
          <div class="flex items-center justify-end min-w-0 gap-1.5 sm:gap-2 xl:gap-2.5 justify-self-end">

            <!-- Search Dropdown Container (Sổ menu xuống chuẩn UX, KHÔNG ĐẨY TRANG) -->
            <div class="relative search-dropdown-container flex-shrink-0">
              <button
                type="button"
                (click)="toggleSearch($event)"
                [class.bg-amber-500]="isSearchOpen()"
                [class.text-slate-950]="isSearchOpen()"
                [class.border-amber-500]="isSearchOpen()"
                [class.bg-slate-800]="!isSearchOpen()"
                [class.text-slate-200]="!isSearchOpen()"
                class="w-8 h-8 sm:w-10 sm:h-10 rounded-xl border border-slate-700/70 hover:text-amber-400 hover:border-amber-500/50 transition-all flex items-center justify-center flex-shrink-0 cursor-pointer shadow-sm"
                title="Tìm kiếm nhạc cụ"
                aria-label="Tìm kiếm"
              >
                <i class="fa-solid" [ngClass]="isSearchOpen() ? 'fa-xmark text-sm font-bold' : 'fa-magnifying-glass text-xs sm:text-sm'"></i>
              </button>

              <!-- Floating Search Menu Popover (Position: Absolute - Sổ xuống đè lên trên, KHÔNG ĐẨY TRANG) -->
              @if (isSearchOpen()) {
                <div
                  class="absolute right-0 top-full pt-2.5 w-[330px] sm:w-[450px] md:w-[540px] lg:w-[600px] z-50 animate-in fade-in zoom-in-95 duration-150"
                  (click)="$event.stopPropagation()"
                >
                  <div
                    class="border border-slate-700/90 rounded-2xl shadow-2xl p-3 sm:p-4 text-slate-200"
                    style="background-color: #0f172a !important; opacity: 1 !important;"
                  >
                    <form (ngSubmit)="onSearch()" class="relative flex items-center">
                      <i class="fa-solid fa-magnifying-glass absolute left-3.5 text-amber-400 text-sm pointer-events-none"></i>
                      <input
                        type="text"
                        [ngModel]="searchQuery"
                        (ngModelChange)="onSearchInputChange($event)"
                        name="dropdownSearch"
                        placeholder="Tìm kiếm guitar, piano, trống, violin..."
                        class="w-full border border-slate-700 rounded-xl py-2.5 pl-10 pr-20 text-xs sm:text-sm text-slate-100 placeholder-slate-400 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-all shadow-inner"
                        style="background-color: #1e293b !important;"
                        autofocus
                        autocomplete="off"
                      />
                      <div class="absolute right-1.5 flex items-center gap-1">
                        @if (isSearching()) {
                          <div class="w-5 h-5 flex items-center justify-center text-amber-400 animate-spin mr-1">
                            <i class="fa-solid fa-circle-notch text-xs"></i>
                          </div>
                        }
                        <button
                          type="submit"
                          class="px-3 py-1.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold rounded-lg text-xs transition-all cursor-pointer shadow-sm"
                        >
                          Tìm
                        </button>
                      </div>
                    </form>

                    <!-- Quick Tags -->
                    <div class="flex items-center gap-1.5 mt-2.5 pb-0.5 overflow-x-auto text-xs text-slate-400 scrollbar-none">
                      <span class="text-[10px] text-slate-500 flex items-center gap-1 flex-shrink-0">
                        <i class="fa-solid fa-fire text-amber-500 text-[10px]"></i> Gợi ý:
                      </span>
                      <button type="button" (click)="quickSearch('Guitar Acoustic')" class="px-2 py-0.5 rounded-md bg-slate-800 hover:bg-slate-700 hover:text-amber-400 text-slate-300 transition-colors flex-shrink-0 text-[10px] cursor-pointer">Guitar Acoustic</button>
                      <button type="button" (click)="quickSearch('Piano Yamaha')" class="px-2 py-0.5 rounded-md bg-slate-800 hover:bg-slate-700 hover:text-amber-400 text-slate-300 transition-colors flex-shrink-0 text-[10px] cursor-pointer">Piano Yamaha</button>
                      <button type="button" (click)="quickSearch('Trống')" class="px-2 py-0.5 rounded-md bg-slate-800 hover:bg-slate-700 hover:text-amber-400 text-slate-300 transition-colors flex-shrink-0 text-[10px] cursor-pointer">Trống Jazz</button>
                      <button type="button" (click)="quickSearch('Violin')" class="px-2 py-0.5 rounded-md bg-slate-800 hover:bg-slate-700 hover:text-amber-400 text-slate-300 transition-colors flex-shrink-0 text-[10px] cursor-pointer">Violin</button>
                    </div>

                    <!-- Live Search Results (Sổ ngay bên trong popup menu) -->
                    @if (searchQuery.trim().length >= 2 && hasSearched()) {
                      <div class="mt-2.5 pt-2.5 border-t border-slate-800" style="background-color: #0f172a !important;">
                        @if (isSearching()) {
                          <div class="py-4 flex items-center justify-center gap-2 text-xs text-slate-400">
                            <i class="fa-solid fa-circle-notch animate-spin text-amber-400"></i>
                            <span>Đang tìm kiếm...</span>
                          </div>
                        } @else if (liveResults().length > 0) {
                          <div class="pb-1.5 flex items-center justify-between text-[11px] text-slate-400 px-1">
                            <span class="flex items-center gap-1"><i class="fa-solid fa-bolt text-amber-400"></i> Sản phẩm phù hợp:</span>
                            <span class="text-amber-400 font-bold">{{ liveTotal() }} kết quả</span>
                          </div>
                          <div class="divide-y divide-slate-800/60 max-h-72 overflow-y-auto rounded-xl">
                            @for (item of liveResults(); track item.id) {
                              <div
                                (click)="selectProduct(item.slug)"
                                class="flex items-center gap-3 p-2 hover:bg-slate-800/80 rounded-xl transition-colors cursor-pointer group"
                              >
                                <!-- Thumbnail -->
                                <div class="w-11 h-11 rounded-lg bg-slate-800 border border-slate-700/60 p-1 flex items-center justify-center flex-shrink-0 overflow-hidden">
                                  <img [src]="item.image" [alt]="item.name" class="max-w-full max-h-full object-contain group-hover:scale-105 transition-transform" />
                                </div>
                                <!-- Info -->
                                <div class="flex-1 min-w-0">
                                  <div class="flex items-center gap-1.5 mb-0.5">
                                    <span class="text-[9px] px-1.5 py-0.2 rounded bg-amber-500/15 text-amber-400 border border-amber-500/30 uppercase font-bold tracking-wider">
                                      {{ item.brand || item.category }}
                                    </span>
                                    @if (item.badge) {
                                      <span class="text-[8px] px-1 py-0.2 rounded bg-rose-500/15 text-rose-400 font-semibold">
                                        {{ item.badge }}
                                      </span>
                                    }
                                  </div>
                                  <p class="text-xs font-semibold text-white group-hover:text-amber-400 transition-colors truncate">
                                    {{ item.name }}
                                  </p>
                                </div>
                                <!-- Price -->
                                <div class="text-right flex-shrink-0">
                                  <div class="text-xs font-bold text-amber-400">
                                    {{ item.price | number:'1.0-0' }} ₫
                                  </div>
                                  @if (item.oldPrice) {
                                    <div class="text-[10px] text-slate-500 line-through">
                                      {{ item.oldPrice | number:'1.0-0' }} ₫
                                    </div>
                                  }
                                </div>
                              </div>
                            }
                          </div>
                          <!-- View All Button -->
                          <div class="pt-2 mt-1 border-t border-slate-800">
                            <button
                              type="button"
                              (click)="onSearch()"
                              class="w-full py-2 px-3 rounded-xl bg-slate-800 hover:bg-amber-500 hover:text-slate-950 text-amber-400 text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
                            >
                              <span>Xem tất cả {{ liveTotal() }} sản phẩm cho "{{ searchQuery }}"</span>
                              <i class="fa-solid fa-arrow-right text-[10px]"></i>
                            </button>
                          </div>
                        } @else {
                          <!-- Empty state -->
                          <div class="py-4 text-center text-xs text-slate-400 space-y-1">
                            <p class="text-slate-200 font-medium">Không tìm thấy sản phẩm khớp với "{{ searchQuery }}"</p>
                            <p class="text-[10px] text-slate-500">Thử tìm theo từ khóa: Guitar, Piano, Trống...</p>
                          </div>
                        }
                      </div>
                    }
                  </div>
                </div>
              }
            </div>

            <!-- Background Music Player Widget (Tablet & Desktop: Gọn gàng thanh lịch; Mobile: Nút mini) -->
            @if (music.currentMusic()?.isEnabled) {
              <!-- Desktop / Tablet Widget -->
              <div
                class="hidden sm:flex relative items-center gap-1.5 sm:gap-2 py-1 px-2 sm:px-2.5 rounded-2xl bg-slate-800/90 border border-slate-700/80 hover:border-amber-500/40 transition-all shadow-inner group flex-shrink-0"
                [title]="(music.isPlaying() ? 'Đang phát: ' : 'Tạm dừng: ') + (music.currentMusic()?.title || 'Nhạc nền Harmonia')"
              >
                <!-- Play/Pause Button -->
                <button
                  type="button"
                  (click)="music.togglePlay()"
                  class="w-7 h-7 rounded-xl bg-gradient-to-tr from-amber-600 to-amber-400 hover:from-amber-500 hover:to-amber-300 text-slate-950 flex items-center justify-center transition-all hover:scale-105 shadow-md shadow-amber-500/20 cursor-pointer flex-shrink-0"
                  [title]="music.isPlaying() ? 'Tạm dừng nhạc nền' : 'Bật nhạc nền thư giãn'"
                >
                  @if (music.isPlaying()) {
                    <i class="fa-solid fa-pause text-[10px]"></i>
                  } @else {
                    <i class="fa-solid fa-play text-[10px] ml-0.5"></i>
                  }
                </button>

                <!-- Soundwave Animation -->
                <div class="flex items-end gap-0.5 h-3.5 px-0.5 cursor-pointer flex-shrink-0" (click)="music.togglePlay()">
                  <span class="w-0.5 bg-amber-400 rounded-full transition-all" [ngClass]="music.isPlaying() ? 'h-3 animate-pulse' : 'h-1 opacity-40'"></span>
                  <span class="w-0.5 bg-amber-500 rounded-full transition-all" [ngClass]="music.isPlaying() ? 'h-3.5 animate-bounce' : 'h-1.5 opacity-40'"></span>
                  <span class="w-0.5 bg-amber-300 rounded-full transition-all" [ngClass]="music.isPlaying() ? 'h-2 animate-pulse' : 'h-1 opacity-40'"></span>
                </div>

                <!-- Mute / Unmute Button -->
                <button
                  type="button"
                  (click)="music.toggleMute()"
                  class="text-slate-400 hover:text-amber-400 text-xs px-1 transition-colors cursor-pointer flex-shrink-0"
                  [title]="music.isMuted() ? 'Bật âm thanh' : 'Tắt tiếng'"
                >
                  <i class="fa-solid" [ngClass]="music.isMuted() ? 'fa-volume-xmark text-rose-400' : (music.volume() > 0.5 ? 'fa-volume-high' : 'fa-volume-low')"></i>
                </button>

                <!-- Quick Volume Slider on Hover (Dropdown) -->
                <div class="hidden group-hover:flex items-center gap-2 absolute right-0 top-full pt-2 z-50 animate-in fade-in duration-100">
                  <div class="bg-slate-900 border border-slate-700/80 rounded-xl px-3 py-2 shadow-2xl flex items-center gap-2 text-xs whitespace-nowrap">
                    <span class="text-[10px] text-slate-400 font-mono"><i class="fa-solid fa-volume-low"></i></span>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.05"
                      [ngModel]="music.volume()"
                      (ngModelChange)="music.setVolume($event)"
                      class="w-20 h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-amber-500"
                    />
                    <span class="text-[10px] text-amber-400 font-mono font-bold">{{ Math.round(music.volume() * 100) }}%</span>
                  </div>
                </div>
              </div>

              <!-- Mobile Mini Music Button -->
              <button
                type="button"
                (click)="music.togglePlay()"
                class="sm:hidden w-8 h-8 rounded-xl bg-slate-800 border border-slate-700 text-amber-400 hover:text-amber-300 flex items-center justify-center transition-all shadow-sm cursor-pointer flex-shrink-0"
                [title]="music.isPlaying() ? 'Tạm dừng nhạc nền' : 'Bật nhạc nền'"
              >
                <i class="fa-solid text-xs" [ngClass]="music.isPlaying() ? 'fa-pause' : 'fa-music'"></i>
              </button>
            }

            <!-- Admin Chat Notification Bell -->
            @if (auth.isAdmin()) {
              <a
                routerLink="/admin/chat"
                class="relative w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-slate-800 border border-slate-700/60 text-slate-200 hover:text-amber-400 hover:border-amber-500/50 transition-all flex items-center justify-center cursor-pointer group flex-shrink-0"
                [title]="'Tin nhắn tư vấn khách hàng (' + chatService.unreadAdminCount() + ' chưa đọc)'"
              >
                <i class="fa-solid fa-bell text-sm sm:text-base" [class.animate-bounce]="chatService.unreadAdminCount() > 0" [class.text-amber-400]="chatService.unreadAdminCount() > 0"></i>
                @if (chatService.unreadAdminCount() > 0) {
                  <span class="absolute -top-1 -right-1 bg-gradient-to-r from-rose-500 to-red-600 text-white text-[9px] font-black w-4 h-4 rounded-full flex items-center justify-center shadow-lg border border-slate-900 animate-pulse">
                    {{ chatService.unreadAdminCount() }}
                  </span>
                }
              </a>
            }

            <!-- Cart Button -->
            <a routerLink="/gio-hang" class="relative w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-slate-800 border border-slate-700/60 text-slate-200 hover:text-amber-400 hover:border-amber-500/50 transition-all flex items-center justify-center group flex-shrink-0">
              <i class="fa-solid fa-cart-shopping text-sm sm:text-base"></i>
              @if (cart.totalItems() > 0) {
                <span class="absolute -top-1 -right-1 bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 text-[10px] font-black w-4 h-4 rounded-full flex items-center justify-center shadow-md animate-pulse">
                  {{ cart.totalItems() }}
                </span>
              }
            </a>

            <!-- User Menu -->
            @if (auth.isLoggedIn()) {
              <div
                class="relative user-dropdown-container flex-shrink-0"
                (mouseenter)="isUserMenuOpen.set(true)"
                (mouseleave)="isUserMenuOpen.set(false)"
              >
                <button
                  type="button"
                  (click)="toggleUserMenu($event)"
                  class="flex items-center gap-1.5 p-1 sm:py-1.5 sm:px-3 rounded-xl bg-slate-800 border border-slate-700/80 text-sm font-semibold hover:border-amber-500/50 transition-all cursor-pointer whitespace-nowrap flex-shrink-0"
                >
                  <div class="w-6 h-6 sm:w-8 sm:h-8 rounded-full overflow-hidden bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-[10px] sm:text-xs flex-shrink-0 text-amber-400">
                    @if (auth.currentUser()?.avatar) {
                      <img [src]="auth.getAvatarUrl(auth.currentUser()?.avatar)" alt="Avatar" class="w-full h-full object-cover" (error)="onAvatarError($event)" />
                    } @else {
                      {{ (auth.currentUser()?.fullName || 'U').charAt(0).toUpperCase() }}
                    }
                  </div>
                  <span class="hidden 2xl:inline max-w-[100px] truncate text-slate-200 whitespace-nowrap">{{ auth.currentUser()?.fullName }}</span>
                  <i class="fa-solid fa-angle-down text-[10px] sm:text-xs text-slate-400 transition-transform duration-200 hidden 2xl:inline flex-shrink-0" [class.rotate-180]="isUserMenuOpen()"></i>
                </button>

                <!-- Dropdown Menu -->
                <div
                  [class.hidden]="!isUserMenuOpen()"
                  class="absolute right-0 top-full pt-2 w-64 z-50 animate-in fade-in duration-100"
                >
                  <div class="bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl p-2 text-slate-200">
                    <div class="px-3 py-3 border-b border-slate-800 flex items-center gap-3">
                      <div class="w-10 h-10 rounded-full overflow-hidden bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-sm text-amber-400 flex-shrink-0">
                        @if (auth.currentUser()?.avatar) {
                          <img [src]="auth.getAvatarUrl(auth.currentUser()?.avatar)" alt="Avatar" class="w-full h-full object-cover" (error)="onAvatarError($event)" />
                        } @else {
                          {{ (auth.currentUser()?.fullName || 'U').charAt(0).toUpperCase() }}
                        }
                      </div>
                      <div class="overflow-hidden">
                        <p class="text-xs font-bold text-white truncate">{{ auth.currentUser()?.fullName }}</p>
                        <p class="text-[11px] text-slate-400 truncate">{{ auth.currentUser()?.email }}</p>
                        <span class="inline-block mt-0.5 text-[9px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-400 border border-amber-500/30">
                          {{ auth.currentUser()?.role === 'admin' ? 'Quản Trị Viên' : 'Khách Hàng' }}
                        </span>
                      </div>
                    </div>

                    <!-- Profile Link -->
                    <button
                      type="button"
                      (click)="navigateTo('/tai-khoan', $event)"
                      class="w-full text-left flex items-center gap-2.5 px-3 py-2 mt-1 text-sm text-slate-200 hover:text-white hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                    >
                      <i class="fa-solid fa-user-pen text-amber-500 pointer-events-none"></i>
                      <span>Thông tin cá nhân</span>
                    </button>

                    <!-- Order History Link -->
                    <button
                      type="button"
                      (click)="navigateTo('/lich-su-don-hang', $event)"
                      class="w-full text-left flex items-center gap-2.5 px-3 py-2 text-sm text-slate-200 hover:text-white hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                    >
                      <i class="fa-solid fa-clock-rotate-left text-blue-400 pointer-events-none"></i>
                      <span>Lịch sử mua hàng</span>
                    </button>

                    @if (auth.isAdmin()) {
                      <button
                        type="button"
                        (click)="navigateTo('/admin', $event)"
                        class="w-full text-left flex items-center gap-2.5 px-3 py-2 text-sm text-amber-400 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                      >
                        <i class="fa-solid fa-gauge-high pointer-events-none"></i>
                        <span>Dashboard Quản Trị</span>
                      </button>
                      <button
                        type="button"
                        (click)="navigateTo('/admin/orders', $event)"
                        class="w-full text-left flex items-center gap-2.5 px-3 py-2 text-sm text-blue-400 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                      >
                        <i class="fa-solid fa-receipt pointer-events-none"></i>
                        <span>Quản lý Đơn Hàng</span>
                      </button>
                      <button
                        type="button"
                        (click)="navigateTo('/admin/chat', $event)"
                        class="w-full text-left flex items-center justify-between px-3 py-2 text-sm text-amber-400 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                      >
                        <div class="flex items-center gap-2.5">
                          <i class="fa-solid fa-comments pointer-events-none"></i>
                          <span>Quản lý Box Chat</span>
                        </div>
                        @if (chatService.unreadAdminCount() > 0) {
                          <span class="px-2 py-0.5 rounded-full text-[10px] bg-rose-500 text-white font-black animate-pulse">
                            {{ chatService.unreadAdminCount() }}
                          </span>
                        }
                      </button>
                      <button
                        type="button"
                        (click)="navigateTo('/admin/users', $event)"
                        class="w-full text-left flex items-center gap-2.5 px-3 py-2 text-sm text-purple-400 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                      >
                        <i class="fa-solid fa-users-gear pointer-events-none"></i>
                        <span>Quản lý Người Dùng</span>
                      </button>
                      <button
                        type="button"
                        (click)="navigateTo('/admin/music', $event)"
                        class="w-full text-left flex items-center gap-2.5 px-3 py-2 text-sm text-amber-400 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                      >
                        <i class="fa-solid fa-music text-amber-400 pointer-events-none"></i>
                        <span>Quản lý Nhạc Nền</span>
                      </button>
                    }

                    <button
                      type="button"
                      (click)="navigateTo('/doi-mat-khau', $event)"
                      class="w-full text-left flex items-center gap-2.5 px-3 py-2 text-sm text-slate-300 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                    >
                      <i class="fa-solid fa-key pointer-events-none"></i>
                      <span>Đổi mật khẩu</span>
                    </button>

                    <button
                      type="button"
                      (click)="logout($event)"
                      class="w-full text-left flex items-center gap-2.5 px-3 py-2 text-sm text-rose-400 hover:bg-rose-500/10 rounded-lg mt-1 border-t border-slate-800 transition-colors cursor-pointer"
                    >
                      <i class="fa-solid fa-right-from-bracket pointer-events-none"></i>
                      <span>Đăng xuất</span>
                    </button>
                  </div>
                </div>
              </div>
            } @else {
              <a routerLink="/dang-nhap" class="hidden sm:inline-flex items-center gap-2 px-3.5 xl:px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-750 border border-slate-700 text-sm font-semibold text-slate-200 hover:text-amber-400 transition-all whitespace-nowrap flex-shrink-0">
                <i class="fa-solid fa-user text-amber-500"></i>
                <span class="whitespace-nowrap">Đăng Nhập</span>
              </a>
            }

            <!-- Mobile Drawer Menu Toggle (Nút 3 gạch menu trên điện thoại) -->
            <button
              type="button"
              (click)="isMobileMenuOpen.set(!isMobileMenuOpen())"
              class="md:hidden w-8 h-8 rounded-xl bg-slate-800 border border-slate-700 text-slate-200 hover:text-amber-400 flex items-center justify-center transition flex-shrink-0"
              aria-label="Mở Menu"
            >
              <i class="fa-solid text-sm" [ngClass]="isMobileMenuOpen() ? 'fa-xmark text-amber-400' : 'fa-bars'"></i>
            </button>
          </div>
        </div>
      </div>

      <!-- Mobile Menu Dropdown -->
      @if (isMobileMenuOpen()) {
        <div class="md:hidden border-t border-slate-800 bg-slate-900 px-4 pt-3 pb-6 space-y-3">
          <form (ngSubmit)="onSearch()" class="relative">
            <input
              type="text"
              [ngModel]="searchQuery"
              (ngModelChange)="onSearchInputChange($event)"
              name="mSearch"
              placeholder="Tìm nhạc cụ..."
              class="w-full bg-slate-800 border border-slate-700 rounded-xl py-2 px-4 text-sm text-slate-200"
              autocomplete="off"
            />
          </form>

          <!-- Mobile Live Search Results -->
          @if (searchQuery.trim().length >= 2 && hasSearched()) {
            <div class="bg-slate-950 border border-slate-700/80 rounded-2xl shadow-xl overflow-hidden">
              @if (isSearching()) {
                <div class="p-3 text-center text-xs text-slate-400 flex items-center justify-center gap-2">
                  <i class="fa-solid fa-circle-notch animate-spin text-amber-400"></i> Đang tìm kiếm...
                </div>
              } @else if (liveResults().length > 0) {
                <div class="divide-y divide-slate-800 max-h-60 overflow-y-auto">
                  @for (item of liveResults(); track item.id) {
                    <div
                      (click)="selectProduct(item.slug)"
                      class="flex items-center gap-2.5 p-2 hover:bg-slate-800 cursor-pointer"
                    >
                      <div class="w-10 h-10 rounded-lg bg-slate-900 p-1 flex items-center justify-center flex-shrink-0">
                        <img [src]="item.image" [alt]="item.name" class="max-w-full max-h-full object-contain" />
                      </div>
                      <div class="flex-1 min-w-0">
                        <p class="text-xs font-semibold text-white truncate">{{ item.name }}</p>
                        <p class="text-[11px] font-bold text-amber-400">{{ item.price | number:'1.0-0' }} ₫</p>
                      </div>
                    </div>
                  }
                </div>
                <button
                  type="button"
                  (click)="onSearch()"
                  class="w-full py-2 bg-slate-800 hover:bg-amber-500 hover:text-slate-950 text-amber-400 text-xs font-bold text-center block"
                >
                  Xem tất cả {{ liveTotal() }} sản phẩm
                </button>
              } @else {
                <div class="p-3 text-center text-xs text-slate-400">
                  Không tìm thấy sản phẩm phù hợp
                </div>
              }
            </div>
          }
          <div class="flex flex-col space-y-1">
            <a (click)="isMobileMenuOpen.set(false)" routerLink="/" class="px-3 py-2 rounded-lg text-slate-200 hover:bg-slate-800">Trang Chủ</a>
            <a (click)="isMobileMenuOpen.set(false)" routerLink="/san-pham" class="px-3 py-2 rounded-lg text-slate-200 hover:bg-slate-800">Sản Phẩm</a>
            <a (click)="isMobileMenuOpen.set(false)" routerLink="/bai-viet" class="px-3 py-2 rounded-lg text-slate-200 hover:bg-slate-800">Bài Viết</a>
            <a (click)="isMobileMenuOpen.set(false)" routerLink="/gioi-thieu" class="px-3 py-2 rounded-lg text-slate-200 hover:bg-slate-800">Giới Thiệu</a>
            <a (click)="isMobileMenuOpen.set(false)" routerLink="/lien-he" class="px-3 py-2 rounded-lg text-slate-200 hover:bg-slate-800">Liên Hệ</a>
            @if (auth.isLoggedIn()) {
              <a (click)="navigateTo('/tai-khoan', $event); isMobileMenuOpen.set(false)" class="px-3 py-2 rounded-lg text-slate-200 hover:bg-slate-800 cursor-pointer flex items-center gap-2">
                <i class="fa-solid fa-user-pen text-amber-500 pointer-events-none"></i> Thông Tin Cá Nhân
              </a>
              <a (click)="navigateTo('/lich-su-don-hang', $event); isMobileMenuOpen.set(false)" class="px-3 py-2 rounded-lg text-slate-200 hover:bg-slate-800 cursor-pointer flex items-center gap-2">
                <i class="fa-solid fa-clock-rotate-left text-blue-400 pointer-events-none"></i> Lịch Sử Mua Hàng
              </a>
            }
            @if (auth.isAdmin()) {
              <a (click)="navigateTo('/admin', $event); isMobileMenuOpen.set(false)" class="px-3 py-2 rounded-lg text-amber-400 bg-amber-500/10 font-semibold cursor-pointer flex items-center gap-2">
                <i class="fa-solid fa-gauge pointer-events-none"></i> Quản Trị Hệ Thống
              </a>
              <a (click)="navigateTo('/admin/orders', $event); isMobileMenuOpen.set(false)" class="px-3 py-2 rounded-lg text-blue-400 bg-blue-500/10 font-semibold cursor-pointer flex items-center gap-2">
                <i class="fa-solid fa-receipt pointer-events-none"></i> Quản Lý Đơn Hàng
              </a>
              <a (click)="navigateTo('/admin/chat', $event); isMobileMenuOpen.set(false)" class="px-3 py-2 rounded-lg text-amber-400 bg-amber-500/10 font-semibold cursor-pointer flex items-center justify-between">
                <div class="flex items-center gap-2">
                  <i class="fa-solid fa-comments pointer-events-none"></i> Quản Lý Box Chat
                </div>
                @if (chatService.unreadAdminCount() > 0) {
                  <span class="px-2 py-0.5 rounded-full text-[10px] bg-rose-500 text-white font-black">
                    {{ chatService.unreadAdminCount() }} mới
                  </span>
                }
              </a>
              <a (click)="navigateTo('/admin/users', $event); isMobileMenuOpen.set(false)" class="px-3 py-2 rounded-lg text-purple-400 bg-purple-500/10 font-semibold cursor-pointer flex items-center gap-2">
                <i class="fa-solid fa-users-gear pointer-events-none"></i> Quản Trị Người Dùng & Phân Quyền
              </a>
              <a (click)="navigateTo('/admin/music', $event); isMobileMenuOpen.set(false)" class="px-3 py-2 rounded-lg text-amber-400 bg-amber-500/10 font-semibold cursor-pointer flex items-center gap-2">
                <i class="fa-solid fa-music pointer-events-none"></i> Quản Lý Nhạc Nền
              </a>
            }
            @if (!auth.isLoggedIn()) {
              <a (click)="isMobileMenuOpen.set(false)" routerLink="/dang-nhap" class="px-3 py-2 rounded-lg text-amber-400 hover:bg-slate-800 font-semibold">Đăng Nhập / Đăng Ký</a>
            }

            <!-- Mobile Music Play/Pause bar -->
            @if (music.currentMusic()?.isEnabled) {
              <div class="mt-2 p-3 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-between text-xs">
                <div class="flex items-center gap-2.5 overflow-hidden">
                  <button
                    type="button"
                    (click)="music.togglePlay()"
                    class="w-7 h-7 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center font-bold flex-shrink-0"
                  >
                    <i class="fa-solid" [ngClass]="music.isPlaying() ? 'fa-pause' : 'fa-play'"></i>
                  </button>
                  <div class="overflow-hidden">
                    <p class="font-bold text-white truncate text-[11px]">{{ music.currentMusic()?.title || 'Harmonia Melody' }}</p>
                    <p class="text-[9px] text-amber-400">♫ Nhạc nền thư giãn</p>
                  </div>
                </div>
                <button
                  type="button"
                  (click)="music.toggleMute()"
                  class="p-1.5 text-slate-400 hover:text-white"
                >
                  <i class="fa-solid" [ngClass]="music.isMuted() ? 'fa-volume-xmark text-rose-400' : 'fa-volume-high'"></i>
                </button>
              </div>
            }
          </div>
        </div>
      }
    </header>
  `
})
export class HeaderComponent implements OnInit, OnDestroy {
  cart = inject(CartService);
  auth = inject(AuthService);
  chatService = inject(ChatService);
  music = inject(MusicService);
  productService = inject(ProductService);
  router = inject(Router);

  Math = Math;

  searchQuery = '';
  isSearchOpen = signal(false);
  isMobileMenuOpen = signal(false);
  isUserMenuOpen = signal(false);

  // Live Search state
  searchSubject = new Subject<string>();
  private searchSub?: Subscription;
  liveResults = signal<Product[]>([]);
  liveTotal = signal<number>(0);
  isSearching = signal<boolean>(false);
  hasSearched = signal<boolean>(false);

  private checkInterval: any = null;

  ngOnInit(): void {
    // Check initial unread admin count
    this.chatService.checkUnreadCount().subscribe();

    // Check periodically every 6s for notification bell
    this.checkInterval = setInterval(() => {
      if (this.auth.isAdmin()) {
        this.chatService.checkUnreadCount().subscribe();
      }
    }, 6000);

    // Live Search Observable stream with debounce
    this.searchSub = this.searchSubject.pipe(
      debounceTime(250),
      distinctUntilChanged(),
      tap((query) => {
        const q = (query || '').trim();
        if (q.length >= 2) {
          this.isSearching.set(true);
        } else {
          this.liveResults.set([]);
          this.liveTotal.set(0);
          this.isSearching.set(false);
          this.hasSearched.set(false);
        }
      }),
      switchMap((query) => {
        const q = (query || '').trim();
        if (q.length < 2) {
          return of({ products: [], total: 0 });
        }
        return this.productService.getProducts({ search: q, limit: 6 }).pipe(
          catchError(() => of({ products: [], total: 0 }))
        );
      })
    ).subscribe({
      next: (res: any) => {
        this.liveResults.set(res.products || []);
        this.liveTotal.set(res.total || (res.products ? res.products.length : 0));
        this.isSearching.set(false);
        this.hasSearched.set(true);
      },
      error: () => {
        this.isSearching.set(false);
      }
    });
  }

  ngOnDestroy(): void {
    if (this.checkInterval) {
      clearInterval(this.checkInterval);
    }
    if (this.searchSub) {
      this.searchSub.unsubscribe();
    }
  }

  onSearchInputChange(value: string): void {
    this.searchQuery = value;
    this.searchSubject.next(value);
  }

  selectProduct(slug: string): void {
    this.closeSearch();
    this.isMobileMenuOpen.set(false);
    this.router.navigate(['/san-pham', slug]);
  }

  toggleSearch(event?: MouseEvent): void {
    if (event) {
      event.stopPropagation();
    }
    this.isSearchOpen.update(v => !v);
    if (!this.isSearchOpen()) {
      this.closeSearch();
    }
  }

  closeSearch(): void {
    this.isSearchOpen.set(false);
    this.liveResults.set([]);
    this.hasSearched.set(false);
    this.isSearching.set(false);
  }

  quickSearch(tag: string): void {
    this.searchQuery = tag;
    this.onSearch();
  }

  toggleUserMenu(event: MouseEvent): void {
    event.stopPropagation();
    this.isUserMenuOpen.update(v => !v);
  }

  navigateTo(path: string, event?: Event): void {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    this.isUserMenuOpen.set(false);
    this.router.navigateByUrl(path);
  }

  logout(event?: Event): void {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    this.isUserMenuOpen.set(false);
    this.auth.logout();
    this.router.navigateByUrl('/');
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    if (!target.closest('.user-dropdown-container')) {
      this.isUserMenuOpen.set(false);
    }
    if (!target.closest('.search-dropdown-container')) {
      this.closeSearch();
    }
  }

  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    this.closeSearch();
    this.isUserMenuOpen.set(false);
  }

  onSearch(): void {
    if (this.searchQuery.trim()) {
      this.router.navigate(['/san-pham'], { queryParams: { search: this.searchQuery.trim() } });
      this.closeSearch();
      this.isMobileMenuOpen.set(false);
    }
  }

  onAvatarError(event: any): void {
    event.target.style.display = 'none';
  }
}
