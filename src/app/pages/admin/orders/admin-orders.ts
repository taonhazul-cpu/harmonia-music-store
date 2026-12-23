import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { OrderService } from '../../../services/order.service';
import { CartService } from '../../../services/cart.service';
import { AdminSidebarComponent } from '../../../components/admin-sidebar/admin-sidebar';

@Component({
  selector: 'app-admin-orders',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, AdminSidebarComponent],
  template: `
    <div class="bg-slate-950 border-b border-slate-800 py-6 sm:py-8">
      <div class="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div class="flex items-center gap-2 text-xs text-amber-500 font-bold uppercase tracking-wider mb-1">
            <a routerLink="/admin" class="hover:underline">Quản Trị</a> / Quản Lý Đơn Hàng
          </div>
          <h1 class="text-2xl sm:text-3xl font-black text-white font-display">Danh Sách Đơn Hàng Nhạc Cụ ({{ orders.length }})</h1>
          <p class="text-xs text-slate-400 mt-1">Quản lý trạng thái xử lý, vận chuyển và đối soát doanh thu từ db.json</p>
        </div>
        <div class="flex items-center gap-3">
          <button (click)="loadOrders()" class="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-200 font-bold text-xs flex items-center gap-2 transition border border-slate-700">
            <i class="fa-solid fa-arrows-rotate" [class.fa-spin]="isLoading()"></i> Đồng Bộ Đơn Hàng
          </button>
        </div>
      </div>
    </div>

    <div class="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div class="flex flex-col lg:flex-row gap-6 items-start">

        <!-- Thanh menu dọc bên trái -->
        <app-admin-sidebar></app-admin-sidebar>

        <!-- Nội dung chính bên phải -->
        <div class="flex-1 min-w-0 w-full space-y-6">

      <!-- KPI METRIC CARDS -->
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-6">
        <div class="p-4 sm:p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
          <span class="text-xs text-slate-400 font-semibold uppercase">Tổng Số Đơn Hàng</span>
          <div class="text-2xl font-black text-white font-display">{{ orders.length }}</div>
          <span class="text-[11px] text-blue-400 flex items-center gap-1">
            <i class="fa-solid fa-receipt"></i> Tất cả các đơn
          </span>
        </div>
        <div class="p-4 sm:p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
          <span class="text-xs text-slate-400 font-semibold uppercase">Doanh Thu Đơn Hàng</span>
          <div class="text-xl sm:text-2xl font-black text-amber-400 font-display">{{ cart.formatPrice(calculateTotalRevenue()) }}</div>
          <span class="text-[11px] text-emerald-400 flex items-center gap-1">
            <i class="fa-solid fa-coins"></i> Tổng giá trị đơn
          </span>
        </div>
        <div class="p-4 sm:p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
          <span class="text-xs text-slate-400 font-semibold uppercase">Đơn Chờ Xử Lý</span>
          <div class="text-2xl font-black text-amber-500 font-display">{{ countPendingOrders() }}</div>
          <span class="text-[11px] text-amber-400/80 flex items-center gap-1">
            <i class="fa-solid fa-clock"></i> Cần xác nhận
          </span>
        </div>
        <div class="p-4 sm:p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
          <span class="text-xs text-slate-400 font-semibold uppercase">Giao Thành Công</span>
          <div class="text-2xl font-black text-emerald-400 font-display">{{ countDeliveredOrders() }}</div>
          <span class="text-[11px] text-emerald-400/80 flex items-center gap-1">
            <i class="fa-solid fa-circle-check"></i> Đã hoàn tất
          </span>
        </div>
      </div>

      <!-- Toolbar: Search & Filter -->
      <div class="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 space-y-4">
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <!-- Search input -->
          <div class="relative sm:col-span-2">
            <input
              type="text"
              [(ngModel)]="searchQuery"
              (ngModelChange)="onFilterChange()"
              placeholder="Tìm theo mã đơn (ORD-...), tên khách, số điện thoại..."
              class="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 pl-10 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-amber-500"
            />
            <i class="fa-solid fa-magnifying-glass absolute left-3.5 top-3 text-slate-400 text-xs"></i>
          </div>

          <!-- Status Filter -->
          <div>
            <select
              [(ngModel)]="statusFilter"
              (ngModelChange)="onFilterChange()"
              class="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500"
            >
              <option value="all">-- Tất cả trạng thái --</option>
              <option value="Chờ xử lý">Chờ xử lý</option>
              <option value="Đang chuẩn bị">Đang chuẩn bị</option>
              <option value="Đang giao hàng">Đang giao hàng</option>
              <option value="Đã giao hàng">Đã giao hàng</option>
              <option value="Đã hủy">Đã hủy</option>
            </select>
          </div>

          <!-- Payment Method Filter -->
          <div>
            <select
              [(ngModel)]="paymentFilter"
              (ngModelChange)="onFilterChange()"
              class="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500"
            >
              <option value="all">-- Phương thức thanh toán --</option>
              <option value="COD">Tiền mặt (COD)</option>
              <option value="VietQR">Chuyển khoản (VietQR)</option>
              <option value="MoMo">Ví MoMo</option>
              <option value="Visa">Thẻ Quốc Tế (Visa)</option>
              <option value="Installment">Trả góp 0%</option>
            </select>
          </div>
        </div>

        <div class="flex items-center justify-between text-xs text-slate-400 pt-2 border-t border-slate-800">
          <span>Tìm thấy <strong class="text-white">{{ filteredOrders().length }}</strong> / {{ orders.length }} đơn hàng</span>
          @if (searchQuery || statusFilter !== 'all' || paymentFilter !== 'all') {
            <button (click)="resetFilters()" class="text-amber-400 hover:underline flex items-center gap-1 font-semibold">
              <i class="fa-solid fa-rotate-left"></i> Xóa bộ lọc
            </button>
          }
        </div>
      </div>

      <!-- Feedback Messages -->
      @if (alertMessage()) {
        <div class="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center justify-between animate-fadeIn">
          <div class="flex items-center gap-2">
            <i class="fa-solid fa-circle-check text-emerald-400"></i>
            <span>{{ alertMessage() }}</span>
          </div>
          <button (click)="alertMessage.set('')" class="text-emerald-400 hover:text-white"><i class="fa-solid fa-xmark"></i></button>
        </div>
      }

      <!-- ORDERS CONTENT: RESPONSIVE TABLE (md+) AND MOBILE CARDS (<md) -->
      <div class="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        
        <!-- 1. DESKTOP / TABLET TABLE VIEW (Hiển thị từ md trở lên) -->
        <div class="hidden md:block overflow-x-auto">
          <table class="w-full text-left text-xs text-slate-300">
            <thead class="bg-slate-950 text-slate-400 uppercase font-bold border-b border-slate-800 tracking-wider">
              <tr>
                <th class="py-3 px-3 whitespace-nowrap">Mã Đơn</th>
                <th class="py-3 px-3 whitespace-nowrap">Khách Hàng & SĐT</th>
                <th class="py-3 px-3 whitespace-nowrap">Tổng Tiền</th>
                <th class="py-3 px-2.5 whitespace-nowrap text-center">Phương Thức</th>
                <th class="py-3 px-2.5 whitespace-nowrap text-center">Thanh Toán</th>
                <th class="py-3 px-3 whitespace-nowrap">Trạng Thái Đơn</th>
                <th class="py-3 px-3 text-right whitespace-nowrap w-24">Thao Tác</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-800/60">
              @if (isLoading()) {
                <tr>
                  <td colspan="7" class="p-12 text-center text-slate-400">
                    <i class="fa-solid fa-spinner fa-spin text-2xl text-amber-500 mb-2"></i>
                    <p>Đang tải danh sách đơn hàng từ db.json...</p>
                  </td>
                </tr>
              } @else if (filteredOrders().length === 0) {
                <tr>
                  <td colspan="7" class="p-12 text-center text-slate-500">
                    <i class="fa-solid fa-box-open text-3xl mb-2 block"></i>
                    Không tìm thấy đơn hàng nào phù hợp với bộ lọc.
                  </td>
                </tr>
              } @else {
                @for (order of paginatedOrders(); track order.id) {
                  <tr class="hover:bg-slate-850/60 transition-colors">
                    
                    <!-- Order Code & Date -->
                    <td class="py-2.5 px-3 whitespace-nowrap">
                      <div class="font-mono font-bold text-amber-400 text-xs whitespace-nowrap">{{ order.ma_don_hang || ('ORD-' + order.id) }}</div>
                      <div class="text-[10px] text-slate-500 mt-0.5 whitespace-nowrap">{{ formatDate(order.ngay_tao || order.created_at) }}</div>
                    </td>

                    <!-- Customer Info & Phone -->
                    <td class="py-2.5 px-3 min-w-0">
                      <div class="font-bold text-white whitespace-nowrap text-xs">{{ order.ten_nguoi_nhan || 'Khách Hàng' }}</div>
                      <div class="text-[11px] text-slate-400 font-mono flex items-center gap-1 mt-0.5 whitespace-nowrap">
                        <i class="fa-solid fa-phone text-[9px] text-slate-500"></i>
                        {{ order.sdt || order.dien_thoai_nguoi_nhan || 'N/A' }}
                      </div>
                    </td>

                    <!-- Total Amount -->
                    <td class="py-2.5 px-3 whitespace-nowrap">
                      <div class="font-bold text-white text-xs font-display whitespace-nowrap">
                        {{ cart.formatPrice(order.tong_tien || order.tong_tien_cuoi_cung) }}
                      </div>
                      <div class="text-[10px] text-slate-400 whitespace-nowrap">{{ order.items?.length || order.item_count || 1 }} sản phẩm</div>
                    </td>

                    <!-- Payment Method -->
                    <td class="py-2.5 px-2.5 whitespace-nowrap text-center">
                      <span class="px-2 py-0.5 rounded text-[10px] font-bold uppercase whitespace-nowrap" [ngClass]="getPaymentMethodBadgeClass(order.phuong_thuc_thanh_toan)">
                        {{ order.phuong_thuc_thanh_toan || 'COD' }}
                      </span>
                    </td>

                    <!-- Payment Status -->
                    <td class="py-2.5 px-2.5 whitespace-nowrap text-center">
                      <span class="px-2 py-0.5 rounded-full text-[10px] font-semibold whitespace-nowrap inline-block" [ngClass]="getPaymentBadge(order.trang_thai_thanh_toan).css" [title]="order.trang_thai_thanh_toan || ''">
                        {{ getPaymentBadge(order.trang_thai_thanh_toan).text }}
                      </span>
                    </td>

                    <!-- Order Status Quick Switch -->
                    <td class="py-2.5 px-3 whitespace-nowrap">
                      <select
                        [ngModel]="order.trang_thai || 'Chờ xử lý'"
                        (ngModelChange)="onQuickStatusChange(order, $event)"
                        class="bg-slate-800 border border-slate-700 text-xs rounded-lg px-2.5 py-1 focus:outline-none focus:border-amber-500 font-semibold cursor-pointer whitespace-nowrap"
                        [ngClass]="getOrderStatusColor(order.trang_thai)"
                      >
                        <option value="Chờ xử lý">Chờ xử lý</option>
                        <option value="Đang chuẩn bị">Đang chuẩn bị</option>
                        <option value="Đang giao hàng">Đang giao hàng</option>
                        <option value="Đã giao hàng">Đã giao hàng</option>
                        <option value="Đã hủy">Đã hủy</option>
                      </select>
                    </td>

                    <!-- Action Buttons -->
                    <td class="py-2.5 px-3 text-right whitespace-nowrap">
                      <div class="flex items-center justify-end gap-1.5 whitespace-nowrap">
                        <button
                          (click)="openOrderDetail(order)"
                          class="w-7 h-7 bg-blue-600/20 text-blue-400 hover:bg-blue-600 hover:text-white rounded-lg transition inline-flex items-center justify-center text-xs"
                          title="Xem chi tiết đơn hàng"
                        >
                          <i class="fa-solid fa-file-invoice text-[11px]"></i>
                        </button>
                        <button
                          (click)="onDeleteOrder(order)"
                          class="w-7 h-7 bg-rose-600/20 text-rose-400 hover:bg-rose-600 hover:text-white rounded-lg transition inline-flex items-center justify-center text-xs"
                          title="Xóa đơn hàng"
                        >
                          <i class="fa-solid fa-trash text-[11px]"></i>
                        </button>
                      </div>
                    </td>

                  </tr>
                }
              }
            </tbody>
          </table>
        </div>

        <!-- 2. MOBILE CARD VIEW (< md) -->
        <div class="md:hidden divide-y divide-slate-850">
          @if (isLoading()) {
            <div class="p-8 text-center text-slate-400">
              <i class="fa-solid fa-spinner fa-spin text-2xl text-amber-500 mb-2"></i>
              <p>Đang tải danh sách đơn hàng...</p>
            </div>
          } @else if (filteredOrders().length === 0) {
            <div class="p-8 text-center text-slate-500">
              <i class="fa-solid fa-box-open text-3xl mb-2 block"></i>
              Không tìm thấy đơn hàng nào phù hợp.
            </div>
          } @else {
            @for (order of paginatedOrders(); track order.id) {
              <div class="p-3.5 space-y-2.5 hover:bg-slate-850/40 transition-colors">
                <!-- Top Row: Mã Đơn + Ngày + Nút Thao Tác -->
                <div class="flex items-center justify-between gap-2">
                  <div>
                    <span class="font-mono font-bold text-amber-400 text-xs">#{{ order.ma_don_hang || order.id }}</span>
                    <span class="text-[10px] text-slate-500 ml-2">{{ formatDate(order.ngay_tao || order.created_at) }}</span>
                  </div>
                  <div class="flex items-center gap-1.5">
                    <button
                      (click)="openOrderDetail(order)"
                      class="px-2.5 py-1 bg-blue-600/20 text-blue-400 hover:bg-blue-600 hover:text-white rounded-lg text-[11px] font-bold transition flex items-center gap-1"
                    >
                      <i class="fa-solid fa-file-invoice text-[10px]"></i> Chi tiết
                    </button>
                    <button
                      (click)="onDeleteOrder(order)"
                      class="w-6 h-6 bg-rose-600/20 text-rose-400 hover:bg-rose-600 hover:text-white rounded-lg transition flex items-center justify-center text-xs"
                      title="Xóa"
                    >
                      <i class="fa-solid fa-trash text-[10px]"></i>
                    </button>
                  </div>
                </div>

                <!-- Middle: Khách hàng + Tổng tiền -->
                <div class="flex items-center justify-between gap-2 pt-1 border-t border-slate-800/50">
                  <div>
                    <p class="font-bold text-white text-xs">{{ order.ten_nguoi_nhan || 'Khách Hàng' }}</p>
                    <p class="text-[11px] text-slate-400 font-mono mt-0.5">
                      <i class="fa-solid fa-phone text-[9px] text-slate-500"></i> {{ order.sdt || order.dien_thoai_nguoi_nhan || 'N/A' }}
                    </p>
                  </div>
                  <div class="text-right">
                    <div class="font-bold text-white text-xs font-display">{{ cart.formatPrice(order.tong_tien || order.tong_tien_cuoi_cung) }}</div>
                    <span class="text-[10px] text-slate-400">{{ order.items?.length || order.item_count || 1 }} sản phẩm</span>
                  </div>
                </div>

                <!-- Bottom Row: Phương thức + Thanh toán + Dropdown trạng thái -->
                <div class="flex items-center justify-between gap-2 pt-2 border-t border-slate-800/50 flex-wrap">
                  <div class="flex items-center gap-1.5">
                    <span class="px-2 py-0.5 rounded text-[10px] font-bold uppercase" [ngClass]="getPaymentMethodBadgeClass(order.phuong_thuc_thanh_toan)">
                      {{ order.phuong_thuc_thanh_toan || 'COD' }}
                    </span>
                    <span class="px-2 py-0.5 rounded-full text-[10px] font-semibold" [ngClass]="getPaymentBadge(order.trang_thai_thanh_toan).css">
                      {{ getPaymentBadge(order.trang_thai_thanh_toan).text }}
                    </span>
                  </div>
                  <div>
                    <select
                      [ngModel]="order.trang_thai || 'Chờ xử lý'"
                      (ngModelChange)="onQuickStatusChange(order, $event)"
                      class="bg-slate-800 border border-slate-700 text-[11px] rounded-lg px-2 py-1 font-semibold focus:outline-none"
                      [ngClass]="getOrderStatusColor(order.trang_thai)"
                    >
                      <option value="Chờ xử lý">Chờ xử lý</option>
                      <option value="Đang chuẩn bị">Đang chuẩn bị</option>
                      <option value="Đang giao hàng">Đang giao hàng</option>
                      <option value="Đã giao hàng">Đã giao hàng</option>
                      <option value="Đã hủy">Đã hủy</option>
                    </select>
                  </div>
                </div>
              </div>
            }
          }
        </div>

        <!-- 3. THANH PHÂN TRANG (PAGINATION BAR: 10 đơn hàng/trang) -->
        @if (filteredOrders().length > 0) {
          <div class="px-3 sm:px-4 py-3 bg-slate-950 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
            <div class="text-slate-400 text-center sm:text-left text-[11px] sm:text-xs">
              Hiển thị <span class="text-white font-bold">{{ getPaginationStart() }} - {{ getPaginationEnd() }}</span> trong <span class="text-amber-400 font-bold">{{ filteredOrders().length }}</span> đơn (Trang {{ currentPage() }}/{{ totalPages() }})
            </div>
            <div class="flex items-center gap-1 sm:gap-1.5 flex-wrap justify-center">
              <button
                (click)="setPage(currentPage() - 1)"
                [disabled]="currentPage() === 1"
                class="px-2 sm:px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 disabled:opacity-30 disabled:hover:bg-slate-800 transition flex items-center gap-1 font-semibold text-xs"
                title="Trang trước"
              >
                <i class="fa-solid fa-chevron-left text-[10px]"></i> <span class="hidden xs:inline">Trước</span>
              </button>

              @for (page of getPageNumbers(); track $index) {
                @if (page === '...') {
                  <span class="px-1 text-slate-500 font-bold">...</span>
                } @else {
                  <button
                    (click)="setPage(+page)"
                    class="w-7 h-7 rounded-lg text-xs font-bold transition flex items-center justify-center"
                    [ngClass]="currentPage() === page ? 'bg-amber-500 text-slate-950 shadow-md font-extrabold' : 'bg-slate-800 hover:bg-slate-700 text-slate-300'"
                  >
                    {{ page }}
                  </button>
                }
              }

              <button
                (click)="setPage(currentPage() + 1)"
                [disabled]="currentPage() === totalPages()"
                class="px-2 sm:px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 disabled:opacity-30 disabled:hover:bg-slate-800 transition flex items-center gap-1 font-semibold text-xs"
                title="Trang sau"
              >
                <span class="hidden xs:inline">Sau</span> <i class="fa-solid fa-chevron-right text-[10px]"></i>
              </button>
            </div>
          </div>
        }
      </div>

        </div>
      </div>
    </div>

    <!-- ==================== ORDER DETAIL MODAL ==================== -->
    @if (selectedOrder()) {
      <div class="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
        <div class="bg-slate-900 border border-slate-700 rounded-3xl w-full max-w-3xl overflow-hidden shadow-2xl animate-scaleIn my-8">
          
          <!-- Modal Header -->
          <div class="p-6 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center text-lg">
                <i class="fa-solid fa-receipt"></i>
              </div>
              <div>
                <h3 class="text-lg font-bold text-white flex items-center gap-2">
                  <span>Chi Tiết Đơn Hàng</span>
                  <span class="text-amber-400 font-mono">#{{ selectedOrder().ma_don_hang || selectedOrder().id }}</span>
                </h3>
                <p class="text-xs text-slate-400">Đặt ngày: {{ formatDate(selectedOrder().ngay_tao || selectedOrder().created_at) }}</p>
              </div>
            </div>
            <button (click)="closeOrderDetail()" class="w-8 h-8 rounded-lg bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center">
              <i class="fa-solid fa-xmark"></i>
            </button>
          </div>

          <!-- Modal Body -->
          <div class="p-6 space-y-6 max-h-[75vh] overflow-y-auto text-xs">

            <!-- Customer & Shipping Box -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-950 p-4 rounded-2xl border border-slate-800">
              <div class="space-y-1.5">
                <p class="text-slate-400 uppercase font-bold text-[10px]">Thông tin người nhận</p>
                <p class="text-sm font-bold text-white">{{ selectedOrder().ten_nguoi_nhan }}</p>
                <p class="text-slate-300"><i class="fa-solid fa-phone mr-1.5 text-amber-400"></i> {{ selectedOrder().sdt || selectedOrder().dien_thoai_nguoi_nhan || 'N/A' }}</p>
                <p class="text-slate-300"><i class="fa-solid fa-envelope mr-1.5 text-amber-400"></i> {{ selectedOrder().email || 'Chưa cung cấp' }}</p>
              </div>
              <div class="space-y-1.5">
                <p class="text-slate-400 uppercase font-bold text-[10px]">Địa chỉ nhận hàng</p>
                <p class="text-slate-200 leading-relaxed">{{ selectedOrder().dia_chi }}</p>
                @if (selectedOrder().ghi_chu) {
                  <p class="text-amber-300/80 pt-1"><strong>Ghi chú:</strong> {{ selectedOrder().ghi_chu }}</p>
                }
              </div>
            </div>

            <!-- Items Purchased Table -->
            <div class="space-y-2">
              <h4 class="font-bold text-white uppercase text-xs tracking-wider">Danh Sách Nhạc Cụ Đặt Mua</h4>
              <div class="bg-slate-950 rounded-2xl border border-slate-800 overflow-hidden">
                <table class="w-full text-left text-xs">
                  <thead class="bg-slate-900 text-slate-400 uppercase font-bold border-b border-slate-800">
                    <tr>
                      <th class="py-2.5 px-3">Sản phẩm</th>
                      <th class="py-2.5 px-3 text-center">Đơn giá</th>
                      <th class="py-2.5 px-3 text-center">SL</th>
                      <th class="py-2.5 px-3 text-right">Thành tiền</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-slate-850">
                    @if (selectedOrder().items && selectedOrder().items.length > 0) {
                      @for (item of selectedOrder().items; track item.id || item.id_san_pham) {
                        <tr>
                          <td class="py-3 px-3">
                            <div class="flex items-center gap-3">
                              <div class="w-10 h-10 rounded-lg bg-slate-900 border border-slate-800 p-1 flex items-center justify-center shrink-0">
                                <img [src]="item.hinh_anh || item.image || '/images/products/yamaha-c40-classic.jpg'" alt="" class="max-h-full max-w-full object-contain" />
                              </div>
                              <span class="font-bold text-white">{{ item.ten_san_pham || item.name || 'Nhạc cụ Harmonia' }}</span>
                            </div>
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
                        <td colspan="4" class="p-4 text-center text-slate-400">Đơn hàng tiêu chuẩn (1 mặt hàng trọn gói)</td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            </div>

            <!-- Price Breakdown -->
            <div class="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-2 text-xs">
              <div class="flex justify-between text-slate-400">
                <span>Tạm tính tiền hàng:</span>
                <span class="text-white">{{ cart.formatPrice(selectedOrder().tam_tinh || selectedOrder().tong_tien) }}</span>
              </div>
              <div class="flex justify-between text-slate-400">
                <span>Phí vận chuyển bảo hiểm:</span>
                <span class="text-emerald-400 font-semibold">Miễn phí</span>
              </div>
              @if (selectedOrder().giam_gia) {
                <div class="flex justify-between text-rose-400">
                  <span>Giảm giá khuyến mãi:</span>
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

            <!-- Status Edit Section -->
            <div class="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-4">
              <h4 class="font-bold text-amber-400 uppercase text-[10px] tracking-wider">Cập Nhật Trạng Thái Đơn Hàng</h4>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label class="block text-slate-400 mb-1 font-semibold">Trạng thái vận chuyển:</label>
                  <select [(ngModel)]="modalStatus" class="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500">
                    <option value="Chờ xử lý">Chờ xử lý</option>
                    <option value="Đang chuẩn bị">Đang chuẩn bị</option>
                    <option value="Đang giao hàng">Đang giao hàng</option>
                    <option value="Đã giao hàng">Đã giao hàng</option>
                    <option value="Đã hủy">Đã hủy</option>
                  </select>
                </div>
                <div>
                  <label class="block text-slate-400 mb-1 font-semibold">Trạng thái thanh toán:</label>
                  <select [(ngModel)]="modalPaymentStatus" class="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500">
                    <option value="Chưa thanh toán">Chưa thanh toán</option>
                    <option value="Chờ chuyển khoản">Chờ chuyển khoản</option>
                    <option value="Đã thanh toán">Đã thanh toán</option>
                    <option value="Thanh toán tiền mặt khi nhận">Thanh toán tiền mặt khi nhận</option>
                    <option value="Đã hoàn tiền">Đã hoàn tiền</option>
                  </select>
                </div>
              </div>
            </div>

          </div>

          <!-- Modal Footer -->
          <div class="p-6 bg-slate-950 border-t border-slate-800 flex items-center justify-between">
            <button
              (click)="printInvoice()"
              class="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-200 font-semibold text-xs flex items-center gap-2"
            >
              <i class="fa-solid fa-print"></i> In Hóa Đơn
            </button>
            <div class="flex items-center gap-3">
              <button
                (click)="closeOrderDetail()"
                class="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-300 font-semibold text-xs"
              >
                Đóng
              </button>
              <button
                (click)="saveModalStatus()"
                class="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-2 shadow-md"
              >
                <i class="fa-solid fa-floppy-disk"></i> Lưu Trạng Thái
              </button>
            </div>
          </div>

        </div>
      </div>
    }
  `
})
export class AdminOrdersComponent implements OnInit {
  orderService = inject(OrderService);
  cart = inject(CartService);

