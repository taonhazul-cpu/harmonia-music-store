import { Component, OnInit, OnDestroy, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ProductService } from '../../services/product.service';
import { ArticleService } from '../../services/article.service';
import { CartService } from '../../services/cart.service';
import { Product, Category, Brand, Article } from '../../models/music.model';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="flex flex-col min-h-screen bg-slate-950 text-white">

      <!-- ======================================================== -->
      <!-- 1. HERO BANNER SLIDER SECTION                            -->
      <!-- ======================================================== -->
      <section class="relative bg-slate-950 overflow-hidden pt-8 pb-16 lg:pt-14 lg:pb-24 border-b border-slate-800">
        <!-- Ambient Background Glow -->
        <div class="absolute -top-40 -left-40 w-96 h-96 bg-amber-500/15 rounded-full filter blur-3xl pointer-events-none"></div>
        <div class="absolute -bottom-40 -right-40 w-96 h-96 bg-amber-600/10 rounded-full filter blur-3xl pointer-events-none"></div>

        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">

          <!-- Slides Container (Khung viền cố định kích thước, không bị co giật khi chuyển slide) -->
          <div class="relative overflow-hidden rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl min-h-[580px] sm:min-h-[520px] lg:h-[500px] xl:h-[520px] flex items-center">
            @for (slide of bannerSlides; track slide.id; let idx = $index) {
              <div
                class="w-full h-full transition-all duration-700 ease-in-out flex items-center"
                [ngClass]="currentSlide() === idx ? 'opacity-100 relative z-10 pointer-events-auto' : 'opacity-0 absolute inset-0 z-0 pointer-events-none'"
              >
                <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center w-full h-full p-6 sm:p-10 lg:p-12 xl:p-14">

                  <!-- Slide Left Copy (Căn chỉnh vừa vặn với khung border) -->
                  <div class="lg:col-span-7 flex flex-col justify-center space-y-4 sm:space-y-5 text-center lg:text-left">
                    <div>
                      <div class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-semibold uppercase tracking-wider">
                        <span class="w-2 h-2 rounded-full bg-amber-400 animate-ping"></span>
                        {{ slide.badge }}
                      </div>
                    </div>

                    <h1 class="text-3xl sm:text-5xl lg:text-5xl xl:text-6xl font-black text-white tracking-tight font-display leading-tight min-h-[3.5rem] sm:min-h-[5.5rem] lg:min-h-[6.5rem] flex flex-col justify-center">
                      <span>{{ slide.title }}</span>
                      <span class="bg-gradient-to-r from-amber-400 via-amber-200 to-amber-500 bg-clip-text text-transparent">
                        {{ slide.subtitle }}
                      </span>
                    </h1>

                    <p class="text-slate-300 text-xs sm:text-sm lg:text-base max-w-xl mx-auto lg:mx-0 leading-relaxed min-h-[2.5rem] sm:min-h-[3rem] line-clamp-2">
                      {{ slide.description }}
                    </p>

                    <!-- CTA Buttons -->
                    <div class="flex flex-wrap items-center justify-center lg:justify-start gap-3 sm:gap-4 pt-1">
                      <a
                        [routerLink]="slide.link"
                        class="px-6 sm:px-8 py-3 sm:py-3.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-extrabold text-xs sm:text-sm shadow-xl shadow-amber-500/25 transition-all transform hover:-translate-y-0.5 flex items-center gap-2 cursor-pointer"
                      >
                        <i class="fa-solid fa-bag-shopping"></i> Khám Phá Ngay
                      </a>
                      <a
                        routerLink="/lien-he"
                        class="px-5 sm:px-7 py-3 sm:py-3.5 rounded-xl bg-slate-800 hover:bg-slate-750 border border-slate-700 text-slate-200 font-semibold text-xs sm:text-sm transition-all flex items-center gap-2 cursor-pointer"
                      >
                        <i class="fa-solid fa-store text-amber-400"></i> Thử Đàn Tại Store
                      </a>
                    </div>

                    <!-- Quick Stats -->
                    <div class="grid grid-cols-3 gap-2 sm:gap-4 pt-4 border-t border-slate-800 text-center lg:text-left">
                      <div>
                        <div class="text-xl sm:text-2xl font-black text-amber-400 font-display">100%</div>
                        <div class="text-[10px] sm:text-[11px] text-slate-400 uppercase tracking-wider mt-0.5">Chính Hãng</div>
                      </div>
                      <div>
                        <div class="text-xl sm:text-2xl font-black text-white font-display">15+</div>
                        <div class="text-[10px] sm:text-[11px] text-slate-400 uppercase tracking-wider mt-0.5">Năm Uy Tín</div>
                      </div>
                      <div>
                        <div class="text-xl sm:text-2xl font-black text-amber-400 font-display">5 Năm</div>
                        <div class="text-[10px] sm:text-[11px] text-slate-400 uppercase tracking-wider mt-0.5">Bảo Hành Cao Cấp</div>
                      </div>
                    </div>
                  </div>

                  <!-- Slide Right Image Highlight (Vừa khít bên trong border) -->
                  <div class="lg:col-span-5 relative flex items-center justify-center h-full">
                    <div class="relative w-full max-w-xs sm:max-w-sm lg:max-w-md h-[260px] sm:h-[300px] lg:h-[340px] xl:h-[360px] rounded-3xl overflow-hidden border border-slate-750 shadow-2xl bg-slate-950 flex items-center justify-center group">
                      <div class="absolute inset-0 bg-amber-500/15 rounded-3xl filter blur-xl pointer-events-none"></div>
                      <img
                        [src]="slide.image"
                        [alt]="slide.title"
                        class="w-full h-full object-cover object-center rounded-3xl transition-transform duration-700 group-hover:scale-105"
                        (error)="onImgError($event, '/images/banner/hero-guitar.jpg')"
                      />
                      <div class="absolute bottom-3 left-3 right-3 p-3 rounded-2xl bg-slate-900/90 backdrop-blur-md border border-slate-700/70 flex items-center justify-between z-10 shadow-lg">
                        <div class="overflow-hidden pr-2">
                          <p class="text-[10px] text-amber-400 font-bold uppercase tracking-wider truncate">{{ slide.tag }}</p>
                          <p class="font-bold text-xs text-white truncate">{{ slide.highlight }}</p>
                        </div>
                        <a [routerLink]="slide.link" class="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-amber-500 text-slate-950 flex items-center justify-center hover:bg-amber-400 transition flex-shrink-0 cursor-pointer">
                          <i class="fa-solid fa-arrow-right text-xs"></i>
                        </a>
                      </div>
                    </div>
                  </div>

                </div>
              </div>
            }

            <!-- Slider Navigation Controls (Dots) -->
            <div class="absolute bottom-3 left-0 right-0 flex items-center justify-center gap-2 z-20">
              @for (slide of bannerSlides; track slide.id; let idx = $index) {
                <button
                  (click)="setSlide(idx)"
                  class="h-2 rounded-full transition-all duration-300 cursor-pointer"
                  [ngClass]="currentSlide() === idx ? 'w-8 bg-amber-500' : 'w-2.5 bg-slate-700 hover:bg-slate-600'"
                  [title]="'Slide ' + (idx + 1)"
                ></button>
              }
            </div>

            <!-- Prev / Next Arrows -->
            <button
              (click)="prevSlide()"
              class="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-slate-950/70 hover:bg-amber-500 hover:text-slate-950 text-white flex items-center justify-center transition backdrop-blur-sm z-20 border border-slate-700 cursor-pointer shadow-lg"
              title="Slide trước"
            >
              <i class="fa-solid fa-chevron-left text-xs"></i>
            </button>
            <button
              (click)="nextSlide()"
              class="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-slate-950/70 hover:bg-amber-500 hover:text-slate-950 text-white flex items-center justify-center transition backdrop-blur-sm z-20 border border-slate-700 cursor-pointer shadow-lg"
              title="Slide kế tiếp"
            >
              <i class="fa-solid fa-chevron-right text-xs"></i>
            </button>

          </div>

        </div>
      </section>

      <!-- ======================================================== -->
      <!-- 2. SẢN PHẨM GIẢM GIÁ (FLASH SALE SECTION)                -->
      <!-- ======================================================== -->
      <section class="py-16 bg-slate-900 border-b border-slate-800">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">

          <!-- Section Header with Flash Sale Countdown -->
          <div class="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-4 border-b border-slate-800">
            <div>
              <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/15 border border-rose-500/30 text-rose-400 text-xs font-bold uppercase tracking-wider mb-2">
                <i class="fa-solid fa-bolt-lightning text-rose-400 animate-bounce"></i>
                Săn Ưu Đãi Giờ Vàng
              </div>
              <h2 class="text-3xl font-black text-white font-display">Sản Phẩm Giảm Giá Sốc</h2>
              <p class="text-xs text-slate-400 mt-1">Các mẫu đàn và nhạc cụ đang được áp dụng mức giá chiết khấu đặc biệt</p>
            </div>

            <!-- Countdown Timer -->
            <div class="flex items-center gap-3 bg-slate-950 px-5 py-3 rounded-2xl border border-slate-800 self-start md:self-auto shadow-inner">
              <span class="text-xs font-semibold text-slate-400 uppercase">Kết thúc sau:</span>
              <div class="flex items-center gap-1.5 font-mono font-bold text-sm text-white">
                <span class="w-8 h-8 rounded-lg bg-slate-850 flex items-center justify-center text-amber-400">{{ countdownHours() }}</span>
                <span>:</span>
                <span class="w-8 h-8 rounded-lg bg-slate-850 flex items-center justify-center text-amber-400">{{ countdownMinutes() }}</span>
                <span>:</span>
                <span class="w-8 h-8 rounded-lg bg-slate-850 flex items-center justify-center text-amber-400">{{ countdownSeconds() }}</span>
              </div>
            </div>
          </div>

          <!-- Discounted Products Carousel / Grid -->
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            @for (product of discountedProducts(); track product.id) {
              <div class="group bg-slate-950 border border-slate-800 hover:border-rose-500/50 rounded-3xl overflow-hidden flex flex-col transition-all hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-rose-500/10 relative">

                <!-- Discount Badge -->
                <div class="absolute top-3.5 left-3.5 z-10 flex flex-col gap-1 items-start">
                  <span class="px-2.5 py-1 rounded-xl bg-gradient-to-r from-rose-600 to-rose-500 text-white font-black text-xs shadow-lg flex items-center gap-1">
                    <i class="fa-solid fa-tag text-[10px]"></i> {{ product.discount || '-15%' }}
                  </span>
                  @if (product.badge) {
                    <span class="px-2 py-0.5 rounded-lg bg-amber-500/20 text-amber-400 text-[10px] font-bold border border-amber-500/30">
                      {{ product.badge }}
                    </span>
                  }
                </div>

                <!-- Product Image -->
                <div class="relative aspect-square overflow-hidden bg-slate-900 p-6 flex items-center justify-center border-b border-slate-850">
                  <a [routerLink]="['/san-pham', product.slug]" class="w-full h-full flex items-center justify-center">
                    <img
                      [src]="product.image"
                      [alt]="product.name"
                      class="max-h-full max-w-full object-contain group-hover:scale-110 transition-transform duration-500"
                      (error)="onImgError($event, '/images/products/fender-player-stratocaster.jpg')"
                    />
                  </a>
                  <!-- Quick actions on hover -->
                  <div class="absolute inset-0 bg-slate-950/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3 backdrop-blur-[2px]">
                    <a
                      [routerLink]="['/san-pham', product.slug]"
                      class="w-10 h-10 rounded-full bg-white text-slate-950 flex items-center justify-center hover:bg-amber-400 transition shadow-lg"
                      title="Xem chi tiết"
                    >
                      <i class="fa-solid fa-eye text-xs"></i>
                    </a>
                    <button
                      (click)="cart.addToCart(product)"
                      class="w-10 h-10 rounded-full bg-rose-600 text-white flex items-center justify-center hover:bg-rose-500 transition shadow-lg"
                      title="Thêm vào giỏ"
                    >
                      <i class="fa-solid fa-cart-plus text-xs"></i>
                    </button>
                  </div>
                </div>

                <!-- Product Info -->
                <div class="p-5 flex flex-col flex-1 justify-between space-y-3">
                  <div>
                    <div class="flex items-center justify-between text-[11px] text-slate-400 mb-1">
                      <span class="font-bold text-amber-400 uppercase tracking-wider">{{ product.brand }}</span>
                      <span class="flex items-center gap-1 text-amber-400">
                        <i class="fa-solid fa-star text-[10px]"></i> {{ product.rating || 5.0 }} ({{ product.reviews || 24 }})
                      </span>
                    </div>

                    <h3 class="font-bold text-sm text-white group-hover:text-amber-400 transition-colors line-clamp-2 leading-snug">
                      <a [routerLink]="['/san-pham', product.slug]">{{ product.name }}</a>
                    </h3>
                  </div>

                  <!-- Price & Progress bar -->
                  <div class="space-y-3 pt-2 border-t border-slate-850">
                    <div class="flex items-baseline justify-between">
                      <div>
                        <div class="text-lg font-black text-rose-400 font-display">
                          {{ cart.formatPrice(product.price) }}
                        </div>
                        @if (product.oldPrice) {
                          <div class="text-xs text-slate-500 line-through">
                            {{ cart.formatPrice(product.oldPrice) }}
                          </div>
                        }
                      </div>
                      <span class="text-[11px] text-emerald-400 font-semibold bg-emerald-500/10 px-2 py-0.5 rounded">
                        Tiết kiệm {{ cart.formatPrice((product.oldPrice || product.price * 1.2) - product.price) }}
                      </span>
                    </div>

                    <!-- Progress of Sale -->
                    <div>
                      <div class="flex items-center justify-between text-[10px] text-slate-400 mb-1">
                        <span>Đã bán <strong class="text-white">{{ product.sold || 35 }}</strong></span>
                        <span>Còn <strong class="text-amber-400">{{ product.stock || 8 }}</strong> chiếc</span>
                      </div>
                      <div class="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                        <div class="bg-gradient-to-r from-rose-500 to-amber-500 h-full rounded-full w-3/4"></div>
                      </div>
                    </div>

                    <!-- Add to Cart CTA -->
                    <button
                      (click)="cart.addToCart(product)"
                      class="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-rose-600 text-slate-200 hover:text-white font-bold text-xs transition-all flex items-center justify-center gap-2 border border-slate-800 hover:border-transparent active:scale-95"
                    >
                      <i class="fa-solid fa-cart-shopping"></i> Mua Với Giá Ưu Đãi
                    </button>
                  </div>
                </div>

              </div>
            }
          </div>

          <div class="text-center pt-4">
            <a routerLink="/san-pham" class="inline-flex items-center gap-2 px-8 py-3.5 rounded-2xl bg-slate-850 hover:bg-slate-800 text-slate-200 hover:text-white text-xs font-bold transition border border-slate-700 shadow-md">
              <span>Xem Tất Cả {{ discountedProducts().length }} Nhạc Cụ Giảm Giá</span>
              <i class="fa-solid fa-arrow-right text-amber-500"></i>
            </a>
          </div>

        </div>
      </section>

      <!-- ======================================================== -->
      <!-- 3. HÃNG THƯƠNG HIỆU (BRANDS SHOWCASE SECTION)             -->
      <!-- ======================================================== -->
      <section class="py-16 bg-slate-950 border-b border-slate-800">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">

          <div class="text-center max-w-2xl mx-auto space-y-2">
            <span class="text-amber-500 font-bold text-xs uppercase tracking-widest">Thương Hiệu Hợp Tác</span>
            <h2 class="text-3xl font-black text-white font-display">Các Hãng Nhạc Cụ Huyền Thoại Thế Giới</h2>
            <p class="text-slate-400 text-xs sm:text-sm">Phân phối chính hãng 100% từ những nhà sản xuất nhạc cụ trứ danh toàn cầu</p>
          </div>

          <!-- Brand Cards Grid -->
          <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-4">
            @for (brand of brandList; track brand.name) {
              <a
                [routerLink]="['/san-pham']"
                [queryParams]="{ brand: brand.name }"
                class="group p-5 rounded-2xl bg-slate-900 hover:bg-slate-850 border border-slate-800 hover:border-amber-500/50 text-center transition-all hover:-translate-y-1.5 shadow-md hover:shadow-xl hover:shadow-amber-500/10 flex flex-col items-center justify-between"
              >
                <!-- Brand Icon -->
                <div class="w-12 h-12 rounded-xl bg-slate-800 group-hover:bg-amber-500 text-amber-400 group-hover:text-slate-950 flex items-center justify-center text-xl transition-all mb-3 shadow-inner">
                  <i class="fa-solid" [ngClass]="brand.icon"></i>
                </div>

                <!-- Brand Name -->
                <div class="space-y-1">
                  <h3 class="font-extrabold text-sm text-white group-hover:text-amber-400 transition-colors uppercase tracking-wider">
                    {{ brand.name }}
                  </h3>
                  <p class="text-[11px] text-slate-400 font-medium">{{ brand.origin }}</p>
                </div>

                <span class="mt-3 text-[10px] text-amber-400/80 bg-amber-500/10 px-2 py-0.5 rounded-full font-semibold">
                  {{ brand.tag }}
                </span>
              </a>
            }
          </div>

          <!-- Brand Assurance Strip -->
          <div class="p-6 rounded-2xl bg-slate-900/60 border border-slate-800/80 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-400">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center text-lg shrink-0">
                <i class="fa-solid fa-certificate"></i>
              </div>
              <span>Cam kết cung cấp chứng nhận xuất xứ CO/CQ từ nhà sản xuất cho mọi sản phẩm.</span>
            </div>
            <a routerLink="/san-pham" class="font-bold text-amber-400 hover:underline flex items-center gap-1 shrink-0">
              Khám phá theo thương hiệu <i class="fa-solid fa-arrow-right text-[10px]"></i>
            </a>
          </div>

        </div>
      </section>

      <!-- ======================================================== -->
      <!-- 4. SẢN PHẨM NỔI BẬT (FEATURED PRODUCTS SECTION)          -->
      <!-- ======================================================== -->
      <section class="py-16 bg-slate-900 border-b border-slate-800">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">

          <!-- Section Header & Filter Tabs -->
          <div class="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-2">
            <div>
              <span class="text-amber-500 font-bold text-xs uppercase tracking-widest">Sản Phẩm Tiêu Biểu</span>
              <h2 class="text-3xl font-black text-white font-display mt-1">Nhạc Cụ Bán Chạy Nhất Showroom</h2>
              <p class="text-xs text-slate-400 mt-1">Được lựa chọn bởi các nghệ sĩ và giảng viên âm nhạc hàng đầu</p>
            </div>

            <!-- Category Filter Tabs -->
            <div class="flex flex-wrap gap-2">
              @for (tab of tabs; track tab.key) {
                <button
                  (click)="activeTab.set(tab.key)"
                  [ngClass]="activeTab() === tab.key ? 'bg-amber-500 text-slate-950 font-bold shadow-md shadow-amber-500/20' : 'bg-slate-800 text-slate-300 hover:bg-slate-750 hover:text-white'"
                  class="px-4 py-2 rounded-xl text-xs font-semibold transition-all"
                >
                  {{ tab.label }}
                </button>
              }
            </div>
          </div>

          <!-- Products Grid -->
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            @for (product of filteredFeaturedProducts(); track product.id) {
              <div class="group bg-slate-950 border border-slate-800 hover:border-amber-500/50 rounded-3xl overflow-hidden flex flex-col transition-all hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-amber-500/10">

                <!-- Image container with badges -->
                <div class="relative aspect-square overflow-hidden bg-slate-900 p-6 flex items-center justify-center border-b border-slate-850">
                  @if (product.badge) {
                    <span class="absolute top-3 right-3 z-10 px-2.5 py-1 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-400 font-bold text-xs backdrop-blur-md">
                      {{ product.badge }}
                    </span>
                  }
                  <a [routerLink]="['/san-pham', product.slug]" class="w-full h-full flex items-center justify-center">
                    <img
                      [src]="product.image"
                      [alt]="product.name"
                      class="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-500"
                      (error)="onImgError($event, '/images/products/yamaha-c40-classic.jpg')"
                    />
                  </a>
                </div>

                <!-- Info Body -->
                <div class="p-5 flex flex-col flex-1 justify-between space-y-4">
                  <div>
                    <div class="flex items-center justify-between text-xs text-slate-400 mb-1.5">
                      <span class="font-bold text-amber-500">{{ product.brand }}</span>
                      <span class="flex items-center gap-1 text-amber-400 font-semibold text-[11px]">
                        <i class="fa-solid fa-star text-[10px]"></i> {{ product.rating || 5.0 }} ({{ product.reviews || 0 }})
                      </span>
                    </div>

                    <a [routerLink]="['/san-pham', product.slug]" class="font-bold text-sm text-white group-hover:text-amber-400 transition-colors line-clamp-2 leading-snug">
                      {{ product.name }}
                    </a>

                    <span class="inline-block mt-2 text-[11px] text-slate-400 bg-slate-900 px-2.5 py-1 rounded-lg">
                      {{ product.category }}
                    </span>
                  </div>

                  <!-- Price & Add to Cart -->
                  <div class="pt-3 border-t border-slate-850 flex items-center justify-between">
                    <div>
                      <div class="text-base font-black text-amber-400 font-display">
                        {{ cart.formatPrice(product.price) }}
                      </div>
                      @if (product.oldPrice) {
                        <div class="text-xs text-slate-500 line-through">
                          {{ cart.formatPrice(product.oldPrice) }}
                        </div>
                      }
                    </div>

                    <button
                      (click)="cart.addToCart(product)"
                      title="Thêm vào giỏ hàng"
                      class="px-3.5 py-2 rounded-xl bg-slate-850 hover:bg-amber-500 text-slate-200 hover:text-slate-950 font-bold text-xs flex items-center gap-1.5 transition-all shadow-sm active:scale-95 border border-slate-750"
                    >
                      <i class="fa-solid fa-cart-plus"></i> + Giỏ
                    </button>
                  </div>
                </div>

              </div>
            }
          </div>

          <div class="text-center pt-4">
            <a routerLink="/san-pham" class="inline-flex items-center gap-2 px-8 py-3.5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold transition shadow-lg shadow-amber-500/20">
              <span>Xem Tất Cả {{ allProducts.length }} Sản Phẩm Trong Cửa Hàng</span>
              <i class="fa-solid fa-arrow-right"></i>
            </a>
          </div>

        </div>
      </section>

      <!-- ======================================================== -->
      <!-- 5. GIỚI THIỆU (ABOUT US SECTION)                         -->
      <!-- ======================================================== -->
      <section class="py-16 bg-slate-950 border-b border-slate-800 relative overflow-hidden">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-12">

          <div class="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <!-- Left Info Content -->
            <div class="lg:col-span-6 space-y-6">
              <span class="text-amber-500 font-bold text-xs uppercase tracking-widest">Về Chúng Tôi</span>
              <h2 class="text-3xl sm:text-4xl font-black text-white font-display leading-tight">
                Harmonia Music Store - Nơi Khởi Đầu Mọi Giấc Mơ Âm Nhạc
              </h2>
              <p class="text-slate-300 text-sm sm:text-base leading-relaxed">
                Được thành lập từ năm 2011, Harmonia tự hào là một trong những trung tâm phân phối nhạc cụ chính hãng uy tín hàng đầu tại Việt Nam. Chúng tôi cam kết mang đến những cây đàn đạt chuẩn âm thanh quốc tế cùng chính sách hậu mãi trọn vẹn nhất cho cộng đồng yêu nhạc.
              </p>

              <!-- Highlights list -->
              <div class="space-y-4 pt-2">
                <div class="flex items-start gap-3.5">
                  <div class="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center shrink-0 mt-0.5">
                    <i class="fa-solid fa-award text-sm"></i>
                  </div>
                  <div>
                    <h4 class="font-bold text-white text-sm">Ủy Quyền Chính Hãng Quốc Tế</h4>
                    <p class="text-xs text-slate-400 mt-0.5">Nhập khẩu trực tiếp từ Fender, Yamaha, Gibson, Roland, Steinway & Sons có CO/CQ hợp pháp.</p>
                  </div>
                </div>

                <div class="flex items-start gap-3.5">
                  <div class="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center shrink-0 mt-0.5">
                    <i class="fa-solid fa-sliders text-sm"></i>
                  </div>
                  <div>
                    <h4 class="font-bold text-white text-sm">Căn Chỉnh & Setup Phím Đàn Trọn Đời</h4>
                    <p class="text-xs text-slate-400 mt-0.5">Đội ngũ kỹ thuật viên lành nghề luôn sẵn sàng hiệu chỉnh cần đàn, action và âm sắc tối ưu cho bạn.</p>
                  </div>
                </div>

                <div class="flex items-start gap-3.5">
                  <div class="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center shrink-0 mt-0.5">
                    <i class="fa-solid fa-door-open text-sm"></i>
                  </div>
                  <div>
                    <h4 class="font-bold text-white text-sm">Phòng Thử Nhạc Cụ Cách Âm Tiêu Chuẩn</h4>
                    <p class="text-xs text-slate-400 mt-0.5">Không gian trải nghiệm âm thanh chân thực trước khi quyết định rước cây đàn yêu thích về nhà.</p>
                  </div>
                </div>
              </div>

              <div class="pt-2 flex items-center gap-4">
                <a routerLink="/gioi-thieu" class="px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition">
                  Tìm Hiểu Chi Tiết Về Chúng Tôi
                </a>
                <a routerLink="/lien-he" class="px-6 py-3 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-300 font-semibold text-xs transition">
                  Ghé Thăm Showroom
                </a>
              </div>
            </div>

            <!-- Right Visual Highlight -->
            <div class="lg:col-span-6 relative">
              <div class="grid grid-cols-2 gap-4">
                <div class="space-y-4">
                  <div class="rounded-2xl overflow-hidden border border-slate-800 shadow-xl h-48 bg-slate-900">
                    <img src="/images/banner/banner-yamaha-piano.jpg" alt="Phòng Trưng Bày Piano" class="w-full h-full object-cover hover:scale-105 transition duration-500" />
                  </div>
                  <div class="p-5 rounded-2xl bg-slate-900 border border-slate-800 text-center space-y-1">
                    <div class="text-3xl font-black text-amber-400 font-display">50.000+</div>
                    <div class="text-xs text-slate-400">Khách Hàng Toàn Quốc Hài Lòng</div>
                  </div>
                </div>
                <div class="space-y-4 pt-8">
                  <div class="p-5 rounded-2xl bg-slate-900 border border-slate-800 text-center space-y-1">
                    <div class="text-3xl font-black text-white font-display">100%</div>
                    <div class="text-xs text-slate-400">Đền Gấp 10 Nếu Hàng Nhái</div>
                  </div>
                  <div class="rounded-2xl overflow-hidden border border-slate-800 shadow-xl h-48 bg-slate-900">
                    <img src="/images/banner/banner-fender-rock.jpg" alt="Showroom Guitar" class="w-full h-full object-cover hover:scale-105 transition duration-500" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 4 Feature Badges Bottom -->
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-6 border-t border-slate-800/80">
            <div class="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center gap-4">
              <div class="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center text-xl shrink-0">
                <i class="fa-solid fa-truck-fast"></i>
              </div>
              <div>
                <h4 class="font-bold text-white text-xs">Giao Hàng Chống Sốc</h4>
                <p class="text-[11px] text-slate-400 mt-0.5">Đóng thùng chuyên dụng, bảo hiểm 100%</p>
              </div>
            </div>

            <div class="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center gap-4">
              <div class="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center text-xl shrink-0">
                <i class="fa-solid fa-shield-halved"></i>
              </div>
              <div>
                <h4 class="font-bold text-white text-xs">Bảo Hành Chính Hãng</h4>
                <p class="text-[11px] text-slate-400 mt-0.5">Lên tới 5 năm cho các dòng Piano</p>
              </div>
            </div>

            <div class="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center gap-4">
              <div class="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center text-xl shrink-0">
                <i class="fa-solid fa-arrows-rotate"></i>
              </div>
              <div>
                <h4 class="font-bold text-white text-xs">Đổi Mới 30 Ngày</h4>
                <p class="text-[11px] text-slate-400 mt-0.5">1 đổi 1 ngay nếu lỗi nhà sản xuất</p>
              </div>
            </div>

            <div class="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center gap-4">
              <div class="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center text-xl shrink-0">
                <i class="fa-solid fa-credit-card"></i>
              </div>
              <div>
                <h4 class="font-bold text-white text-xs">Trả Góp 0% Lãi Suất</h4>
                <p class="text-[11px] text-slate-400 mt-0.5">Thủ tục duyệt nhanh trong 15 phút</p>
              </div>
            </div>
          </div>

        </div>
      </section>

      <!-- ======================================================== -->
      <!-- 6. TIN TỨC (LATEST ARTICLES / BLOG SECTION)              -->
      <!-- ======================================================== -->
      <section class="py-16 bg-slate-900">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">

          <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-2">
            <div>
              <span class="text-amber-500 font-bold text-xs uppercase tracking-widest">Cẩm Nang Âm Nhạc</span>
              <h2 class="text-3xl font-black text-white font-display mt-1">Tin Tức & Kiến Thức Nhạc Cụ</h2>
              <p class="text-xs text-slate-400 mt-1">Cập nhật kinh nghiệm chọn đàn, hướng dẫn bảo quản và tin tức nghệ sĩ</p>
            </div>
            <a routerLink="/bai-viet" class="text-xs font-bold text-amber-400 hover:underline flex items-center gap-1.5 self-start sm:self-auto">
              <span>Xem tất cả bài viết</span>
              <i class="fa-solid fa-arrow-right text-[10px]"></i>
            </a>
          </div>

          <!-- Articles Cards Grid -->
          <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
            @for (article of latestArticles; track article.id) {
              <article class="group bg-slate-950 border border-slate-800 hover:border-amber-500/40 rounded-3xl overflow-hidden flex flex-col transition-all hover:-translate-y-1.5 hover:shadow-xl hover:shadow-amber-500/5">

                <!-- Article Image -->
                <div class="aspect-video overflow-hidden bg-slate-900 relative">
                  <a [routerLink]="['/bai-viet', article.slug]" class="block w-full h-full">
                    <img
                      [src]="article.image"
                      [alt]="article.title"
                      class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      (error)="onImgError($event, '/images/posts/chon-guitar.jpg')"
                    />
                  </a>
                  <span class="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-slate-900/80 backdrop-blur-md text-amber-400 text-[10px] font-bold border border-slate-700/60">
                    {{ article.category }}
                  </span>
                </div>

                <!-- Article Body -->
                <div class="p-6 flex flex-col flex-1 justify-between space-y-4">
                  <div class="space-y-2">
                    <div class="flex items-center gap-2 text-[11px] text-slate-400">
                      <span><i class="fa-regular fa-calendar mr-1"></i> {{ article.date }}</span>
                      <span>•</span>
                      <span><i class="fa-regular fa-user mr-1"></i> {{ article.author || 'Chuyên Gia Âm Nhạc' }}</span>
                    </div>

                    <h3 class="font-bold text-white group-hover:text-amber-400 transition-colors line-clamp-2 text-base leading-snug">
                      <a [routerLink]="['/bai-viet', article.slug]">{{ article.title }}</a>
                    </h3>

                    <p class="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                      {{ article.summary }}
                    </p>
                  </div>

                  <div class="pt-4 border-t border-slate-850 flex items-center justify-between text-xs">
                    <span class="text-slate-400 text-[11px]">{{ article.views || 1400 }} lượt đọc</span>
                    <a [routerLink]="['/bai-viet', article.slug]" class="text-amber-400 font-bold hover:underline flex items-center gap-1">
                      Đọc tiếp <i class="fa-solid fa-arrow-right text-[10px]"></i>
                    </a>
                  </div>
                </div>

              </article>
            }
          </div>

        </div>
      </section>

    </div>
  `
})
export class HomeComponent implements OnInit, OnDestroy {
  productService = inject(ProductService);
  articleService = inject(ArticleService);
  cart = inject(CartService);

  allProducts: Product[] = [];
  latestArticles: Article[] = [];
  activeTab = signal('all');

  // Slider State
  currentSlide = signal(0);
  slideTimer: any;

  bannerSlides = [
    {
      id: 1,
      badge: 'Bộ Sưu Tập 2026 Mới Nhất',
      title: 'Khơi Nguồn Cảm Tác',
      subtitle: 'Âm Nhạc Đỉnh Cao',
      description: 'Trải nghiệm hơn 1.500+ mẫu đàn Guitar điện, Acoustic, Piano cao cấp từ Fender, Gibson, Roland, Yamaha. Bảo hành chính hãng 5 năm.',
      tag: 'Tiêu Điểm Tháng Này',
      highlight: 'Fender Player Stratocaster Polar White',
      image: '/images/banner/hero-guitar.jpg',
      link: '/san-pham?category=guitar'
    },
    {
      id: 2,
      badge: 'Đại Tiệc Phím Đàn Piano',
      title: 'Thăng Hoa Cùng Phím',
      subtitle: 'Yamaha & Steinway',
      description: 'Âm vang Grand Piano tráng lệ trong không gian sống của bạn. Hỗ trợ trả góp 0% lãi suất và tặng kèm ghế da + tai nghe phòng thu.',
      tag: 'Dòng Đàn Ưa Chuộng',
      highlight: 'Yamaha P-125B 88 Phím Nặng',
      image: '/images/banner/banner-yamaha-piano.jpg',
      link: '/san-pham?category=piano'
    },
    {
      id: 3,
      badge: 'Bộ Gõ & Nhạc Cụ Hiện Đại',
      title: 'Bùng Nổ Tiết Tấu',
      subtitle: 'Roland V-Drums',
      description: 'Công nghệ cảm biến lực SuperNATURAL tiên tiến. Đem lại cảm giác gõ chân thực chuẩn phòng thu cho mọi Drummer.',
      tag: 'Trống Điện Bán Chạy',
      highlight: 'Roland V-Drums TD-17KVX2',
      image: '/images/banner/banner-roland-synth.jpg',
      link: '/san-pham?category=trong'
    }
  ];

  // Brand list for Section 3
  brandList = [
    { name: 'Yamaha', origin: 'Nhật Bản', tag: 'Toàn diện', icon: 'fa-keyboard' },
    { name: 'Fender', origin: 'Mỹ', tag: 'Guitar điện', icon: 'fa-guitar' },
    { name: 'Roland', origin: 'Nhật Bản', tag: 'Trống & Synth', icon: 'fa-drum' },
    { name: 'Gibson', origin: 'Mỹ', tag: 'Les Paul Rock', icon: 'fa-guitar' },
    { name: 'Steinway & Sons', origin: 'Đức / Mỹ', tag: 'Grand Piano', icon: 'fa-music' },
    { name: 'Stentor', origin: 'Anh Quốc', tag: 'Dàn dây Violin', icon: 'fa-lines-leaning' },
    { name: 'Taylor Guitars', origin: 'Mỹ', tag: 'Acoustic đỉnh cao', icon: 'fa-guitar' }
  ];

  // Tabs for Section 4
  tabs = [
    { key: 'all', label: 'Tất Cả' },
    { key: 'guitar', label: 'Guitar' },
    { key: 'piano', label: 'Piano' },
    { key: 'ken-flute', label: 'Kèn & Flute' },
    { key: 'trong', label: 'Bộ Trống' },
    { key: 'violin', label: 'Violin' },
  ];

  // Countdown timer state for Section 2
  countdownHours = signal('08');
  countdownMinutes = signal('45');
  countdownSeconds = signal('20');
  countdownTimer: any;

  ngOnInit(): void {
    // 1. Fetch products
    this.productService.getProducts({ limit: 1000 }).subscribe({
      next: (res) => {
        this.allProducts = res.products || [];
      }
    });

    // 2. Fetch latest articles
    this.articleService.getArticles().subscribe({
      next: (res) => {
        this.latestArticles = (res.articles || []).slice(0, 3);
      }
    });

    // 3. Auto slide rotation
    this.slideTimer = setInterval(() => {
      this.nextSlide();
    }, 5000);

    // 4. Countdown timer simulation
    let totalSeconds = 8 * 3600 + 45 * 60 + 20;
    this.countdownTimer = setInterval(() => {
      if (totalSeconds > 0) {
        totalSeconds--;
        const h = Math.floor(totalSeconds / 3600);
        const m = Math.floor((totalSeconds % 3600) / 60);
        const s = totalSeconds % 60;
        this.countdownHours.set(h < 10 ? '0' + h : String(h));
        this.countdownMinutes.set(m < 10 ? '0' + m : String(m));
        this.countdownSeconds.set(s < 10 ? '0' + s : String(s));
      }
    }, 1000);
  }

  ngOnDestroy(): void {
    if (this.slideTimer) clearInterval(this.slideTimer);
    if (this.countdownTimer) clearInterval(this.countdownTimer);
  }

  setSlide(index: number): void {
    this.currentSlide.set(index);
  }

  nextSlide(): void {
    const next = (this.currentSlide() + 1) % this.bannerSlides.length;
    this.currentSlide.set(next);
  }

  prevSlide(): void {
    const prev = (this.currentSlide() - 1 + this.bannerSlides.length) % this.bannerSlides.length;
    this.currentSlide.set(prev);
  }

  // Section 2: Products on Sale
  discountedProducts(): Product[] {
    const filtered = this.allProducts.filter(p => Boolean(p.discount) || (p.oldPrice && p.oldPrice > p.price));
    return (filtered.length > 0 ? filtered : this.allProducts).slice(0, 4);
  }

  // Section 4: Featured Products by Active Tab
  filteredFeaturedProducts(): Product[] {
    const tab = this.activeTab();
    if (tab === 'all') return this.allProducts.slice(0, 8);
    return this.allProducts
      .filter(p => p.categorySlug === tab || (p.category && p.category.toLowerCase().includes(tab)))
      .slice(0, 8);
  }

  onImgError(event: any, fallback: string): void {
    event.target.src = fallback;
  }
}
