import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { OrderService } from '../../services/order.service';
import { CartService } from '../../services/cart.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-user-orders',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <!-- Header Banner -->
    <div class="bg-slate-950 border-b border-slate-800 py-8">
      <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex items-center gap-2 text-xs text-amber-500 font-bold uppercase tracking-wider mb-1">
          <a routerLink="/" class="hover:underline">Trang Chủ</a> / 
          <a routerLink="/tai-khoan" class="hover:underline">Tài Khoản</a> / Lịch Sử Mua Hàng
        </div>
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 class="text-3xl font-black text-white font-display">Lịch Sử Mua Hàng Của Tôi</h1>
            <p class="text-xs text-slate-400 mt-1">Theo dõi quá trình vận chuyển, kiểm tra hóa đơn và quản lý các đơn đặt nhạc cụ</p>
          </div>
          <div class="flex items-center gap-3">
            <button
              (click)="loadUserOrders()"
              class="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-200 font-semibold text-xs flex items-center gap-2 border border-slate-700 transition cursor-pointer"
            >
              <i class="fa-solid fa-arrows-rotate" [class.fa-spin]="isLoading()"></i> Làm Mới
            </button>
            <a
              routerLink="/san-pham"
              class="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-2 transition shadow-md shadow-amber-500/20"
            >
              <i class="fa-solid fa-guitar"></i> Mua Thêm Nhạc Cụ
            </a>
          </div>
        </div>
      </div>
    </div>

    <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">

      <!-- Navigation Tabs (Tài Khoản vs Lịch Sử Đơn vs Đổi Mật Khẩu) -->
      <div class="flex border-b border-slate-800 gap-4 text-sm font-semibold overflow-x-auto">
        <a routerLink="/tai-khoan" class="py-3 px-4 text-slate-400 hover:text-white transition-colors whitespace-nowrap flex items-center gap-2">
          <i class="fa-solid fa-user-pen text-xs"></i> Thông Tin Cá Nhân
        </a>
        <a routerLink="/lich-su-don-hang" class="py-3 px-4 text-amber-400 border-b-2 border-amber-500 whitespace-nowrap flex items-center gap-2">
          <i class="fa-solid fa-clock-rotate-left text-xs"></i> Lịch Sử Đơn Hàng ({{ orders.length }})
        </a>
        <a routerLink="/doi-mat-khau" class="py-3 px-4 text-slate-400 hover:text-white transition-colors whitespace-nowrap flex items-center gap-2">
          <i class="fa-solid fa-key text-xs"></i> Đổi Mật Khẩu
        </a>
      </div>

      <!-- User Not Logged In Warning -->
      @if (!auth.isLoggedIn()) {
        <div class="p-8 rounded-3xl bg-slate-900 border border-slate-800 text-center max-w-lg mx-auto space-y-4 my-10">
          <div class="w-16 h-16 rounded-full bg-amber-500/10 text-amber-400 flex items-center justify-center text-2xl mx-auto">
            <i class="fa-solid fa-user-lock"></i>
          </div>
          <h2 class="text-xl font-bold text-white">Bạn chưa đăng nhập</h2>
          <p class="text-xs text-slate-400 leading-relaxed">
            Vui lòng đăng nhập vào tài khoản của bạn để xem và quản lý danh sách các đơn hàng nhạc cụ đã đặt tại Harmonia.
          </p>
          <div class="pt-2">
            <a
              routerLink="/dang-nhap"
              class="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition shadow-lg shadow-amber-500/20"
            >
              <i class="fa-solid fa-arrow-right-to-bracket"></i> Đăng Nhập Ngay
            </a>
          </div>
        </div>
      } @else {

        <!-- Notification Alert -->
        @if (alertMessage()) {
          <div class="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center justify-between animate-in fade-in">
            <div class="flex items-center gap-2.5">
              <i class="fa-solid fa-circle-check text-emerald-400"></i>
              <span>{{ alertMessage() }}</span>
            </div>
            <button (click)="alertMessage.set('')" class="text-emerald-400 hover:text-emerald-200">
              <i class="fa-solid fa-xmark"></i>
            </button>
          </div>
        }

        <!-- 4 KPI SUMMARY METRICS -->
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div class="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
            <span class="text-xs text-slate-400 font-semibold uppercase">Tổng Số Đơn Đặt</span>
            <div class="text-2xl font-black text-white font-display">{{ orders.length }}</div>
            <span class="text-[11px] text-blue-400 flex items-center gap-1">
              <i class="fa-solid fa-receipt"></i> Tất cả các lần mua
            </span>
          </div>

          <div class="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
            <span class="text-xs text-slate-400 font-semibold uppercase">Đang Vận Chuyển</span>
            <div class="text-2xl font-black text-amber-400 font-display">{{ countShippingOrders() }}</div>
            <span class="text-[11px] text-amber-300 flex items-center gap-1">
              <i class="fa-solid fa-truck-fast"></i> Đang trên đường tới bạn
            </span>
          </div>

          <div class="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
            <span class="text-xs text-slate-400 font-semibold uppercase">Giao Thành Công</span>
            <div class="text-2xl font-black text-emerald-400 font-display">{{ countDeliveredOrders() }}</div>
            <span class="text-[11px] text-emerald-400 flex items-center gap-1">
              <i class="fa-solid fa-circle-check"></i> Đã nhận và nghiệm thu
            </span>
          </div>

          <div class="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
            <span class="text-xs text-slate-400 font-semibold uppercase">Tổng Chi Tiêu</span>
            <div class="text-xl sm:text-2xl font-black text-white font-display truncate">
              {{ cart.formatPrice(calculateTotalSpent()) }}
            </div>
            <span class="text-[11px] text-purple-400 flex items-center gap-1">
              <i class="fa-solid fa-coins"></i> Tích lũy điểm VIP
            </span>
          </div>
        </div>

        <!-- FILTER TOOLBAR -->
        <div class="bg-slate-900 border border-slate-800 rounded-3xl p-4 sm:p-6 space-y-4">
          <!-- Status Tabs -->
          <div class="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
            <button
              (click)="selectedStatusFilter = 'all'"
              class="px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap cursor-pointer"
              [ngClass]="selectedStatusFilter === 'all' ? 'bg-amber-500 text-slate-950 shadow-md' : 'bg-slate-800 text-slate-300 hover:bg-slate-750'"
            >
              Tất Cả ({{ orders.length }})
            </button>
            <button
              (click)="selectedStatusFilter = 'Chờ xử lý'"
              class="px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap cursor-pointer"
              [ngClass]="selectedStatusFilter === 'Chờ xử lý' ? 'bg-amber-500 text-slate-950 shadow-md' : 'bg-slate-800 text-slate-300 hover:bg-slate-750'"
            >
              Chờ Xử Lý
            </button>
            <button
              (click)="selectedStatusFilter = 'Đang chuẩn bị'"
              class="px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap cursor-pointer"
              [ngClass]="selectedStatusFilter === 'Đang chuẩn bị' ? 'bg-amber-500 text-slate-950 shadow-md' : 'bg-slate-800 text-slate-300 hover:bg-slate-750'"
            >
              Đang Chuẩn Bị
            </button>
            <button
              (click)="selectedStatusFilter = 'Đang giao hàng'"
              class="px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap cursor-pointer"
              [ngClass]="selectedStatusFilter === 'Đang giao hàng' ? 'bg-amber-500 text-slate-950 shadow-md' : 'bg-slate-800 text-slate-300 hover:bg-slate-750'"
            >
              Đang Giao Hàng
            </button>
            <button
              (click)="selectedStatusFilter = 'Đã giao hàng'"
              class="px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap cursor-pointer"
              [ngClass]="selectedStatusFilter === 'Đã giao hàng' ? 'bg-amber-500 text-slate-950 shadow-md' : 'bg-slate-800 text-slate-300 hover:bg-slate-750'"
            >
              Đã Giao Hàng
            </button>
            <button
              (click)="selectedStatusFilter = 'Đã hủy'"
              class="px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap cursor-pointer"
              [ngClass]="selectedStatusFilter === 'Đã hủy' ? 'bg-amber-500 text-slate-950 shadow-md' : 'bg-slate-800 text-slate-300 hover:bg-slate-750'"
            >
              Đã Hủy
            </button>
          </div>

          <!-- Search Query Input -->
          <div class="relative">
            <i class="fa-solid fa-magnifying-glass absolute left-4 top-3 text-slate-500 text-xs"></i>
            <input
              type="text"
              [(ngModel)]="searchQuery"
              placeholder="Tìm theo mã đơn (ORD-...) hoặc tên nhạc cụ..."
              class="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
            />
          </div>
        </div>

        <!-- ORDERS LIST -->
        @if (isLoading()) {
          <div class="py-16 text-center space-y-3">
            <i class="fa-solid fa-spinner fa-spin text-3xl text-amber-500"></i>
            <p class="text-xs text-slate-400">Đang đồng bộ đơn hàng từ hệ thống...</p>
          </div>
        } @else if (filteredOrders().length === 0) {
          <!-- Empty State -->
          <div class="p-12 rounded-3xl bg-slate-900 border border-slate-800 text-center max-w-lg mx-auto space-y-4 my-6">
            <div class="w-16 h-16 rounded-full bg-slate-800 text-slate-500 flex items-center justify-center text-2xl mx-auto">
              <i class="fa-solid fa-box-open"></i>
            </div>
            <h3 class="text-base font-bold text-white">Chưa tìm thấy đơn hàng nào</h3>
            <p class="text-xs text-slate-400 leading-relaxed">
              @if (orders.length === 0) {
                Bạn chưa thực hiện đơn đặt mua nhạc cụ nào trên Harmonia Store. Hãy chọn cho mình cây đàn ưng ý ngay hôm nay!
              } @else {
                Không có đơn hàng nào khớp với bộ lọc "{{ selectedStatusFilter }}".
              }
            </p>
            <div class="pt-2">
              @if (orders.length === 0) {
                <a
                  routerLink="/san-pham"
                  class="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition shadow-lg shadow-amber-500/20"
                >
                  <i class="fa-solid fa-guitar"></i> Khám Phá Nhạc Cụ Ngay
                </a>
              } @else {
                <button
                  (click)="resetFilter()"
                  class="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-200 font-semibold text-xs border border-slate-700"
                >
                  Xóa bộ lọc tìm kiếm
                </button>
              }
            </div>
          </div>
        } @else {
          <!-- List of Order Cards -->
          <div class="space-y-6">
            @for (order of filteredOrders(); track order.id) {
              <div class="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-xl hover:border-slate-700 transition">
                
                <!-- Card Header -->
                <div class="bg-slate-950/80 px-6 py-4 border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-4">
                  <div class="flex items-center gap-3">
                    <span class="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center text-sm font-black">
                      <i class="fa-solid fa-receipt"></i>
                    </span>
                    <div>
                      <div class="flex items-center gap-2">
                        <span class="font-mono font-bold text-white text-sm">#{{ order.ma_don_hang || ('ORD-' + order.id) }}</span>
                        <span class="text-xs text-slate-500">•</span>
                        <span class="text-xs text-slate-400">{{ formatDate(order.ngay_tao) }}</span>
                      </div>
                      <p class="text-[11px] text-slate-400 mt-0.5">Người nhận: <strong class="text-slate-300">{{ order.ten_nguoi_nhan }}</strong> ({{ order.sdt }})</p>
                    </div>
                  </div>

                  <!-- Badges: Shipping & Payment Status -->
                  <div class="flex items-center gap-2 flex-wrap">
                    <span
                      class="px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider border"
                      [ngClass]="getStatusBadgeClass(order.trang_thai)"
                    >
                      <i class="fa-solid" [ngClass]="getStatusIcon(order.trang_thai)"></i>
                      {{ order.trang_thai || 'Chờ xử lý' }}
                    </span>

                    <span
                      class="px-3 py-1 rounded-full text-[11px] font-semibold border"
                      [ngClass]="getPaymentBadgeClass(order.phuong_thuc_thanh_toan)"
                    >
                      {{ order.phuong_thuc_thanh_toan || 'COD' }}
                    </span>
                  </div>
                </div>

                <!-- Card Body: Products in order -->
                <div class="p-6 divide-y divide-slate-850">
                  @if (order.items && order.items.length > 0) {
                    @for (item of order.items; track item.id || item.id_san_pham) {
                      <div class="py-3 first:pt-0 last:pb-0 flex items-center gap-4">
                        <div class="w-16 h-16 rounded-2xl bg-slate-850 p-1.5 flex-shrink-0 flex items-center justify-center border border-slate-800">
                          <img
                            [src]="item.hinh_anh || item.image || '/images/products/yamaha-c40-classic.jpg'"
                            [alt]="item.ten_san_pham || item.name"
                            class="max-h-full max-w-full object-contain"
                            (error)="onImgError($event)"
                          />
                        </div>
                        <div class="flex-1 min-w-0">
                          <h4 class="text-sm font-bold text-white truncate">{{ item.ten_san_pham || item.name }}</h4>
                          <p class="text-xs text-slate-400 mt-0.5">
                            Đơn giá: <span class="font-mono text-slate-300">{{ cart.formatPrice(item.gia || item.price) }}</span>
                            <span class="mx-1 text-slate-600">x</span>
                            <span class="font-bold text-amber-400">{{ item.so_luong || item.quantity || 1 }}</span>
                          </p>
                        </div>
                        <div class="text-right">
                          <div class="font-bold text-sm text-white font-mono">
                            {{ cart.formatPrice((item.gia || item.price) * (item.so_luong || item.quantity || 1)) }}
                          </div>
                        </div>
                      </div>
                    }
                  } @else {
                    <div class="py-4 text-xs text-slate-400 flex items-center justify-between">
                      <span>Đơn hàng nhạc cụ trọn gói tiêu chuẩn</span>
                      <button (click)="openDetail(order)" class="text-amber-400 hover:underline">Xem chi tiết sản phẩm</button>
                    </div>
                  }
                </div>

                <!-- Card Delivery Address Info -->
                <div class="px-6 py-3 bg-slate-950/40 border-t border-slate-850 text-xs text-slate-400 flex items-start gap-2">
                  <i class="fa-solid fa-location-dot text-amber-500 mt-0.5"></i>
                  <div>
                    <span class="text-slate-300">Địa chỉ giao hàng:</span> {{ order.dia_chi }}
                    @if (order.ghi_chu) {
                      <span class="text-slate-500 block text-[11px] mt-0.5">Ghi chú: "{{ order.ghi_chu }}"</span>
                    }
                  </div>
                </div>

                <!-- Card Footer: Total & Action Buttons -->
                <div class="px-6 py-4 bg-slate-950 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div class="flex items-baseline gap-2">
                    <span class="text-xs text-slate-400">Tổng thanh toán:</span>
                    <strong class="text-xl font-black text-amber-400 font-display">
                      {{ cart.formatPrice(order.tong_tien || order.tong_tien_cuoi_cung) }}
                    </strong>
                    <span class="text-[10px] text-emerald-400 font-medium">
                      ({{ order.trang_thai_thanh_toan || 'Thanh toán khi nhận' }})
                    </span>
                  </div>

                  <!-- Actions -->
                  <div class="flex items-center gap-2.5 flex-wrap">
                    <!-- Re-order button -->
                    <button
                      (click)="reorderItems(order)"
                      class="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-200 font-bold text-xs flex items-center gap-1.5 transition border border-slate-700 cursor-pointer"
                      title="Thêm các sản phẩm của đơn này vào giỏ hàng"
                    >
                      <i class="fa-solid fa-cart-plus text-amber-400"></i> Mua Lại
                    </button>

                    <!-- View Invoice Modal -->
                    <button
                      (click)="openDetail(order)"
                      class="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-200 font-bold text-xs flex items-center gap-1.5 transition border border-slate-700 cursor-pointer"
                    >
                      <i class="fa-solid fa-file-invoice text-blue-400"></i> Xem Hóa Đơn
                    </button>

                    <!-- Cancel Order (Only if 'Chờ xử lý') -->
                    @if (!order.trang_thai || order.trang_thai === 'Chờ xử lý') {
                      <button
                        (click)="cancelUserOrder(order)"
                        class="px-4 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 font-bold text-xs flex items-center gap-1.5 transition border border-rose-500/30 cursor-pointer"
                      >
                        <i class="fa-solid fa-ban"></i> Hủy Đơn
                      </button>
                    }
                  </div>
                </div>

              </div>
            }
          </div>
        }

      }

    </div>

    <!-- ORDER DETAIL & INVOICE MODAL -->
    @if (selectedOrder()) {
      <div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
        <div class="bg-slate-900 border border-slate-800 rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl flex flex-col">
          
          <!-- Modal Header -->
          <div class="p-6 border-b border-slate-800 flex items-center justify-between sticky top-0 bg-slate-900 z-10">
            <div>
              <span class="text-xs text-amber-500 font-bold uppercase tracking-wider block">Hóa Đơn Mua Nhạc Cụ</span>
              <h3 class="text-xl font-black text-white font-display">
                Đơn Hàng #{{ selectedOrder().ma_don_hang || selectedOrder().id }}
              </h3>
            </div>
            <button (click)="closeDetail()" class="text-slate-400 hover:text-white p-2 rounded-xl bg-slate-800">
              <i class="fa-solid fa-xmark text-lg"></i>
            </button>
          </div>

          <!-- Modal Content -->
          <div class="p-6 space-y-6">

            <!-- Customer & Delivery Info Grid -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs bg-slate-950 p-4 rounded-2xl border border-slate-800">
              <div class="space-y-1.5">
                <p class="text-slate-400 uppercase text-[10px] font-bold tracking-wider">Thông Tin Người Nhận</p>
                <p class="font-bold text-white text-sm">{{ selectedOrder().ten_nguoi_nhan }}</p>
                <p class="text-slate-300"><i class="fa-solid fa-phone text-amber-500 mr-1"></i> {{ selectedOrder().sdt || selectedOrder().dien_thoai_nguoi_nhan }}</p>
                @if (selectedOrder().email) {
                  <p class="text-slate-300"><i class="fa-solid fa-envelope text-amber-500 mr-1"></i> {{ selectedOrder().email }}</p>
                }
              </div>
              <div class="space-y-1.5">
                <p class="text-slate-400 uppercase text-[10px] font-bold tracking-wider">Địa Chỉ & Phương Thức</p>
                <p class="text-slate-200 leading-relaxed"><i class="fa-solid fa-location-dot text-amber-500 mr-1"></i> {{ selectedOrder().dia_chi }}</p>
                <p class="text-amber-400 font-medium">PT Thanh toán: {{ selectedOrder().phuong_thuc_thanh_toan }}</p>
                <p class="text-slate-400">Trạng thái: <strong class="text-white">{{ selectedOrder().trang_thai }}</strong></p>
              </div>
            </div>

            <!-- Items Table in Modal -->
            <div class="space-y-3">
              <h4 class="font-bold text-white text-xs uppercase tracking-wider">Chi Tiết Nhạc Cụ Trong Đơn</h4>
              <div class="border border-slate-800 rounded-2xl overflow-hidden">
                <table class="w-full text-left text-xs text-slate-300">
                  <thead class="bg-slate-950 text-slate-400 uppercase font-bold border-b border-slate-800">
                    <tr>
                      <th class="py-3 px-3">Nhạc Cụ</th>
                      <th class="py-3 px-3 text-center">Đơn Giá</th>
                      <th class="py-3 px-3 text-center">SL</th>
                      <th class="py-3 px-3 text-right">Thành Tiền</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-slate-850">
                    @if (selectedOrder().items && selectedOrder().items.length > 0) {
                      @for (item of selectedOrder().items; track item.id || item.id_san_pham) {
                        <tr>
                          <td class="py-3 px-3">
                            <div class="font-semibold text-white">{{ item.ten_san_pham || item.name }}</div>
                          </td>
                          <td class="py-3 px-3 text-center font-mono text-slate-300">
                            {{ cart.formatPrice(item.gia || item.price) }}
                          </td>
                          <td class="py-3 px-3 text-center font-bold text-amber-400">
                            x{{ item.so_luong || item.quantity || 1 }}
                          </td>
                          <td class="py-3 px-3 text-right font-bold text-white font-mono">
                            {{ cart.formatPrice((item.gia || item.price) * (item.so_luong || item.quantity || 1)) }}
                          </td>
                        </tr>
                      }
                    } @else {
                      <tr>
                        <td colspan="4" class="p-4 text-center text-slate-400">Đơn hàng nhạc cụ tiêu chuẩn</td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            </div>

            <!-- Total Price Calculation Breakdown -->
            <div class="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-2 text-xs">
              <div class="flex justify-between text-slate-400">
                <span>Tạm tính tiền hàng:</span>
                <span class="text-white">{{ cart.formatPrice(selectedOrder().tam_tinh || selectedOrder().tong_tien) }}</span>
              </div>
              <div class="flex justify-between text-slate-400">
                <span>Phí vận chuyển bảo hiểm:</span>
                <span class="text-emerald-400 font-semibold">Miễn phí toàn quốc</span>
              </div>
              @if (selectedOrder().giam_gia) {
                <div class="flex justify-between text-rose-400">
                  <span>Khuyến mãi giảm giá:</span>
                  <span>- {{ cart.formatPrice(selectedOrder().giam_gia) }}</span>
                </div>
              }
              <div class="flex justify-between items-baseline pt-2 border-t border-slate-850 text-sm">
                <span class="font-bold text-white">Tổng cộng thanh toán:</span>
                <strong class="text-xl font-black text-amber-400 font-display">
                  {{ cart.formatPrice(selectedOrder().tong_tien || selectedOrder().tong_tien_cuoi_cung) }}
                </strong>
              </div>
            </div>

            <!-- QR Payment & Confirm Payment in Modal -->
            @if (selectedOrder().phuong_thuc_thanh_toan === 'VIETQR' || selectedOrder().phuong_thuc_thanh_toan === 'VietQR' || selectedOrder().phuong_thuc_thanh_toan === 'MOMO' || selectedOrder().phuong_thuc_thanh_toan === 'MoMo') {
              <div class="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-4">
                <div class="flex items-center justify-between border-b border-slate-850 pb-2">
                  <h4 class="font-bold text-xs uppercase tracking-wider flex items-center gap-2" [ngClass]="selectedOrder().phuong_thuc_thanh_toan?.toUpperCase() === 'VIETQR' ? 'text-blue-400' : 'text-pink-400'">
                    <i class="fa-solid fa-qrcode"></i>
                    <span>Mã QR Thanh Toán ({{ selectedOrder().phuong_thuc_thanh_toan }})</span>
                  </h4>
                  <span class="text-[11px] font-bold text-emerald-400">
                    {{ selectedOrder().trang_thai_thanh_toan }}
                  </span>
                </div>

                <div class="flex flex-col sm:flex-row items-center gap-4">
                  <div class="bg-white p-2.5 rounded-2xl shadow-xl border shrink-0" [ngClass]="selectedOrder().phuong_thuc_thanh_toan?.toUpperCase() === 'VIETQR' ? 'border-blue-500/30' : 'border-pink-500/30'">
                    @if (selectedOrder().phuong_thuc_thanh_toan?.toUpperCase() === 'VIETQR') {
                      <img [src]="getVietQRUrl(selectedOrder().tong_tien, selectedOrder().ma_don_hang)" alt="VietQR" class="w-32 h-32 object-contain" />
                    } @else {
                      <img [src]="getMoMoQRUrl(selectedOrder().tong_tien, selectedOrder().ma_don_hang)" alt="MoMo QR" class="w-32 h-32 object-contain" />
                    }
                  </div>
                  <div class="text-xs space-y-1.5 flex-1 w-full text-slate-300">
                    <p>Số tiền chính xác: <strong class="text-rose-400 font-bold text-sm">{{ cart.formatPrice(selectedOrder().tong_tien) }}</strong></p>
                    <p>Nội dung chuyển khoản: <strong class="text-amber-300 font-mono">{{ selectedOrder().ma_don_hang }}</strong></p>
                    @if (selectedOrder().phuong_thuc_thanh_toan?.toUpperCase() === 'VIETQR') {
                      <p>Ngân hàng: <strong class="text-white">MBBank</strong> - STK: <strong class="text-amber-400 font-mono">0901686868</strong></p>
                    } @else {
                      <p>Ví nhận tiền: <strong class="text-white">MoMo</strong> - SĐT: <strong class="text-pink-400 font-mono">0901 686 868</strong></p>
                    }
                  </div>
                </div>

                <!-- Form gửi xác nhận -->
                @if (!selectedOrder().trang_thai_thanh_toan?.includes('Đã xác nhận') && !selectedOrder().trang_thai_thanh_toan?.includes('Đã thanh toán')) {
                  <div class="pt-3 border-t border-slate-850 space-y-2">
                    <div class="flex items-center justify-between text-[11px] text-slate-400">
                      <span>Bạn đã chuyển tiền qua app? Bấm nút gửi để xác nhận với cửa hàng:</span>
                    </div>
                    <div class="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        [(ngModel)]="transactionCodeModal"
                        placeholder="Mã giao dịch chuyển khoản (Tùy chọn)..."
                        class="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                      />
                      <button
                        (click)="confirmPaymentModal(selectedOrder())"
                        [disabled]="isConfirmingPayment()"
                        class="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 transition disabled:opacity-50 cursor-pointer shrink-0"
                      >
                        @if (isConfirmingPayment()) {
                          <i class="fa-solid fa-spinner fa-spin"></i> Đang gửi...
                        } @else {
                          <i class="fa-solid fa-paper-plane"></i> Gửi Xác Nhận Đã Chuyển Tiền
                        }
                      </button>
                    </div>
                  </div>
                } @else {
                  <div class="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs flex items-center gap-2">
                    <i class="fa-solid fa-circle-check text-emerald-400"></i>
                    <span>Đã gửi xác nhận chuyển tiền. Bộ phận kho đang kiểm tra và chuẩn bị giao hàng!</span>
                  </div>
                }
              </div>
            }

          </div>

          <!-- Modal Actions Footer -->
          <div class="p-6 bg-slate-950 border-t border-slate-800 flex items-center justify-between">
            <button
              (click)="printInvoice()"
              class="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-200 font-semibold text-xs flex items-center gap-2 cursor-pointer"
            >
              <i class="fa-solid fa-print"></i> In Hóa Đơn
            </button>
            <div class="flex items-center gap-3">
              <button
                (click)="closeDetail()"
                class="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-300 font-semibold text-xs cursor-pointer"
              >
                Đóng
              </button>
            </div>
          </div>

        </div>
      </div>
    }
  `
})
export class UserOrdersComponent implements OnInit {
  orderService = inject(OrderService);
  cart = inject(CartService);
  auth = inject(AuthService);
  router = inject(Router);

  orders: any[] = [];
  selectedStatusFilter = 'all';
  searchQuery = '';
  isLoading = signal(false);
  alertMessage = signal('');
  selectedOrder = signal<any>(null);

  ngOnInit(): void {
    if (this.auth.isLoggedIn()) {
      this.loadUserOrders();
    }
  }

  loadUserOrders(): void {
    const user = this.auth.currentUser();
    if (!user) return;

    this.isLoading.set(true);
    this.orderService.getUserOrders({
      userId: user.id,
      email: user.email,
      phone: user.phone
    }).subscribe({
      next: (res) => {
        this.orders = res.orders || [];
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false)
    });
  }

  filteredOrders(): any[] {
    return this.orders.filter(order => {
      // 1. Status Filter
      if (this.selectedStatusFilter !== 'all') {
        const st = order.trang_thai || 'Chờ xử lý';
        if (st !== this.selectedStatusFilter) return false;
      }

      // 2. Search Query Filter
      if (this.searchQuery.trim()) {
        const q = this.searchQuery.trim().toLowerCase();
        const code = (order.ma_don_hang || `ORD-${order.id}`).toLowerCase();
        const hasItem = (order.items || []).some((item: any) => 
          (item.ten_san_pham || item.name || '').toLowerCase().includes(q)
        );
        if (!code.includes(q) && !hasItem) return false;
      }

      return true;
    });
  }

  resetFilter(): void {
    this.selectedStatusFilter = 'all';
    this.searchQuery = '';
  }

  calculateTotalSpent(): number {
    return this.orders
      .filter(o => o.trang_thai !== 'Đã hủy')
      .reduce((sum, o) => sum + Number(o.tong_tien || o.tong_tien_cuoi_cung || 0), 0);
  }

  countShippingOrders(): number {
    return this.orders.filter(o => o.trang_thai === 'Đang giao hàng' || o.trang_thai === 'Đang chuẩn bị').length;
  }

  countDeliveredOrders(): number {
    return this.orders.filter(o => o.trang_thai === 'Đã giao hàng' || o.trang_thai === 'delivered').length;
  }

  cancelUserOrder(order: any): void {
    if (confirm(`Bạn có chắc chắn muốn hủy đơn hàng #${order.ma_don_hang || order.id}?`)) {
      this.orderService.cancelOrder(order.id, 'Khách hàng tự hủy đơn trên trang cá nhân').subscribe({
        next: () => {
          order.trang_thai = 'Đã hủy';
          this.alertMessage.set(`Đã hủy đơn hàng #${order.ma_don_hang || order.id} thành công.`);
          this.loadUserOrders();
        }
      });
    }
  }

  reorderItems(order: any): void {
    if (order.items && order.items.length > 0) {
      order.items.forEach((item: any) => {
        this.cart.addToCart({
          id: item.id_san_pham || item.id,
          name: item.ten_san_pham || item.name,
          price: item.gia || item.price,
          image: item.hinh_anh || item.image || '/images/products/yamaha-c40-classic.jpg',
          category: 'Nhạc cụ',
          categorySlug: 'nhac-cu',
          brand: 'Harmonia',
          rating: 5,
          reviews: 1,
          slug: '',
          description: '',
          inStock: true
        }, item.so_luong || item.quantity || 1);
      });
      this.router.navigateByUrl('/gio-hang');
    } else {
      this.router.navigateByUrl('/san-pham');
    }
  }

  openDetail(order: any): void {
    this.selectedOrder.set(order);
    if (!order.items || order.items.length === 0) {
      this.orderService.getOrderById(order.id).subscribe({
        next: (res) => {
          if (res.order) {
            this.selectedOrder.set(res.order);
            const idx = this.orders.findIndex(o => o.id === order.id);
            if (idx !== -1) {
              this.orders[idx] = { ...this.orders[idx], ...res.order };
            }
          }
        }
      });
    }
  }

  closeDetail(): void {
    this.selectedOrder.set(null);
  }

  printInvoice(): void {
    window.print();
  }

  formatDate(dateStr?: string): string {
    if (!dateStr) return 'Mới đặt';
    try {
      const d = new Date(dateStr);
      return isNaN(d.getTime()) ? dateStr : d.toLocaleDateString('vi-VN') + ' ' + d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
    } catch {
      return dateStr;
    }
  }

  getStatusBadgeClass(status?: string): string {
    switch (status) {
      case 'Đã giao hàng': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
      case 'Đang giao hàng': return 'bg-blue-500/10 text-blue-400 border-blue-500/30';
      case 'Đang chuẩn bị': return 'bg-purple-500/10 text-purple-400 border-purple-500/30';
      case 'Đã hủy': return 'bg-rose-500/10 text-rose-400 border-rose-500/30';
      case 'Chờ xử lý':
      default:
        return 'bg-amber-500/10 text-amber-400 border-amber-500/30';
    }
  }

  getStatusIcon(status?: string): string {
    switch (status) {
      case 'Đã giao hàng': return 'fa-circle-check';
      case 'Đang giao hàng': return 'fa-truck-fast';
      case 'Đang chuẩn bị': return 'fa-boxes-packing';
      case 'Đã hủy': return 'fa-circle-xmark';
      case 'Chờ xử lý':
      default:
        return 'fa-clock';
    }
  }

  getPaymentBadgeClass(method?: string): string {
    switch (method?.toUpperCase()) {
      case 'VIETQR': return 'bg-blue-500/10 text-blue-400 border-blue-500/30';
      case 'MOMO': return 'bg-pink-500/10 text-pink-400 border-pink-500/30';
      case 'VISA': return 'bg-amber-500/10 text-amber-400 border-amber-500/30';
      case 'INSTALLMENT': return 'bg-purple-500/10 text-purple-400 border-purple-500/30';
      case 'COD':
      default:
        return 'bg-slate-800 text-slate-300 border-slate-700';
    }
  }

  onImgError(event: any): void {
    event.target.src = '/images/products/yamaha-c40-classic.jpg';
  }

  getVietQRUrl(amount: number, memo: string): string {
    const validAmount = Math.round(Number(amount) || 0);
    const validMemo = encodeURIComponent(memo || 'HARMONIA STORE');
    return `https://img.vietqr.io/image/MB-0901686868-compact2.png?amount=${validAmount}&addInfo=${validMemo}&accountName=HARMONIA%20MUSIC%20STORE`;
  }

  getMoMoQRUrl(amount: number, memo: string): string {
    const validAmount = Math.round(Number(amount) || 0);
    const validMemo = memo || 'HARMONIA STORE';
    const momoData = `2|99|0901686868|HARMONIA MUSIC STORE|contact@harmonia.vn|0|0|${validAmount}|${validMemo}|transfer_myqr`;
    return `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(momoData)}`;
  }

  transactionCodeModal = '';
  isConfirmingPayment = signal(false);

  confirmPaymentModal(order: any): void {
    if (!order || !order.id) return;
    this.isConfirmingPayment.set(true);

    this.orderService.confirmPayment(order.id, {
      transactionCode: this.transactionCodeModal.trim() || undefined,
      notes: `Khách hàng xác nhận đã chuyển khoản cho đơn hàng #${order.ma_don_hang || order.id}.`
    }).subscribe({
      next: (res) => {
        this.isConfirmingPayment.set(false);
        this.transactionCodeModal = '';
        order.trang_thai_thanh_toan = res.order?.trang_thai_thanh_toan || 'Đã xác nhận chuyển tiền (Chờ đối soát)';
        order.trang_thai = res.order?.trang_thai || 'Đang chuẩn bị';
        this.alertMessage.set(`Đã gửi xác nhận chuyển tiền cho đơn #${order.ma_don_hang || order.id}!`);
        this.loadUserOrders();
      },
      error: () => {
        this.isConfirmingPayment.set(false);
      }
    });
  }
}