  orders: any[] = [];
  searchQuery = '';
  statusFilter = 'all';
  paymentFilter = 'all';

  // Pagination State
  currentPage = signal(1);
  readonly pageSize = 10;

  isLoading = signal(false);
  alertMessage = signal('');

  // Detail Modal State
  selectedOrder = signal<any>(null);
  modalStatus = 'Chờ xử lý';
  modalPaymentStatus = 'Chưa thanh toán';

  ngOnInit(): void {
    this.loadOrders();
  }

  loadOrders(): void {
    this.isLoading.set(true);
    this.orderService.getOrders().subscribe({
      next: (res) => {
        this.orders = res.orders || [];
        this.isLoading.set(false);
        if (this.currentPage() > this.totalPages()) {
          this.currentPage.set(Math.max(1, this.totalPages()));
        }
      },
      error: () => this.isLoading.set(false)
    });
  }

  filteredOrders(): any[] {
    return this.orders.filter(order => {
      // 1. Search Query
      if (this.searchQuery.trim()) {
        const q = this.searchQuery.trim().toLowerCase();
        const code = (order.ma_don_hang || `ORD-${order.id}`).toLowerCase();
        const name = (order.ten_nguoi_nhan || '').toLowerCase();
        const phone = (order.sdt || order.dien_thoai_nguoi_nhan || '').toLowerCase();
        if (!code.includes(q) && !name.includes(q) && !phone.includes(q)) {
          return false;
        }
      }

      // 2. Status Filter
      if (this.statusFilter !== 'all') {
        const st = order.trang_thai || 'Chờ xử lý';
        if (st !== this.statusFilter) return false;
      }

      // 3. Payment Filter
      if (this.paymentFilter !== 'all') {
        const p = (order.phuong_thuc_thanh_toan || 'COD').toUpperCase();
        if (p !== this.paymentFilter.toUpperCase()) return false;
      }

      return true;
    });
  }

