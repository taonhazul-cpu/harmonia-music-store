import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { OrderService } from '../../../services/order.service';
import { CartService } from '../../../services/cart.service';
import { ChatService } from '../../../services/chat.service';
import { MusicService } from '../../../services/music.service';
import { AuthService } from '../../../services/auth.service';
import { DashboardStats, Product, Category, User } from '../../../models/music.model';
import { AdminSidebarComponent } from '../../../components/admin-sidebar/admin-sidebar';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, AdminSidebarComponent],
  template: `
    <!-- Top Hero Header -->
    <div class="bg-slate-950 border-b border-slate-800 py-8">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div class="flex items-center gap-2 text-xs text-amber-500 font-bold uppercase tracking-wider mb-1">
            <i class="fa-solid fa-gauge-high"></i> Bảng Điều Khiển Quản Trị
          </div>
          <h1 class="text-3xl font-black text-white font-display">Tổng Quan Hệ Thống</h1>
          <p class="text-xs text-slate-400 mt-1">Trung tâm điều khiển và xem trước các phân hệ chức năng quản trị Harmonia Music.</p>
        </div>
        <div class="flex items-center gap-3">
          <a routerLink="/admin/san-pham/them" class="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-2 transition-all shadow-md cursor-pointer">
            <i class="fa-solid fa-plus"></i> Thêm Sản Phẩm Mới
          </a>
          <a routerLink="/" class="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-750 border border-slate-700 text-slate-200 font-bold text-xs flex items-center gap-2 transition-all cursor-pointer">
            <i class="fa-solid fa-store"></i> Xem Cửa Hàng
          </a>
        </div>
      </div>
    </div>

    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div class="flex flex-col lg:flex-row gap-8 items-start">

        <!-- Thanh menu dọc bên trái -->
        <app-admin-sidebar></app-admin-sidebar>

        <!-- Nội dung chính bên phải -->
        <div class="flex-1 min-w-0 w-full space-y-10">

      <!-- KPI METRIC CARDS -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">

        <div class="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-3">
          <div class="flex items-center justify-between">
            <span class="text-xs text-slate-400 font-semibold uppercase tracking-wider">Doanh Thu Ước Tính</span>
            <div class="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center text-lg">
              <i class="fa-solid fa-coins"></i>
            </div>
          </div>
          <div class="text-2xl font-black text-white font-display">
            {{ cart.formatPrice(stats()?.totalRevenue ?? 0) }}
          </div>
          <span class="text-emerald-400 text-xs font-semibold flex items-center gap-1">
            <i class="fa-solid fa-arrow-trend-up"></i> Tự động tính từ db.json
          </span>
        </div>

        <div class="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-3">
          <div class="flex items-center justify-between">
            <span class="text-xs text-slate-400 font-semibold uppercase tracking-wider">Tổng Đơn Hàng</span>
            <div class="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center text-lg">
              <i class="fa-solid fa-receipt"></i>
            </div>
          </div>
          <div class="text-2xl font-black text-white font-display">
            {{ stats()?.totalOrders ?? 0 }} đơn
          </div>
          <span class="text-slate-400 text-xs">Cập nhật theo thời gian thực</span>
        </div>

        <div class="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-3">
          <div class="flex items-center justify-between">
            <span class="text-xs text-slate-400 font-semibold uppercase tracking-wider">Sản Phẩm Trong Kho</span>
            <div class="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center text-lg">
              <i class="fa-solid fa-guitar"></i>
            </div>
          </div>
          <div class="text-2xl font-black text-white font-display">
            {{ stats()?.totalProducts ?? previewProducts().length }} mẫu
          </div>
          <span class="text-amber-400 text-xs font-semibold">Tất cả sản phẩm có sẵn</span>
        </div>

        <div class="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-3">
          <div class="flex items-center justify-between">
            <span class="text-xs text-slate-400 font-semibold uppercase tracking-wider">Khách Hàng Đăng Ký</span>
            <div class="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center text-lg">
              <i class="fa-solid fa-users"></i>
            </div>
          </div>
          <div class="text-2xl font-black text-white font-display">
            {{ stats()?.totalUsers ?? previewUsers().length }} tài khoản
          </div>
          <span class="text-emerald-400 text-xs font-semibold flex items-center gap-1">
            <i class="fa-solid fa-shield-halved"></i> Đã kích hoạt bảo mật
          </span>
        </div>

      </div>

      <!-- ============================================================== -->
      <!-- KHU VỰC XEM TRƯỚC GỌN CỦA CÁC TRANG CHỨC NĂNG ADMIN (PREVIEWS) -->
      <!-- ============================================================== -->
      <div class="space-y-6">
        <div class="flex items-center justify-between">
          <div>
            <h2 class="text-xl font-black text-white font-display flex items-center gap-2.5">
              <i class="fa-solid fa-table-cells-large text-amber-500"></i> Xem Trước Các Phân Hệ Quản Trị
            </h2>
            <p class="text-xs text-slate-400 mt-0.5">Tóm tắt dữ liệu thời gian thực và lối tắt truy cập nhanh vào từng trang chức năng</p>
          </div>
          <span class="text-xs font-mono font-bold px-3 py-1 rounded-xl bg-slate-900 border border-slate-800 text-slate-400">
            6 Phân Hệ Hoạt Động
          </span>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

          <!-- 1. PREVIEW: QUẢN LÝ ĐƠN HÀNG -->
          <div class="bg-slate-900 border border-slate-800 hover:border-blue-500/50 rounded-3xl p-6 shadow-xl flex flex-col justify-between transition-all group">
            <div class="space-y-4">
              <div class="flex items-center justify-between">
                <div class="flex items-center gap-3">
                  <div class="w-10 h-10 rounded-2xl bg-blue-500/10 text-blue-400 flex items-center justify-center text-lg">
                    <i class="fa-solid fa-receipt"></i>
                  </div>
                  <div>
                    <h3 class="text-sm font-bold text-white group-hover:text-blue-400 transition-colors">Quản Lý Đơn Hàng</h3>
                    <p class="text-[11px] text-slate-400">Đơn hàng & Thanh toán</p>
                  </div>
                </div>
                <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/20 text-blue-300">
                  {{ stats()?.totalOrders ?? recentOrders.length }} đơn
                </span>
              </div>

              <!-- Content Preview -->
              <div class="bg-slate-950 p-3 rounded-2xl border border-slate-800/80 space-y-2 text-xs">
                @if (recentOrders.length > 0) {
                  <div class="flex items-center justify-between">
                    <span class="text-slate-400 text-[11px]">Đơn gần nhất:</span>
                    <span class="font-mono font-bold text-amber-400 text-[11px]">{{ recentOrders[0].ma_don_hang || ('ORD-' + recentOrders[0].id) }}</span>
                  </div>
                  <div class="flex items-center justify-between">
                    <span class="text-white font-medium truncate max-w-[140px]">{{ recentOrders[0].ten_nguoi_nhan }}</span>
                    <span class="font-bold text-emerald-400 text-[11px]">{{ cart.formatPrice(recentOrders[0].tong_tien || recentOrders[0].tong_tien_cuoi_cung) }}</span>
                  </div>
                  <div class="flex items-center justify-between pt-1 border-t border-slate-800 text-[10px]">
                    <span class="text-slate-400">Trạng thái:</span>
                    <span class="px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 font-bold uppercase">
                      {{ recentOrders[0].trang_thai || 'Chờ xử lý' }}
                    </span>
                  </div>
                } @else {
                  <p class="text-slate-500 text-center py-2 text-[11px]">Chưa có dữ liệu đơn hàng</p>
                }
              </div>
            </div>

            <div class="pt-4 border-t border-slate-800/80 mt-4 flex items-center justify-between text-xs">
              <span class="text-[11px] text-slate-400">Xem chi tiết đơn</span>
              <a routerLink="/admin/orders" class="text-blue-400 hover:text-blue-300 font-bold flex items-center gap-1 transition-colors">
                <span>Vào trang</span>
                <i class="fa-solid fa-arrow-right text-[10px]"></i>
              </a>
            </div>
          </div>

          <!-- 2. PREVIEW: QUẢN LÝ BOX CHAT -->
          <div class="bg-slate-900 border border-slate-800 hover:border-amber-500/50 rounded-3xl p-6 shadow-xl flex flex-col justify-between transition-all group">
            <div class="space-y-4">
              <div class="flex items-center justify-between">
                <div class="flex items-center gap-3">
                  <div class="w-10 h-10 rounded-2xl bg-amber-500/10 text-amber-400 flex items-center justify-center text-lg">
                    <i class="fa-solid fa-comments"></i>
                  </div>
                  <div>
                    <h3 class="text-sm font-bold text-white group-hover:text-amber-400 transition-colors">Quản Lý Box Chat</h3>
                    <p class="text-[11px] text-slate-400">Tư vấn trực tuyến</p>
                  </div>
                </div>
                @if (chatService.unreadAdminCount() > 0) {
                  <span class="px-2 py-0.5 rounded-full text-[10px] font-black bg-rose-500 text-white animate-pulse">
                    {{ chatService.unreadAdminCount() }} tin mới
                  </span>
                } @else {
                  <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-400">
                    Đã xem hết
                  </span>
                }
              </div>

              <!-- Content Preview -->
              <div class="bg-slate-950 p-3 rounded-2xl border border-slate-800/80 space-y-2 text-xs">
                @if (previewChatSession()) {
                  <div class="flex items-center justify-between text-[11px]">
                    <span class="text-white font-bold flex items-center gap-1.5">
                      <span class="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                      {{ previewChatSession()?.customerName || 'Khách Vãng Lai' }}
                    </span>
                    <span class="text-slate-500 text-[10px]">Gần nhất</span>
                  </div>
                  <p class="text-slate-300 text-[11px] line-clamp-1 italic">
                    "{{ previewChatSession()?.lastMessage || 'Chào shop, tư vấn giúp mình...' }}"
                  </p>
                  <div class="flex items-center justify-between pt-1 border-t border-slate-800 text-[10px] text-slate-400">
                    <span>Tổng tin nhắn:</span>
                    <span class="font-bold text-slate-300 font-mono">{{ previewChatSession()?.messages?.length || 0 }} tin</span>
                  </div>
                } @else {
                  <p class="text-slate-500 text-center py-2 text-[11px]">Hộp chat sẵn sàng phục vụ khách</p>
                }
              </div>
            </div>

            <div class="pt-4 border-t border-slate-800/80 mt-4 flex items-center justify-between text-xs">
              <span class="text-[11px] text-slate-400">Trực chat tư vấn</span>
              <a routerLink="/admin/chat" class="text-amber-400 hover:text-amber-300 font-bold flex items-center gap-1 transition-colors">
                <span>Mở Box Chat</span>
                <i class="fa-solid fa-arrow-right text-[10px]"></i>
              </a>
            </div>
          </div>

          <!-- 3. PREVIEW: QUẢN LÝ SẢN PHẨM -->
          <div class="bg-slate-900 border border-slate-800 hover:border-emerald-500/50 rounded-3xl p-6 shadow-xl flex flex-col justify-between transition-all group">
            <div class="space-y-4">
              <div class="flex items-center justify-between">
                <div class="flex items-center gap-3">
                  <div class="w-10 h-10 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center text-lg">
                    <i class="fa-solid fa-guitar"></i>
                  </div>
                  <div>
                    <h3 class="text-sm font-bold text-white group-hover:text-emerald-400 transition-colors">Quản Lý Sản Phẩm</h3>
                    <p class="text-[11px] text-slate-400">Kho đàn & Thiết bị</p>
                  </div>
                </div>
                <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-400">
                  {{ stats()?.totalProducts ?? previewProducts().length }} mẫu
                </span>
              </div>

              <!-- Content Preview: 2 sản phẩm mẫu -->
              <div class="bg-slate-950 p-2.5 rounded-2xl border border-slate-800/80 space-y-2 text-xs">
                @for (prod of previewProducts().slice(0, 2); track prod.id) {
                  <div class="flex items-center gap-2.5 py-1">
                    <img [src]="prod.image" alt="" class="w-8 h-8 rounded-lg object-cover bg-slate-800 border border-slate-700 flex-shrink-0" />
                    <div class="overflow-hidden flex-1 min-w-0">
                      <p class="text-white font-medium text-[11px] truncate">{{ prod.name }}</p>
                      <p class="text-amber-400 font-bold text-[10px]">{{ cart.formatPrice(prod.price) }}</p>
                    </div>
                    <span class="text-[9px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 flex-shrink-0">
                      Kho: {{ prod.stock || 10 }}
                    </span>
                  </div>
                }
              </div>
            </div>

            <div class="pt-4 border-t border-slate-800/80 mt-4 flex items-center justify-between text-xs">
              <a routerLink="/admin/san-pham/them" class="text-[11px] text-slate-400 hover:text-white flex items-center gap-1">
                <i class="fa-solid fa-plus text-amber-500"></i> Thêm mới
              </a>
              <a routerLink="/admin/san-pham" class="text-emerald-400 hover:text-emerald-300 font-bold flex items-center gap-1 transition-colors">
                <span>Vào kho hàng</span>
                <i class="fa-solid fa-arrow-right text-[10px]"></i>
              </a>
            </div>
          </div>

          <!-- 4. PREVIEW: QUẢN LÝ DANH MỤC -->
          <div class="bg-slate-900 border border-slate-800 hover:border-pink-500/50 rounded-3xl p-6 shadow-xl flex flex-col justify-between transition-all group">
            <div class="space-y-4">
              <div class="flex items-center justify-between">
                <div class="flex items-center gap-3">
                  <div class="w-10 h-10 rounded-2xl bg-pink-500/10 text-pink-400 flex items-center justify-center text-lg">
                    <i class="fa-solid fa-folder-tree"></i>
                  </div>
                  <div>
                    <h3 class="text-sm font-bold text-white group-hover:text-pink-400 transition-colors">Quản Lý Danh Mục</h3>
                    <p class="text-[11px] text-slate-400">Phân loại nhạc cụ</p>
                  </div>
                </div>
                <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-pink-500/20 text-pink-300">
                  {{ previewCategories().length }} danh mục
                </span>
              </div>

              <!-- Content Preview: Badges Danh mục -->
              <div class="bg-slate-950 p-3 rounded-2xl border border-slate-800/80 space-y-2">
                <div class="flex flex-wrap gap-1.5">
                  @for (cat of previewCategories().slice(0, 5); track cat.id) {
                    <span class="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-900 border border-slate-800 text-[10px] text-slate-300">
                      <i class="fa-solid" [ngClass]="cat.icon || 'fa-music'" class="text-pink-400 text-[9px]"></i>
                      <span>{{ cat.name }}</span>
                    </span>
                  }
                  @if (previewCategories().length > 5) {
                    <span class="px-2 py-1 rounded-lg bg-slate-900 border border-slate-800 text-[10px] text-slate-500">
                      +{{ previewCategories().length - 5 }} khác
                    </span>
                  }
                </div>
              </div>
            </div>

            <div class="pt-4 border-t border-slate-800/80 mt-4 flex items-center justify-between text-xs">
              <span class="text-[11px] text-slate-400">Xem danh mục</span>
              <a routerLink="/admin/danh-muc" class="text-pink-400 hover:text-pink-300 font-bold flex items-center gap-1 transition-colors">
                <span>Quản lý</span>
                <i class="fa-solid fa-arrow-right text-[10px]"></i>
              </a>
            </div>
          </div>

          <!-- 5. PREVIEW: NGƯỜI DÙNG & PHÂN QUYỀN -->
          <div class="bg-slate-900 border border-slate-800 hover:border-purple-500/50 rounded-3xl p-6 shadow-xl flex flex-col justify-between transition-all group">
            <div class="space-y-4">
              <div class="flex items-center justify-between">
                <div class="flex items-center gap-3">
                  <div class="w-10 h-10 rounded-2xl bg-purple-500/10 text-purple-400 flex items-center justify-center text-lg">
                    <i class="fa-solid fa-users-gear"></i>
                  </div>
                  <div>
                    <h3 class="text-sm font-bold text-white group-hover:text-purple-400 transition-colors">Người Dùng & Phân Quyền</h3>
                    <p class="text-[11px] text-slate-400">Tài khoản & Vai trò</p>
                  </div>
                </div>
                <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-500/20 text-purple-300">
                  {{ previewUsers().length }} users
                </span>
              </div>

              <!-- Content Preview: 2 Users gần nhất -->
              <div class="bg-slate-950 p-2.5 rounded-2xl border border-slate-800/80 space-y-2 text-xs">
                @for (u of previewUsers().slice(0, 2); track u.id) {
                  <div class="flex items-center justify-between py-1">
                    <div class="flex items-center gap-2 overflow-hidden">
                      <div class="w-6 h-6 rounded-full bg-slate-800 flex items-center justify-center text-[10px] font-bold text-purple-400 border border-slate-700 flex-shrink-0">
                        {{ (u.fullName || 'U').charAt(0).toUpperCase() }}
                      </div>
                      <div class="overflow-hidden">
                        <p class="text-white font-medium text-[11px] truncate">{{ u.fullName }}</p>
                        <p class="text-slate-500 text-[10px] truncate">{{ u.email }}</p>
                      </div>
                    </div>
                    <span class="text-[9px] px-2 py-0.5 rounded font-bold uppercase" [ngClass]="u.isAdmin || u.role === 'admin' ? 'bg-amber-500/20 text-amber-300' : 'bg-slate-800 text-slate-400'">
                      {{ u.isAdmin || u.role === 'admin' ? 'Admin' : 'Khách' }}
                    </span>
                  </div>
                }
              </div>
            </div>

            <div class="pt-4 border-t border-slate-800/80 mt-4 flex items-center justify-between text-xs">
              <span class="text-[11px] text-slate-400">Quản trị tài khoản</span>
              <a routerLink="/admin/users" class="text-purple-400 hover:text-purple-300 font-bold flex items-center gap-1 transition-colors">
                <span>Phân quyền</span>
                <i class="fa-solid fa-arrow-right text-[10px]"></i>
              </a>
            </div>
          </div>

          <!-- 6. PREVIEW: QUẢN LÝ NHẠC NỀN -->
          <div class="bg-slate-900 border border-slate-800 hover:border-amber-500/50 rounded-3xl p-6 shadow-xl flex flex-col justify-between transition-all group">
            <div class="space-y-4">
              <div class="flex items-center justify-between">
                <div class="flex items-center gap-3">
                  <div class="w-10 h-10 rounded-2xl bg-amber-500/10 text-amber-400 flex items-center justify-center text-lg">
                    <i class="fa-solid fa-music"></i>
                  </div>
                  <div>
                    <h3 class="text-sm font-bold text-white group-hover:text-amber-400 transition-colors">Quản Lý Nhạc Nền</h3>
                    <p class="text-[11px] text-slate-400">Âm thanh website</p>
                  </div>
                </div>
                <span class="px-2 py-0.5 rounded-full text-[10px] font-bold" [ngClass]="music.currentMusic()?.isEnabled ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-800 text-slate-400'">
                  {{ music.currentMusic()?.isEnabled ? 'Đang Bật' : 'Đang Tắt' }}
                </span>
              </div>

              <!-- Content Preview: Đĩa nhạc + Play test -->
              <div class="bg-slate-950 p-3 rounded-2xl border border-slate-800/80 flex items-center justify-between gap-3 text-xs">
                <div class="flex items-center gap-2.5 overflow-hidden">
                  <button
                    type="button"
                    (click)="music.togglePlay()"
                    class="w-8 h-8 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 flex items-center justify-center font-bold transition-transform hover:scale-105 shadow-md flex-shrink-0 cursor-pointer"
                  >
                    <i class="fa-solid text-[10px]" [ngClass]="music.isPlaying() ? 'fa-pause' : 'fa-play'"></i>
                  </button>
                  <div class="overflow-hidden">
                    <p class="font-bold text-white truncate text-[11px]">{{ music.currentMusic()?.title || 'Harmonia Melody' }}</p>
                    <p class="text-[10px] text-slate-400 truncate">{{ music.currentMusic()?.artist || 'Harmonia Music' }}</p>
                  </div>
                </div>

                <div class="flex items-end gap-0.5 h-3 flex-shrink-0">
                  <span class="w-0.5 bg-amber-400 rounded-full" [ngClass]="music.isPlaying() ? 'h-3 animate-pulse' : 'h-1 opacity-40'"></span>
                  <span class="w-0.5 bg-amber-500 rounded-full" [ngClass]="music.isPlaying() ? 'h-3.5 animate-bounce' : 'h-1.5 opacity-40'"></span>
                  <span class="w-0.5 bg-amber-300 rounded-full" [ngClass]="music.isPlaying() ? 'h-2 animate-pulse' : 'h-1 opacity-40'"></span>
                </div>
              </div>
            </div>

            <div class="pt-4 border-t border-slate-800/80 mt-4 flex items-center justify-between text-xs">
              <span class="text-[11px] text-slate-400">Kho {{ music.playlist().length }} bài hát</span>
              <a routerLink="/admin/music" class="text-amber-400 hover:text-amber-300 font-bold flex items-center gap-1 transition-colors">
                <span>Tải & Đổi nhạc</span>
                <i class="fa-solid fa-arrow-right text-[10px]"></i>
              </a>
            </div>
          </div>

        </div>
      </div>

      <!-- RECENT ORDERS TABLE -->
      <div class="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl space-y-6">
        <div class="flex items-center justify-between">
          <div>
            <h2 class="text-lg font-bold text-white">Đơn Hàng Gần Đây</h2>
            <p class="text-xs text-slate-400 mt-0.5">Danh sách các đơn mua nhạc cụ mới nhất từ db.json</p>
          </div>
          <a routerLink="/admin/orders" class="text-xs text-amber-400 hover:text-amber-300 font-bold flex items-center gap-1.5 transition-colors">
            <span>Xem tất cả đơn hàng</span>
            <i class="fa-solid fa-arrow-right"></i>
          </a>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs text-slate-300">
            <thead class="bg-slate-950 text-slate-400 uppercase font-bold border-b border-slate-800">
              <tr>
                <th class="py-3 px-4">Mã Đơn</th>
                <th class="py-3 px-4">Khách Hàng</th>
                <th class="py-3 px-4">Số Điện Thoại</th>
                <th class="py-3 px-4">Tổng Tiền</th>
                <th class="py-3 px-4">Phương Thức</th>
                <th class="py-3 px-4">Trạng Thái</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-850">
              @for (order of recentOrders; track order.id) {
                <tr class="hover:bg-slate-850/50 transition-colors">
                  <td class="py-3 px-4 font-mono font-bold text-amber-400">{{ order.ma_don_hang || ('ORD-' + order.id) }}</td>
                  <td class="py-3 px-4 font-semibold text-white">{{ order.ten_nguoi_nhan }}</td>
                  <td class="py-3 px-4 text-slate-400">{{ order.sdt || order.dien_thoai_nguoi_nhan || 'N/A' }}</td>
                  <td class="py-3 px-4 font-bold text-white">{{ cart.formatPrice(order.tong_tien || order.tong_tien_cuoi_cung) }}</td>
                  <td class="py-3 px-4">{{ order.phuong_thuc_thanh_toan }}</td>
                  <td class="py-3 px-4">
                    <span class="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase bg-amber-500/10 text-amber-400 border border-amber-500/20">
                      {{ order.trang_thai || 'Chờ xử lý' }}
                    </span>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
        </div>
      </div>
    </div>
  `
})
export class AdminDashboardComponent implements OnInit {
  orderService = inject(OrderService);
  cart = inject(CartService);
  chatService = inject(ChatService);
  music = inject(MusicService);
  auth = inject(AuthService);
  http = inject(HttpClient);

