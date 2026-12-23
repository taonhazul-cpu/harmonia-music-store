import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CartService } from '../../services/cart.service';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <!-- Page Header / Breadcrumb -->
    <div class="bg-slate-950 border-b border-slate-800 py-8">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex items-center gap-2 text-xs text-slate-400 mb-2">
          <a routerLink="/" class="hover:text-amber-400">Trang Chủ</a>
          <span>/</span>
          <span class="text-amber-400 font-semibold">Giỏ Hàng Của Bạn</span>
        </div>
        <h1 class="text-3xl font-black text-white font-display">Giỏ Hàng ({{ cart.totalItems() }} sản phẩm)</h1>
      </div>
    </div>

    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      @if (cart.items().length === 0) {
        <div class="bg-slate-900 border border-slate-800 rounded-3xl p-12 text-center max-w-xl mx-auto space-y-5">
          <div class="w-20 h-20 rounded-full bg-slate-800 text-amber-500 flex items-center justify-center text-3xl mx-auto shadow-inner">
            <i class="fa-solid fa-cart-shopping"></i>
          </div>
          <h2 class="text-2xl font-bold text-white">Giỏ hàng của bạn đang trống</h2>
          <p class="text-sm text-slate-400">
            Hãy khám phá các mẫu đàn Guitar, Piano, Trống và Kèn Saxophone chính hãng với ưu đãi tốt nhất hôm nay!
          </p>
          <a routerLink="/san-pham" class="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm shadow-lg shadow-amber-500/20 transition-all">
            Khám Phá Cửa Hàng Ngay <i class="fa-solid fa-arrow-right"></i>
          </a>
        </div>
      } @else {
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

          <!-- Items List (Left) -->
          <div class="lg:col-span-8 bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-xl">
            <div class="p-6 border-b border-slate-800 flex items-center justify-between">
              <span class="font-bold text-white text-base">Danh Sách Mặt Hàng</span>
              <button (click)="cart.clearCart()" class="text-xs text-rose-400 hover:underline flex items-center gap-1">
                <i class="fa-solid fa-trash-can"></i> Xóa tất cả
              </button>
            </div>

            <div class="divide-y divide-slate-800">
              @for (item of cart.items(); track item.product.id) {
                <div class="p-6 flex flex-col sm:flex-row items-center gap-6">

                  <!-- Image -->
                  <div class="w-24 h-24 bg-slate-850 rounded-2xl p-2 flex-shrink-0 flex items-center justify-center">
                    <img [src]="item.product.image" [alt]="item.product.name" class="max-h-full max-w-full object-contain" (error)="onImgError($event, '/images/products/yamaha-c40-classic.jpg')" />
                  </div>

                  <!-- Info -->
                  <div class="flex-1 space-y-1 text-center sm:text-left">
                    <span class="text-xs text-amber-500 font-bold uppercase tracking-wider">{{ item.product.brand }}</span>
                    <a [routerLink]="['/san-pham', item.product.slug]" class="font-bold text-white hover:text-amber-400 text-sm block transition-colors">
                      {{ item.product.name }}
                    </a>
                    <div class="text-xs text-slate-400">Đơn giá: <strong class="text-slate-200">{{ cart.formatPrice(item.product.price) }}</strong></div>
                  </div>

                  <!-- Quantity Controls -->
                  <div class="flex items-center bg-slate-800 border border-slate-700 rounded-xl overflow-hidden">
                    <button
                      (click)="cart.updateQuantity(item.product.id, item.quantity - 1)"
                      class="w-8 h-8 flex items-center justify-center text-slate-400 hover:text-white"
                    >
                      <i class="fa-solid fa-minus text-xs"></i>
                    </button>
                    <span class="w-10 text-center text-xs font-bold text-white">{{ item.quantity }}</span>
                    <button
                      (click)="cart.updateQuantity(item.product.id, item.quantity + 1)"
                      class="w-8 h-8 flex items-center justify-center text-slate-400 hover:text-white"
                    >
                      <i class="fa-solid fa-plus text-xs"></i>
                    </button>
                  </div>

                  <!-- Subtotal & Remove -->
                  <div class="text-right flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto gap-2">
                    <div class="text-base font-extrabold text-amber-400 font-display">
                      {{ cart.formatPrice(item.product.price * item.quantity) }}
                    </div>
                    <button
                      (click)="cart.removeFromCart(item.product.id)"
                      class="text-xs text-slate-500 hover:text-rose-400 transition-colors p-1"
                      title="Xóa khỏi giỏ hàng"
                    >
                      <i class="fa-solid fa-xmark text-sm"></i>
                    </button>
                  </div>

                </div>
              }
            </div>

            <!-- Bottom Back Link -->
            <div class="p-6 bg-slate-850/50 border-t border-slate-800 flex justify-between items-center text-xs">
              <a routerLink="/san-pham" class="text-amber-400 hover:underline flex items-center gap-1.5 font-semibold">
                <i class="fa-solid fa-arrow-left"></i> Tiếp tục chọn thêm nhạc cụ
              </a>
              <span class="text-slate-400">Đã cập nhật tự động</span>
            </div>
          </div>

          <!-- Order Summary (Right) -->
          <div class="lg:col-span-4 space-y-6">

            <!-- Voucher Box -->
            <div class="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-3">
              <h3 class="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                <i class="fa-solid fa-ticket text-amber-500"></i> Mã Khuyến Mãi / Voucher
              </h3>
              <div class="flex gap-2">
                <input
                  type="text"
                  [(ngModel)]="couponInput"
                  placeholder="Nhập HARMONIA10, FREESHIP..."
                  class="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white uppercase placeholder:normal-case placeholder-slate-400 focus:outline-none focus:border-amber-500"
                />
                <button
                  (click)="applyCoupon()"
                  class="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition-colors"
                >
                  Áp Dụng
                </button>
              </div>
              @if (couponMessage) {
                <p class="text-xs" [ngClass]="isCouponValid ? 'text-emerald-400' : 'text-rose-400'">
                  {{ couponMessage }}
                </p>
              }
            </div>

            <!-- Summary Breakdown -->
            <div class="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
              <h3 class="font-bold text-white text-base pb-3 border-b border-slate-800">
                Tóm Tắt Đơn Hàng
              </h3>

              <div class="space-y-3 text-sm">
                <div class="flex justify-between text-slate-400">
                  <span>Tạm tính ({{ cart.totalItems() }} món):</span>
                  <span class="text-white font-semibold">{{ cart.formatPrice(cart.subtotal()) }}</span>
                </div>

                @if (cart.discountAmount() > 0) {
                  <div class="flex justify-between text-rose-400">
                    <span>Giảm giá voucher:</span>
                    <span class="font-semibold">- {{ cart.formatPrice(cart.discountAmount()) }}</span>
                  </div>
                }

                <div class="flex justify-between text-slate-400">
                  <span>Phí vận chuyển:</span>
                  <span class="text-white font-semibold">
                    {{ cart.shippingFee() === 0 ? 'Miễn phí' : cart.formatPrice(cart.shippingFee()) }}
                  </span>
                </div>

                <div class="pt-4 border-t border-slate-800 flex justify-between items-baseline">
                  <span class="text-base font-bold text-white">Tổng cộng:</span>
                  <div class="text-right">
                    <div class="text-2xl font-black text-amber-400 font-display">
                      {{ cart.formatPrice(cart.grandTotal()) }}
                    </div>
                    <span class="text-[11px] text-slate-400">(Đã bao gồm VAT)</span>
                  </div>
                </div>
              </div>

              <a
                routerLink="/thanh-toan"
                class="w-full py-4 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg shadow-amber-500/25 transition-all hover:-translate-y-0.5 text-center mt-4"
              >
                Tiến Hành Thanh Toán <i class="fa-solid fa-arrow-right"></i>
              </a>

              <div class="pt-2 text-center text-xs text-slate-400 flex items-center justify-center gap-2">
                <i class="fa-solid fa-shield-halved text-amber-500"></i> Thanh toán an toàn và bảo mật 100%
              </div>
            </div>

          </div>

        </div>
      }
    </div>
  `
})
export class CartComponent {
  cart = inject(CartService);
  couponInput = '';
  couponMessage = '';
  isCouponValid = false;

  applyCoupon(): void {
    const res = this.cart.applyCoupon(this.couponInput);
    this.couponMessage = res.message;
    this.isCouponValid = res.success;
  }

  onImgError(event: any, fallback: string): void {
    event.target.src = fallback;
  }
}