  // Pagination Logic
  totalPages(): number {
    return Math.ceil(this.filteredOrders().length / this.pageSize) || 1;
  }

  paginatedOrders(): any[] {
    const start = (this.currentPage() - 1) * this.pageSize;
    return this.filteredOrders().slice(start, start + this.pageSize);
  }

  setPage(page: number): void {
    if (page >= 1 && page <= this.totalPages()) {
      this.currentPage.set(page);
    }
  }

  getPaginationStart(): number {
    if (this.filteredOrders().length === 0) return 0;
    return (this.currentPage() - 1) * this.pageSize + 1;
  }

  getPaginationEnd(): number {
    return Math.min(this.currentPage() * this.pageSize, this.filteredOrders().length);
  }

  getPageNumbers(): (number | string)[] {
    const total = this.totalPages();
    const current = this.currentPage();
    if (total <= 7) {
      return Array.from({ length: total }, (_, i) => i + 1);
    }
    const pages: (number | string)[] = [1];
    if (current > 3) {
      pages.push('...');
    }
    const start = Math.max(2, current - 1);
    const end = Math.min(total - 1, current + 1);
    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    if (current < total - 2) {
      pages.push('...');
    }
    pages.push(total);
    return pages;
  }

  onFilterChange(): void {
    this.currentPage.set(1);
  }