  stats = signal<DashboardStats | null>(null);
  recentOrders: any[] = [];
  previewProducts = signal<Product[]>([]);
  previewCategories = signal<Category[]>([]);
  previewUsers = signal<User[]>([]);
  previewChatSession = signal<any | null>(null);

  ngOnInit(): void {
    // 1. Thống kê & Đơn hàng
    this.orderService.getStats().subscribe({
      next: (res) => {
        this.stats.set(res.stats);
        this.recentOrders = res.stats?.recentOrders || [];
      }
    });

    this.orderService.getOrders().subscribe({
      next: (res) => {
        if (res.orders && res.orders.length > 0) {
          this.recentOrders = res.orders.slice(0, 6);
        }
      }
    });

    // 2. Tải Sản phẩm xem trước
    this.http.get<{ success: boolean; products: Product[] }>('http://localhost:3000/api/products').subscribe({
      next: (res) => {
        if (res.success && res.products) {
          this.previewProducts.set(res.products);
        }
      },
      error: () => {}
    });

    // 3. Tải Danh mục xem trước
    this.http.get<{ success: boolean; categories: Category[] }>('http://localhost:3000/api/categories').subscribe({
      next: (res) => {
        if (res.success && res.categories) {
          this.previewCategories.set(res.categories.filter(c => c.id !== 'all'));
        }
      },
      error: () => {}
    });

    // 4. Tải Người dùng xem trước
    this.http.get<{ success: boolean; users: User[] }>('http://localhost:3000/api/users').subscribe({
      next: (res) => {
        if (res.success && res.users) {
          this.previewUsers.set(res.users);
        }
      },
      error: () => {}
    });

    // 5. Tải Chat Sessions xem trước
    this.chatService.getAllSessions().subscribe({
      next: (res: any) => {
        if (res.sessions && res.sessions.length > 0) {
          this.previewChatSession.set(res.sessions[0]);
        }
      },
      error: () => {}
    });
  }
}
