import { Component, OnInit, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CartService } from '../../services/cart.service';
import { OrderService } from '../../services/order.service';
import { AuthService } from '../../services/auth.service';

type PaymentMethodType = 'COD' | 'VietQR' | 'MoMo' | 'Visa' | 'Installment';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <!-- Page Header / Breadcrumb -->
    <div class="bg-slate-950 border-b border-slate-800 py-8">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex items-center gap-2 text-xs text-slate-400 mb-2">
          <a routerLink="/" class="hover:text-amber-400">Trang Chủ</a>
          <span>/</span>
          <a routerLink="/gio-hang" class="hover:text-amber-400">Giỏ Hàng</a>
          <span>/</span>
          <span class="text-amber-400 font-semibold">Thanh Toán & Đặt Hàng</span>
        </div>
        <h1 class="text-3xl font-black text-white font-display">Thanh Toán Đơn Hàng</h1>
        <p class="text-xs text-slate-400 mt-1">Hệ thống bảo mật SSL 256-bit & Xử lý thanh toán tức thì</p>
      </div>
    </div>

    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">

      <!-- ======================================================== -->
      <!-- SUCCESS ORDER SCREEN                                     -->
      <!-- ======================================================== -->
      @if (orderSuccess()) {
        <div class="max-w-3xl mx-auto bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-12 text-center shadow-2xl space-y-8 animate-fadeIn">
          
          <div class="w-20 h-20 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center text-4xl mx-auto border border-emerald-500/30">
            <i class="fa-solid fa-check"></i>
          </div>

          <div class="space-y-2">
            <h2 class="text-2xl sm:text-3xl font-black text-white font-display">Đặt Hàng Thành Công!</h2>
            <p class="text-slate-300 text-xs sm:text-sm max-w-lg mx-auto">
              Cảm ơn bạn đã lựa chọn Harmonia Music Store. Đơn hàng của bạn đã được ghi nhận vào hệ thống và đang được xử lý kiểm tra âm thanh trước khi xuất kho.
            </p>
          </div>

          <!-- Order Summary Ticket -->
          <div class="p-6 rounded-2xl bg-slate-950 border border-slate-800 text-left space-y-3.5 text-xs sm:text-sm">
            <div class="flex justify-between items-center border-b border-slate-850 pb-3">
              <span class="text-slate-400">Mã đơn hàng:</span>
              <strong class="text-amber-400 font-mono text-base tracking-wider">{{ placedOrder()?.ma_don_hang }}</strong>
            </div>
            <div class="flex justify-between border-b border-slate-850 pb-2.5">
              <span class="text-slate-400">Khách hàng nhận hàng:</span>
              <span class="text-white font-semibold">{{ placedOrder()?.ten_nguoi_nhan }} ({{ placedOrder()?.sdt }})</span>
            </div>
            <div class="flex justify-between border-b border-slate-850 pb-2.5">
              <span class="text-slate-400">Địa chỉ giao:</span>
              <span class="text-white text-right max-w-xs truncate">{{ placedOrder()?.dia_chi }}</span>
            </div>
            <div class="flex justify-between border-b border-slate-850 pb-2.5">
              <span class="text-slate-400">Phương thức thanh toán:</span>
              <span class="font-bold text-amber-400">{{ getPaymentMethodTitle(placedOrder()?.phuong_thuc_thanh_toan) }}</span>
            </div>
            <div class="flex justify-between border-b border-slate-850 pb-2.5">
              <span class="text-slate-400">Trạng thái thanh toán:</span>
              <span class="px-2.5 py-0.5 rounded-full text-xs font-bold" [ngClass]="placedOrder()?.phuong_thuc_thanh_toan === 'COD' ? 'bg-amber-500/10 text-amber-400' : 'bg-emerald-500/10 text-emerald-400'">
                {{ placedOrder()?.trang_thai_thanh_toan || 'Đã ghi nhận' }}
              </span>
            </div>
            <div class="flex justify-between items-baseline pt-2">
              <span class="text-slate-300 font-bold">Tổng thanh toán:</span>
              <strong class="text-2xl font-black text-amber-400 font-display">{{ cart.formatPrice(placedOrder()?.tong_tien) }}</strong>
            </div>
          </div>

          <!-- SPECIAL QR INSTRUCTIONS FOR VIETQR & MOMO AFTER PLACED -->
          @if (placedOrder()?.phuong_thuc_thanh_toan === 'VietQR') {
            <div class="p-6 rounded-3xl bg-slate-950 border border-blue-500/30 text-left space-y-4">
              <div class="flex items-center justify-between border-b border-slate-800 pb-2">
                <div class="flex items-center gap-3 text-blue-400 font-bold text-sm">
                  <i class="fa-solid fa-qrcode text-lg"></i>
                  <span>Quét Mã VietQR Chuyển Khoản Nhạc Cụ</span>
                </div>
                <span class="text-[11px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                  Hiển thị đúng số tiền đơn hàng
                </span>
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
                <div class="sm:col-span-5 flex flex-col items-center justify-center">
                  <div class="bg-white p-3 rounded-2xl shadow-xl inline-block border-2 border-blue-500/30">
                    <img [src]="getVietQRUrl(placedOrder()?.tong_tien, placedOrder()?.ma_don_hang)" alt="VietQR Code" class="w-48 h-48 object-contain" />
                  </div>
                  <span class="text-[11px] text-amber-400 font-mono mt-1 font-bold">Số tiền: {{ cart.formatPrice(placedOrder()?.tong_tien) }}</span>
                </div>
                <div class="sm:col-span-7 space-y-2 text-xs text-slate-300">
                  <p>Ngân hàng thụ hưởng: <strong class="text-white">MBBank (Ngân Hàng Quân Đội)</strong></p>
                  <p>Số tài khoản: <strong class="text-amber-400 font-mono text-sm">0901686868</strong></p>
                  <p>Chủ tài khoản: <strong class="text-white">CTY CP NHAC CU HARMONIA VIET NAM</strong></p>
                  <p>Số tiền cần chuyển: <strong class="text-rose-400 text-sm font-bold">{{ cart.formatPrice(placedOrder()?.tong_tien) }}</strong></p>
                  <p>Nội dung chuyển khoản: <strong class="text-amber-300 font-mono text-xs">{{ placedOrder()?.ma_don_hang }} {{ customer.phone }}</strong></p>
                  <div class="pt-1 flex items-center gap-2">
                    <button (click)="copyText(placedOrder()?.ma_don_hang)" class="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-750 text-slate-200 text-xs font-semibold flex items-center gap-1.5">
                      <i class="fa-solid fa-copy"></i> Sao chép nội dung
                    </button>
                    @if (copySuccess()) {
                      <span class="text-[11px] text-emerald-400">{{ copySuccess() }}</span>
                    }
                  </div>
                </div>
              </div>

              <!-- Gửi xác nhận đã gửi tiền API Box -->
              <div class="mt-4 p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
                @if (isPaymentConfirmed()) {
                  <div class="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-semibold flex items-center gap-2 animate-in fade-in">
                    <i class="fa-solid fa-circle-check text-lg text-emerald-400 shrink-0"></i>
                    <div>
                      <p class="font-bold text-white">Đã gửi xác nhận chuyển khoản thành công!</p>
                      <p class="text-[11px] text-emerald-300 mt-0.5">{{ confirmPaymentSuccessMessage() }}</p>
                    </div>
                  </div>
                } @else {
                  <div class="space-y-2.5">
                    <div class="flex items-center justify-between">
                      <span class="text-xs font-bold text-white flex items-center gap-1.5">
                        <i class="fa-solid fa-paper-plane text-blue-400"></i> Xác Nhận Đã Chuyển Tiền
                      </span>
                      <span class="text-[11px] text-slate-400">Sau khi quét QR và chuyển tiền trên app</span>
                    </div>
                    <div class="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        [(ngModel)]="transactionCodeInput"
                        placeholder="Nhập mã giao dịch ngân hàng (Tùy chọn, ví dụ FT26...)"
                        class="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                      />
                      <button
                        type="button"
                        (click)="sendPaymentConfirmation()"
                        [disabled]="isConfirmingPayment()"
                        class="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 transition disabled:opacity-50 cursor-pointer"
                      >
                        @if (isConfirmingPayment()) {
                          <i class="fa-solid fa-spinner fa-spin"></i> Đang gửi xác nhận...
                        } @else {
                          <i class="fa-solid fa-circle-check"></i> Tôi Đã Chuyển Tiền
                        }
                      </button>
                    </div>
                    @if (confirmPaymentErrorMessage()) {
                      <p class="text-[11px] text-rose-400">{{ confirmPaymentErrorMessage() }}</p>
                    }
                  </div>
                }
              </div>
            </div>
          }

          @if (placedOrder()?.phuong_thuc_thanh_toan === 'MoMo') {
            <div class="p-6 rounded-3xl bg-slate-950 border border-pink-500/30 text-left space-y-4">
              <div class="flex items-center justify-between border-b border-slate-800 pb-2">
                <div class="flex items-center gap-3 text-pink-400 font-bold text-sm">
                  <i class="fa-solid fa-wallet text-lg"></i>
                  <span>Quét Mã MoMo / ZaloPay Thanh Toán Nhạc Cụ</span>
                </div>
                <span class="text-[11px] font-bold text-pink-400 bg-pink-500/10 px-2 py-0.5 rounded border border-pink-500/20">
                  Hiển thị đúng số tiền đơn hàng
                </span>
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
                <div class="sm:col-span-5 flex flex-col items-center justify-center">
                  <div class="bg-white p-3 rounded-2xl shadow-xl inline-block border-2 border-pink-500/30">
                    <img [src]="getMoMoQRUrl(placedOrder()?.tong_tien, placedOrder()?.ma_don_hang)" alt="MoMo QR Code" class="w-48 h-48 object-contain" />
                  </div>
                  <span class="text-[11px] text-pink-400 font-mono mt-1 font-bold">Số tiền: {{ cart.formatPrice(placedOrder()?.tong_tien) }}</span>
                </div>
                <div class="sm:col-span-7 space-y-2 text-xs text-slate-300">
                  <p>Ứng dụng: <strong class="text-white">Ví Điện Tử MoMo / ZaloPay</strong></p>
                  <p>Số ví nhận: <strong class="text-white font-mono text-sm">0901 686 868</strong></p>
                  <p>Chủ tài khoản ví: <strong class="text-white">HARMONIA MUSIC STORE</strong></p>
                  <p>Số tiền cần quét: <strong class="text-rose-400 text-sm font-bold">{{ cart.formatPrice(placedOrder()?.tong_tien) }}</strong></p>
                  <p>Lời nhắn chuyển tiền: <strong class="text-pink-300 font-mono text-xs">{{ placedOrder()?.ma_don_hang }}</strong></p>
                  <div class="pt-1 flex items-center gap-2">
                    <button (click)="copyText('0901686868')" class="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-750 text-slate-200 text-xs font-semibold flex items-center gap-1.5">
                      <i class="fa-solid fa-copy"></i> Sao chép SĐT ví
                    </button>
                    @if (copySuccess()) {
                      <span class="text-[11px] text-emerald-400">{{ copySuccess() }}</span>
                    }
                  </div>
                </div>
              </div>

              <!-- Gửi xác nhận đã gửi tiền MoMo Box -->
              <div class="mt-4 p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
                @if (isPaymentConfirmed()) {
                  <div class="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-semibold flex items-center gap-2 animate-in fade-in">
                    <i class="fa-solid fa-circle-check text-lg text-emerald-400 shrink-0"></i>
                    <div>
                      <p class="font-bold text-white">Đã gửi xác nhận chuyển ví MoMo thành công!</p>
                      <p class="text-[11px] text-emerald-300 mt-0.5">{{ confirmPaymentSuccessMessage() }}</p>
                    </div>
                  </div>
                } @else {
                  <div class="space-y-2.5">
                    <div class="flex items-center justify-between">
                      <span class="text-xs font-bold text-white flex items-center gap-1.5">
                        <i class="fa-solid fa-paper-plane text-pink-400"></i> Xác Nhận Đã Chuyển Tiền MoMo
                      </span>
                      <span class="text-[11px] text-slate-400">Sau khi hoàn tất trên app MoMo</span>
                    </div>
                    <div class="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        [(ngModel)]="transactionCodeInput"
                        placeholder="Nhập mã giao dịch MoMo (Tùy chọn, ví dụ 123456789)"
                        class="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                      />
                      <button
                        type="button"
                        (click)="sendPaymentConfirmation()"
                        [disabled]="isConfirmingPayment()"
                        class="px-5 py-2.5 rounded-xl bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-400 hover:to-rose-400 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-pink-500/20 transition disabled:opacity-50 cursor-pointer"
                      >
                        @if (isConfirmingPayment()) {
                          <i class="fa-solid fa-spinner fa-spin"></i> Đang gửi xác nhận...
                        } @else {
                          <i class="fa-solid fa-circle-check"></i> Tôi Đã Chuyển Tiền
                        }
                      </button>
                    </div>
                    @if (confirmPaymentErrorMessage()) {
                      <p class="text-[11px] text-rose-400">{{ confirmPaymentErrorMessage() }}</p>
                    }
                  </div>
                }
              </div>
            </div>
          }

          <!-- Next Actions -->
          <div class="flex flex-col sm:flex-row gap-4 justify-center pt-2">
            <a routerLink="/lich-su-don-hang" class="px-8 py-3.5 rounded-xl bg-blue-600 text-white font-bold text-xs hover:bg-blue-500 transition-colors shadow-lg shadow-blue-500/20 flex items-center justify-center gap-2">
              <i class="fa-solid fa-clock-rotate-left"></i> Xem Đơn Hàng Của Tôi
            </a>
            <a routerLink="/" class="px-8 py-3.5 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs hover:bg-amber-400 transition-colors shadow-lg shadow-amber-500/20 flex items-center justify-center">
              Trở Về Trang Chủ
            </a>
            <a routerLink="/san-pham" class="px-8 py-3.5 rounded-xl bg-slate-800 text-slate-200 font-bold text-xs hover:bg-slate-750 transition-colors border border-slate-700 flex items-center justify-center">
              Tiếp Tục Mua Sắm
            </a>
          </div>

        </div>

      } @else if (cart.items().length === 0) {
        
        <!-- EMPTY CART WARNING -->
        <div class="max-w-md mx-auto text-center py-16 space-y-5 bg-slate-900 border border-slate-800 rounded-3xl p-8">
          <div class="w-16 h-16 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center text-3xl mx-auto">
            <i class="fa-solid fa-cart-arrow-down"></i>
          </div>
          <h2 class="text-lg font-bold text-white">Giỏ hàng của bạn đang trống</h2>
          <p class="text-slate-400 text-xs">Vui lòng chọn các sản phẩm nhạc cụ yêu thích trước khi tiến hành thanh toán.</p>
          <a routerLink="/san-pham" class="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-md">
            <span>Đến Cửa Hàng Nhạc Cụ</span>
            <i class="fa-solid fa-arrow-right"></i>
          </a>
        </div>

      } @else {

        <!-- ======================================================== -->
        <!-- CHECKOUT FORM                                            -->
        <!-- ======================================================== -->
        <form (ngSubmit)="submitOrder()" class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

          <!-- Left Column: Customer Details & Payment Options -->
          <div class="lg:col-span-7 space-y-8">

            <!-- STEP 1: RECEIVER INFORMATION -->
            <div class="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl space-y-5">
              <h2 class="text-base font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
                <span class="w-6 h-6 rounded-full bg-amber-500 text-slate-950 text-xs flex items-center justify-center font-black">1</span>
                <span>Thông Tin Người Nhận Hàng</span>
              </h2>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label class="text-xs text-slate-300 font-semibold block mb-1.5">Họ và tên người nhận *</label>
                  <input
                    type="text"
                    [(ngModel)]="customer.fullName"
                    name="fullName"
                    required
                    placeholder="Ví dụ: Nguyễn Văn A"
                    class="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label class="text-xs text-slate-300 font-semibold block mb-1.5">Số điện thoại liên hệ *</label>
                  <input
                    type="tel"
                    [(ngModel)]="customer.phone"
                    name="phone"
                    required
                    placeholder="Ví dụ: 0901 234 567"
                    class="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label class="text-xs text-slate-300 font-semibold block mb-1.5">Địa chỉ Email nhận hóa đơn</label>
                  <input
                    type="email"
                    [(ngModel)]="customer.email"
                    name="email"
                    placeholder="email@example.com"
                    class="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label class="text-xs text-slate-300 font-semibold block mb-1.5">Tỉnh / Thành phố *</label>
                  <select
                    [(ngModel)]="customer.city"
                    name="city"
                    class="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500 font-medium"
                  >
                    <option value="TP. Hồ Chí Minh">TP. Hồ Chí Minh</option>
                    <option value="Hà Nội">Hà Nội</option>
                    <option value="Đà Nẵng">Đà Nẵng</option>
                    <option value="Cần Thơ">Cần Thơ</option>
                    <option value="Hải Phòng">Hải Phòng</option>
                    <option value="Bình Dương">Bình Dương</option>
                    <option value="Đồng Nai">Đồng Nai</option>
                    <option value="Tỉnh khác">Tỉnh / Thành phố khác</option>
                  </select>
                </div>
              </div>

              <div>
                <label class="text-xs text-slate-300 font-semibold block mb-1.5">Địa chỉ nhận hàng cụ thể *</label>
                <input
                  type="text"
                  [(ngModel)]="customer.address"
                  name="address"
                  required
                  placeholder="Số nhà, tên đường, phường/xã, quận/huyện..."
                  class="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label class="text-xs text-slate-300 font-semibold block mb-1.5">Ghi chú đơn hàng (Tùy chọn)</label>
                <textarea
                  [(ngModel)]="customer.notes"
                  name="notes"
                  rows="2"
                  placeholder="Ví dụ: Gọi trước khi giao 15 phút, setup dây đàn số 9, giao giờ hành chính..."
                  class="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 resize-none"
                ></textarea>
              </div>
            </div>

            <!-- STEP 2: PAYMENT METHODS SELECTION -->
            <div class="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl space-y-5">
              <div class="flex items-center justify-between border-b border-slate-800 pb-3">
                <h2 class="text-base font-bold text-white flex items-center gap-2">
                  <span class="w-6 h-6 rounded-full bg-amber-500 text-slate-950 text-xs flex items-center justify-center font-black">2</span>
                  <span>Chọn Phương Thức Thanh Toán</span>
                </h2>
                <span class="text-xs text-emerald-400 flex items-center gap-1 font-semibold">
                  <i class="fa-solid fa-shield-halved"></i> Bảo mật 100%
                </span>
              </div>

              <!-- Payment Options List -->
              <div class="space-y-3">

                <!-- 1. COD -->
                <div
                  (click)="selectPayment('COD')"
                  class="p-4 rounded-2xl border cursor-pointer transition-all flex items-start gap-3.5"
                  [ngClass]="paymentMethod === 'COD' ? 'border-amber-500 bg-amber-500/10 ring-1 ring-amber-500' : 'border-slate-800 bg-slate-850 hover:border-slate-700'"
                >
                  <input
                    type="radio"
                    name="payOption"
                    [checked]="paymentMethod === 'COD'"
                    class="mt-1 text-amber-500 cursor-pointer"
                  />
                  <div class="w-10 h-10 rounded-xl bg-slate-800 text-amber-400 flex items-center justify-center text-lg shrink-0">
                    <i class="fa-solid fa-money-bill-wave"></i>
                  </div>
                  <div class="flex-1">
                    <div class="text-sm font-bold text-white flex items-center justify-between">
                      <span>Thanh toán tiền mặt khi nhận hàng (COD)</span>
                      <span class="text-[10px] text-amber-400 bg-amber-500/20 px-2 py-0.5 rounded font-bold">Phổ biến</span>
                    </div>
                    <p class="text-xs text-slate-400 mt-0.5">Kiểm tra nhạc cụ, thử âm thanh tận tay trước khi thanh toán tiền mặt cho shipper.</p>
                  </div>
                </div>

                <!-- 2. VietQR Bank Transfer -->
                <div
                  (click)="selectPayment('VietQR')"
                  class="p-4 rounded-2xl border cursor-pointer transition-all flex items-start gap-3.5"
                  [ngClass]="paymentMethod === 'VietQR' ? 'border-amber-500 bg-amber-500/10 ring-1 ring-amber-500' : 'border-slate-800 bg-slate-850 hover:border-slate-700'"
                >
                  <input
                    type="radio"
                    name="payOption"
                    [checked]="paymentMethod === 'VietQR'"
                    class="mt-1 text-amber-500 cursor-pointer"
                  />
                  <div class="w-10 h-10 rounded-xl bg-slate-800 text-blue-400 flex items-center justify-center text-lg shrink-0">
                    <i class="fa-solid fa-qrcode"></i>
                  </div>
                  <div class="flex-1">
                    <div class="text-sm font-bold text-white flex items-center justify-between">
                      <span>Chuyển khoản Ngân hàng (Mã VietQR 24/7)</span>
                      <span class="text-[10px] text-blue-400 bg-blue-500/20 px-2 py-0.5 rounded font-bold">Xác nhận tự động</span>
                    </div>
                    <p class="text-xs text-slate-400 mt-0.5">Quét mã QR bằng mọi app ngân hàng (MB, Vietcombank, Techcombank...). Xử lý trong 30 giây.</p>
                  </div>
                </div>

                <!-- VietQR Detail Preview Box -->
                @if (paymentMethod === 'VietQR') {
                  <div class="p-5 rounded-2xl bg-slate-950 border border-blue-500/30 text-xs space-y-4 animate-fadeIn">
                    <div class="flex flex-col sm:flex-row items-center gap-5">
                      <!-- Dynamic QR Code -->
                      <div class="bg-white p-3 rounded-2xl shadow-xl flex items-center justify-center shrink-0">
                        <img
                          [src]="getVietQRUrl(cart.grandTotal(), 'HMN' + (customer.phone ? customer.phone.slice(-6) : '888'))"
                          alt="VietQR Mã Thanh Toán"
                          class="w-36 h-36 object-contain"
                        />
                      </div>
                      <!-- Bank Info with Copy Buttons -->
                      <div class="space-y-2 flex-1 w-full text-slate-300">
                        <div class="flex items-center justify-between">
                          <span class="text-slate-400">Ngân hàng:</span>
                          <strong class="text-white">MBBank (Ngân Hàng Quân Đội)</strong>
                        </div>
                        <div class="flex items-center justify-between">
                          <span class="text-slate-400">Số tài khoản:</span>
                          <div class="flex items-center gap-2">
                            <strong class="text-amber-400 font-mono text-sm tracking-wider">0901686868</strong>
                            <button type="button" (click)="copyText('0901686868')" class="text-xs text-slate-400 hover:text-white" title="Sao chép">
                              <i class="fa-solid fa-copy"></i>
                            </button>
                          </div>
                        </div>
                        <div class="flex items-center justify-between">
                          <span class="text-slate-400">Chủ tài khoản:</span>
                          <strong class="text-white">CTY CP NHAC CU HARMONIA</strong>
                        </div>
                        <div class="flex items-center justify-between">
                          <span class="text-slate-400">Số tiền:</span>
                          <strong class="text-rose-400 font-bold text-sm">{{ cart.formatPrice(cart.grandTotal()) }}</strong>
                        </div>
                        <div class="flex items-center justify-between">
                          <span class="text-slate-400">Nội dung CK:</span>
                          <span class="text-amber-300 font-mono font-bold">HMN {{ customer.phone || 'DAT HANG' }}</span>
                        </div>
                      </div>
                    </div>
                    @if (copySuccess()) {
                      <div class="text-[11px] text-emerald-400 text-center font-semibold bg-emerald-500/10 py-1 rounded-lg">
                        {{ copySuccess() }}
                      </div>
                    }
                  </div>
                }

                <!-- 3. MoMo / ZaloPay -->
                <div
                  (click)="selectPayment('MoMo')"
                  class="p-4 rounded-2xl border cursor-pointer transition-all flex items-start gap-3.5"
                  [ngClass]="paymentMethod === 'MoMo' ? 'border-amber-500 bg-amber-500/10 ring-1 ring-amber-500' : 'border-slate-800 bg-slate-850 hover:border-slate-700'"
                >
                  <input
                    type="radio"
                    name="payOption"
                    [checked]="paymentMethod === 'MoMo'"
                    class="mt-1 text-amber-500 cursor-pointer"
                  />
                  <div class="w-10 h-10 rounded-xl bg-slate-800 text-pink-400 flex items-center justify-center text-lg shrink-0">
                    <i class="fa-solid fa-wallet"></i>
                  </div>
                  <div class="flex-1">
                    <div class="text-sm font-bold text-white flex items-center justify-between">
                      <span>Ví Điện Tử (MoMo / ZaloPay)</span>
                      <span class="text-[10px] text-pink-400 bg-pink-500/20 px-2 py-0.5 rounded font-bold">Hoàn tiền 2%</span>
                    </div>
                    <p class="text-xs text-slate-400 mt-0.5">Thanh toán không tiền mặt bảo mật, hỗ trợ hoàn tiền qua tài khoản ví điện tử.</p>
                  </div>
                </div>

                <!-- MoMo Detail Box -->
                @if (paymentMethod === 'MoMo') {
                  <div class="p-5 rounded-2xl bg-slate-950 border border-pink-500/30 text-xs space-y-4 animate-fadeIn">
                    <div class="flex flex-col sm:flex-row items-center gap-5">
                      <!-- Dynamic MoMo QR Code -->
                      <div class="bg-white p-3 rounded-2xl shadow-xl flex items-center justify-center shrink-0 border-2 border-pink-500/30">
                        <img
                          [src]="getMoMoQRUrl(cart.grandTotal(), 'HMN' + (customer.phone ? customer.phone.slice(-6) : '888'))"
                          alt="MoMo Mã Thanh Toán"
                          class="w-36 h-36 object-contain"
                        />
                      </div>
                      <!-- MoMo Info with Copy Buttons -->
                      <div class="space-y-2 flex-1 w-full text-slate-300">
                        <div class="flex items-center justify-between">
                          <span class="text-slate-400">Ví điện tử:</span>
                          <strong class="text-pink-400 font-bold">MoMo / ZaloPay Business</strong>
                        </div>
                        <div class="flex items-center justify-between">
                          <span class="text-slate-400">Số ví hotline:</span>
                          <div class="flex items-center gap-2">
                            <strong class="text-white font-mono text-sm tracking-wider">0901686868</strong>
                            <button type="button" (click)="copyText('0901686868')" class="text-xs text-slate-400 hover:text-white" title="Sao chép">
                              <i class="fa-solid fa-copy"></i>
                            </button>
                          </div>
                        </div>
                        <div class="flex items-center justify-between">
                          <span class="text-slate-400">Chủ ví:</span>
                          <strong class="text-white">HARMONIA MUSIC STORE</strong>
                        </div>
                        <div class="flex items-center justify-between">
                          <span class="text-slate-400">Số tiền:</span>
                          <strong class="text-rose-400 font-bold text-sm">{{ cart.formatPrice(cart.grandTotal()) }}</strong>
                        </div>
                        <div class="flex items-center justify-between">
                          <span class="text-slate-400">Nội dung CK:</span>
                          <span class="text-pink-300 font-mono font-bold">HMN {{ customer.phone || 'DAT HANG' }}</span>
                        </div>
                      </div>
                    </div>
                    @if (copySuccess()) {
                      <div class="text-[11px] text-pink-400 text-center font-semibold bg-pink-500/10 py-1 rounded-lg">
                        {{ copySuccess() }}
                      </div>
                    }
                  </div>
                }

                <!-- 4. Visa / Mastercard -->
                <div
                  (click)="selectPayment('Visa')"
                  class="p-4 rounded-2xl border cursor-pointer transition-all flex items-start gap-3.5"
                  [ngClass]="paymentMethod === 'Visa' ? 'border-amber-500 bg-amber-500/10 ring-1 ring-amber-500' : 'border-slate-800 bg-slate-850 hover:border-slate-700'"
                >
                  <input
                    type="radio"
                    name="payOption"
                    [checked]="paymentMethod === 'Visa'"
                    class="mt-1 text-amber-500 cursor-pointer"
                  />
                  <div class="w-10 h-10 rounded-xl bg-slate-800 text-amber-400 flex items-center justify-center text-lg shrink-0">
                    <i class="fa-solid fa-credit-card"></i>
                  </div>
                  <div class="flex-1">
                    <div class="text-sm font-bold text-white flex items-center justify-between">
                      <span>Thẻ Quốc Tế (Visa / MasterCard / JCB)</span>
                      <span class="text-[10px] text-amber-400 bg-amber-500/20 px-2 py-0.5 rounded font-bold">3D Secure</span>
                    </div>
                    <p class="text-xs text-slate-400 mt-0.5">Thanh toán trực tuyến bảo mật thông qua cổng thanh toán quốc tế.</p>
                  </div>
                </div>

                <!-- Visa Form Box -->
                @if (paymentMethod === 'Visa') {
                  <div class="p-5 rounded-2xl bg-slate-950 border border-amber-500/30 text-xs space-y-3.5 animate-fadeIn">
                    <p class="font-bold text-amber-400 text-sm flex items-center gap-1.5">
                      <i class="fa-solid fa-lock"></i> Thông Tin Thẻ Thanh Toán
                    </p>
                    <div>
                      <label class="text-[11px] text-slate-400 block mb-1">Số thẻ thanh toán *</label>
                      <input
                        type="text"
                        [(ngModel)]="cardInfo.number"
                        name="cNumber"
                        placeholder="4123 4567 8901 2345"
                        maxlength="19"
                        class="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2 text-xs text-white font-mono focus:outline-none focus:border-amber-500"
                      />
                    </div>
                    <div class="grid grid-cols-2 gap-3">
                      <div>
                        <label class="text-[11px] text-slate-400 block mb-1">Ngày hết hạn (MM/YY) *</label>
                        <input
                          type="text"
                          [(ngModel)]="cardInfo.expiry"
                          name="cExpiry"
                          placeholder="12/28"
                          maxlength="5"
                          class="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2 text-xs text-white font-mono focus:outline-none focus:border-amber-500"
                        />
                      </div>
                      <div>
                        <label class="text-[11px] text-slate-400 block mb-1">Mã bảo mật CVV *</label>
                        <input
                          type="password"
                          [(ngModel)]="cardInfo.cvv"
                          name="cCvv"
                          placeholder="123"
                          maxlength="4"
                          class="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2 text-xs text-white font-mono focus:outline-none focus:border-amber-500"
                        />
                      </div>
                    </div>
                    <div>
                      <label class="text-[11px] text-slate-400 block mb-1">Tên chủ thẻ (Không dấu) *</label>
                      <input
                        type="text"
                        [(ngModel)]="cardInfo.name"
                        name="cName"
                        placeholder="NGUYEN VAN A"
                        class="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2 text-xs text-white uppercase focus:outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>
                }

                <!-- 5. Installment 0% -->
                <div
                  (click)="selectPayment('Installment')"
                  class="p-4 rounded-2xl border cursor-pointer transition-all flex items-start gap-3.5"
                  [ngClass]="paymentMethod === 'Installment' ? 'border-amber-500 bg-amber-500/10 ring-1 ring-amber-500' : 'border-slate-800 bg-slate-850 hover:border-slate-700'"
                >
                  <input
                    type="radio"
                    name="payOption"
                    [checked]="paymentMethod === 'Installment'"
                    class="mt-1 text-amber-500 cursor-pointer"
                  />
                  <div class="w-10 h-10 rounded-xl bg-slate-800 text-purple-400 flex items-center justify-center text-lg shrink-0">
                    <i class="fa-solid fa-calendar-check"></i>
                  </div>
                  <div class="flex-1">
                    <div class="text-sm font-bold text-white flex items-center justify-between">
                      <span>Trả Góp 0% Lãi Suất (3 - 6 - 12 Tháng)</span>
                      <span class="text-[10px] text-purple-400 bg-purple-500/20 px-2 py-0.5 rounded font-bold">0% Lãi suất</span>
                    </div>
                    <p class="text-xs text-slate-400 mt-0.5">Chia nhỏ chi phí nhạc cụ cao cấp theo từng tháng qua thẻ tín dụng liên kết.</p>
                  </div>
                </div>

                <!-- Installment Detail Box -->
                @if (paymentMethod === 'Installment') {
                  <div class="p-4 rounded-2xl bg-slate-950 border border-purple-500/30 text-xs space-y-3 animate-fadeIn">
                    <p class="font-bold text-purple-400">Chọn kỳ hạn trả góp:</p>
                    <div class="grid grid-cols-3 gap-2">
                      <button
                        type="button"
                        (click)="installmentMonths = 3"
                        class="p-2.5 rounded-xl border text-center transition"
                        [ngClass]="installmentMonths === 3 ? 'border-purple-500 bg-purple-500/20 text-white font-bold' : 'border-slate-800 text-slate-400 hover:border-slate-700'"
                      >
                        <div class="text-xs">3 Tháng</div>
                        <div class="text-[11px] text-amber-400 font-mono mt-0.5">{{ cart.formatPrice(cart.grandTotal() / 3) }}/th</div>
                      </button>
                      <button
                        type="button"
                        (click)="installmentMonths = 6"
                        class="p-2.5 rounded-xl border text-center transition"
                        [ngClass]="installmentMonths === 6 ? 'border-purple-500 bg-purple-500/20 text-white font-bold' : 'border-slate-800 text-slate-400 hover:border-slate-700'"
                      >
                        <div class="text-xs">6 Tháng</div>
                        <div class="text-[11px] text-amber-400 font-mono mt-0.5">{{ cart.formatPrice(cart.grandTotal() / 6) }}/th</div>
                      </button>
                      <button
                        type="button"
                        (click)="installmentMonths = 12"
                        class="p-2.5 rounded-xl border text-center transition"
                        [ngClass]="installmentMonths === 12 ? 'border-purple-500 bg-purple-500/20 text-white font-bold' : 'border-slate-800 text-slate-400 hover:border-slate-700'"
                      >
                        <div class="text-xs">12 Tháng</div>
                        <div class="text-[11px] text-amber-400 font-mono mt-0.5">{{ cart.formatPrice(cart.grandTotal() / 12) }}/th</div>
                      </button>
                    </div>
                    <p class="text-[11px] text-slate-400">Áp dụng cho thẻ tín dụng 25 ngân hàng đối tác: VPBank, Techcombank, VIB, Sacombank...</p>
                  </div>
                }

              </div>

            </div>

          </div>

          <!-- Right Column: Order Summary & Confirm -->
          <div class="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl space-y-6 sticky top-24">
            <h2 class="text-base font-bold text-white pb-3 border-b border-slate-800 flex items-center justify-between">
              <span>Đơn Hàng Của Bạn</span>
              <span class="text-xs text-amber-400 font-semibold">{{ cart.totalItems() }} sản phẩm</span>
            </h2>

            <!-- Items list preview -->
            <div class="space-y-3 max-h-60 overflow-y-auto pr-1">
              @for (item of cart.items(); track item.product.id) {
                <div class="flex items-center gap-3 text-xs">
                  <div class="w-12 h-12 bg-slate-850 rounded-xl p-1 flex-shrink-0 flex items-center justify-center">
                    <img [src]="item.product.image" [alt]="item.product.name" class="max-h-full max-w-full object-contain" (error)="onImgError($event, '/images/products/yamaha-c40-classic.jpg')" />
                  </div>
                  <div class="flex-1 min-w-0">
                    <p class="font-semibold text-white truncate">{{ item.product.name }}</p>
                    <p class="text-slate-400">SL: {{ item.quantity }} x {{ cart.formatPrice(item.product.price) }}</p>
                  </div>
                  <span class="font-bold text-white text-right">{{ cart.formatPrice(item.product.price * item.quantity) }}</span>
                </div>
              }
            </div>

            <!-- Total breakdown -->
            <div class="pt-4 border-t border-slate-800 space-y-2.5 text-xs">
              <div class="flex justify-between text-slate-400">
                <span>Tạm tính tiền hàng:</span>
                <span class="text-white font-medium">{{ cart.formatPrice(cart.subtotal()) }}</span>
              </div>
              @if (cart.discountAmount() > 0) {
                <div class="flex justify-between text-rose-400">
                  <span>Giảm giá voucher ({{ cart.couponCode() }}):</span>
                  <span>- {{ cart.formatPrice(cart.discountAmount()) }}</span>
                </div>
              }
              <div class="flex justify-between text-slate-400">
                <span>Phí vận chuyển bảo hiểm:</span>
                <span class="text-emerald-400 font-semibold">{{ cart.shippingFee() === 0 ? 'Miễn phí toàn quốc' : cart.formatPrice(cart.shippingFee()) }}</span>
              </div>
              <div class="pt-3 border-t border-slate-800 flex justify-between items-baseline text-sm">
                <span class="font-bold text-white">Tổng thanh toán:</span>
                <span class="text-2xl font-black text-amber-400 font-display">{{ cart.formatPrice(cart.grandTotal()) }}</span>
              </div>
              <div class="flex justify-between text-[11px] text-slate-400">
                <span>Phương thức đã chọn:</span>
                <strong class="text-amber-400">{{ getPaymentMethodTitle(paymentMethod) }}</strong>
              </div>
            </div>

            @if (errorMessage()) {
              <div class="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center gap-2">
                <i class="fa-solid fa-triangle-exclamation"></i>
                <span>{{ errorMessage() }}</span>
              </div>
            }

            <button
              type="submit"
              [disabled]="isSubmitting()"
              class="w-full py-4 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg shadow-amber-500/25 transition-all disabled:opacity-50 cursor-pointer"
            >
              @if (isSubmitting()) {
                <i class="fa-solid fa-spinner fa-spin"></i> Đang Xử Lý Thanh Toán...
              } @else {
                <i class="fa-solid fa-lock"></i>
                <span>Xác Nhận Đặt Hàng ({{ cart.formatPrice(cart.grandTotal()) }})</span>
              }
            </button>

            <div class="text-[11px] text-slate-500 text-center leading-relaxed space-y-1">
              <p><i class="fa-solid fa-shield-check text-emerald-400"></i> Cam kết 100% nhạc cụ chính hãng có chứng chỉ CO/CQ.</p>
              <p>Đổi mới 1:1 trong 30 ngày nếu có lỗi kỹ thuật từ nhà sản xuất.</p>
            </div>
          </div>

        </form>
      }

    </div>
  `
})
export class CheckoutComponent implements OnInit {
  cart = inject(CartService);
  orderService = inject(OrderService);
  auth = inject(AuthService);
  router = inject(Router);

  customer = {
    fullName: '',
    phone: '',
    email: '',
    city: 'TP. Hồ Chí Minh',
    address: '',
    notes: ''
  };

  paymentMethod: PaymentMethodType = 'COD';
  installmentMonths = 6;

  cardInfo = {
    number: '',
    expiry: '',
    cvv: '',
    name: ''
  };

  isSubmitting = signal(false);
  errorMessage = signal('');
  copySuccess = signal('');
  orderSuccess = signal(false);
  placedOrder = signal<any>(null);

  // QR Payment Confirmation States
  transactionCodeInput = '';
  isConfirmingPayment = signal(false);
  isPaymentConfirmed = signal(false);
  confirmPaymentSuccessMessage = signal('');
  confirmPaymentErrorMessage = signal('');

  ngOnInit(): void {
    const user = this.auth.currentUser();
    if (user) {
      this.customer.fullName = user.fullName || '';
      this.customer.phone = user.phone || '';
      this.customer.email = user.email || '';
      this.customer.address = user.address || '';
    }
  }

  selectPayment(method: PaymentMethodType): void {
    this.paymentMethod = method;
  }

  getPaymentMethodTitle(method?: string): string {
    switch (method) {
      case 'VietQR': return 'Chuyển khoản VietQR 24/7';
      case 'MoMo': return 'Ví MoMo / ZaloPay';
      case 'Visa': return 'Thẻ Quốc Tế (Visa/Mastercard)';
      case 'Installment': return `Trả góp 0% (${this.installmentMonths} Tháng)`;
      case 'COD':
      default:
        return 'Thanh toán khi nhận hàng (COD)';
    }
  }

  getVietQRUrl(amount: number, memo: string): string {
    const validAmount = Math.round(Number(amount) || 0);
    const validMemo = encodeURIComponent(memo || 'HARMONIA STORE');
    return `https://img.vietqr.io/image/MB-0901686868-compact2.png?amount=${validAmount}&addInfo=${validMemo}&accountName=HARMONIA%20MUSIC%20STORE`;
  }

  getMoMoQRUrl(amount: number, memo: string): string {
    const validAmount = Math.round(Number(amount) || 0);
    const validMemo = memo || 'HARMONIA MUSIC STORE';
    const momoData = `2|99|0901686868|HARMONIA MUSIC STORE|contact@harmonia.vn|0|0|${validAmount}|${validMemo}|transfer_myqr`;
    return `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(momoData)}`;
  }

  copyText(text: string): void {
    if (!text) return;
    navigator.clipboard?.writeText(text).then(() => {
      this.copySuccess.set(`Đã sao chép: "${text}"`);
      setTimeout(() => this.copySuccess.set(''), 3000);
    });
  }

  sendPaymentConfirmation(): void {
    const order = this.placedOrder();
    if (!order || !order.id) return;

    this.isConfirmingPayment.set(true);
    this.confirmPaymentErrorMessage.set('');

    this.orderService.confirmPayment(order.id, {
      transactionCode: this.transactionCodeInput.trim() || undefined,
      notes: `Khách hàng ${order.ten_nguoi_nhan} đã quét mã QR và bấm gửi xác nhận thanh toán.`
    }).subscribe({
      next: (res) => {
        this.isConfirmingPayment.set(false);
        this.isPaymentConfirmed.set(true);
        this.confirmPaymentSuccessMessage.set(res.message || 'Xác nhận chuyển tiền thành công!');
        if (res.order) {
          this.placedOrder.set({
            ...order,
            ...res.order,
            trang_thai_thanh_toan: res.order.trang_thai_thanh_toan,
            trang_thai: res.order.trang_thai
          });
        }
      },
      error: (err) => {
        this.isConfirmingPayment.set(false);
        this.confirmPaymentErrorMessage.set(err.error?.error || 'Không thể gửi xác nhận chuyển tiền. Vui lòng liên hệ hotline 0901 686 868 để được trợ giúp.');
      }
    });
  }

  submitOrder(): void {
    if (!this.customer.fullName.trim() || !this.customer.phone.trim() || !this.customer.address.trim()) {
      this.errorMessage.set('Vui lòng điền đầy đủ Họ tên, Số điện thoại và Địa chỉ nhận hàng.');
      return;
    }

    if (this.paymentMethod === 'Visa') {
      if (!this.cardInfo.number || !this.cardInfo.expiry || !this.cardInfo.cvv) {
        this.errorMessage.set('Vui lòng nhập đầy đủ thông tin thẻ tín dụng/ghi nợ.');
        return;
      }
    }

    this.isSubmitting.set(true);
    this.errorMessage.set('');

    const currentUserId = this.auth.currentUser()?.id;
    const orderPayload = {
      userId: currentUserId || null,
      customer: this.customer,
      items: this.cart.items().map(i => ({
        id: i.product.id,
        name: i.product.name,
        price: i.product.price,
        quantity: i.quantity,
        image: i.product.image
      })),
      subtotal: this.cart.subtotal(),
      shippingFee: this.cart.shippingFee(),
      discount: this.cart.discountAmount(),
      couponCode: this.cart.couponCode() || null,
      total: this.cart.grandTotal(),
      paymentMethod: this.paymentMethod
    };

    this.orderService.placeOrder(orderPayload).subscribe({
      next: (res) => {
        this.placedOrder.set(res.order);
        this.orderSuccess.set(true);
        this.cart.clearCart();
        this.isSubmitting.set(false);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      },
      error: (err) => {
        this.errorMessage.set('Lỗi khi đặt hàng: ' + (err.error?.error || 'Vui lòng kiểm tra lại kết nối'));
        this.isSubmitting.set(false);
      }
    });
  }

  onImgError(event: any, fallback: string): void {
    event.target.src = fallback;
  }
}