  resetFilters(): void {
    this.searchQuery = '';
    this.statusFilter = 'all';
    this.paymentFilter = 'all';
    this.currentPage.set(1);
  }

  getPaymentBadge(status?: string): { text: string; css: string } {
    const s = (status || '').toLowerCase();
    if (s === 'paid' || s.includes('đã thanh toán')) {
      return { text: 'Đã thanh toán', css: 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' };
    }
    if (s.includes('chờ') || s.includes('đối soát') || s.includes('xác nhận') || s.includes('chuyển khoản')) {
      return { text: 'Chờ đối soát', css: 'bg-amber-500/10 text-amber-400 border border-amber-500/20' };
    }
    if (s === 'unpaid' || s.includes('chưa')) {
      return { text: 'Chưa thanh toán', css: 'bg-rose-500/10 text-rose-400 border border-rose-500/20' };
    }
    return { text: status || 'Chưa thanh toán', css: 'bg-slate-800 text-slate-300 border border-slate-700' };
  }

  calculateTotalRevenue(): number {
    return this.orders
      .filter(o => o.trang_thai !== 'Đã hủy')
      .reduce((sum, o) => sum + Number(o.tong_tien || o.tong_tien_cuoi_cung || 0), 0);
  }

  countPendingOrders(): number {
    return this.orders.filter(o => !o.trang_thai || o.trang_thai === 'Chờ xử lý').length;
  }

  countDeliveredOrders(): number {
    return this.orders.filter(o => o.trang_thai === 'Đã giao hàng' || o.trang_thai === 'delivered').length;
  }

  onQuickStatusChange(order: any, newStatus: string): void {
    this.orderService.updateOrder(order.id, { status: newStatus }).subscribe({
      next: () => {
        order.trang_thai = newStatus;
        this.alertMessage.set(`Đã cập nhật đơn hàng #${order.ma_don_hang || order.id} sang: "${newStatus}"`);
      }
    });
  }

  openOrderDetail(order: any): void {
    this.selectedOrder.set(order);
    this.modalStatus = order.trang_thai || 'Chờ xử lý';
    this.modalPaymentStatus = order.trang_thai_thanh_toan || 'Chưa thanh toán';

    // Fetch full order with items if not present
    this.orderService.getOrderById(order.id).subscribe({
      next: (res) => {
        if (res.order && this.selectedOrder()?.id === order.id) {
          this.selectedOrder.set(res.order);
          const idx = this.orders.findIndex(o => o.id === order.id);
          if (idx !== -1) {
            this.orders[idx] = { ...this.orders[idx], ...res.order };
          }
        }
      }
    });
  }

  closeOrderDetail(): void {
    this.selectedOrder.set(null);
  }

  saveModalStatus(): void {
    const order = this.selectedOrder();
    if (!order) return;

    this.orderService.updateOrder(order.id, {
      status: this.modalStatus,
      paymentStatus: this.modalPaymentStatus
    }).subscribe({
      next: () => {
        order.trang_thai = this.modalStatus;
        order.trang_thai_thanh_toan = this.modalPaymentStatus;
        this.alertMessage.set(`Đã lưu thay đổi cho đơn hàng #${order.ma_don_hang || order.id}!`);
        this.closeOrderDetail();
        this.loadOrders();
      }
    });
  }

  onDeleteOrder(order: any): void {
    if (confirm(`Bạn có chắc chắn muốn xóa đơn hàng #${order.ma_don_hang || order.id} khỏi hệ thống?`)) {
      this.orderService.deleteOrder(order.id).subscribe({
        next: () => {
          this.alertMessage.set(`Đã xóa đơn hàng #${order.ma_don_hang || order.id} thành công`);
          this.loadOrders();
        }
      });
    }
  }

  formatDate(dateStr?: string): string {
    if (!dateStr) return 'Hôm nay';
    try {
      const d = new Date(dateStr);
      return isNaN(d.getTime()) ? dateStr : d.toLocaleDateString('vi-VN') + ' ' + d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
    } catch {
      return dateStr;
    }
  }

  getPaymentMethodBadgeClass(method?: string): string {
    switch (method?.toUpperCase()) {
      case 'VIETQR': return 'bg-blue-500/20 text-blue-400 border border-blue-500/30';
      case 'MOMO': return 'bg-pink-500/20 text-pink-400 border border-pink-500/30';
      case 'VISA': return 'bg-amber-500/20 text-amber-400 border border-amber-500/30';
      case 'INSTALLMENT': return 'bg-purple-500/20 text-purple-400 border border-purple-500/30';
      case 'COD':
      default:
        return 'bg-slate-800 text-slate-300 border border-slate-700';
    }
  }

  getPaymentStatusClass(status?: string): string {
    if (!status) return 'text-slate-400';
    if (status.includes('Đã thanh toán')) return 'text-emerald-400';
    if (status.includes('Chờ')) return 'text-amber-400';
    return 'text-slate-300';
  }

  getOrderStatusColor(status?: string): string {
    switch (status) {
      case 'Đã giao hàng': return 'text-emerald-400 border-emerald-500/40';
      case 'Đang giao hàng': return 'text-blue-400 border-blue-500/40';
      case 'Đang chuẩn bị': return 'text-purple-400 border-purple-500/40';
      case 'Đã hủy': return 'text-rose-400 border-rose-500/40';
      case 'Chờ xử lý':
      default:
        return 'text-amber-400 border-amber-500/40';
    }
  }

  printInvoice(): void {
    window.print();
  }
}
