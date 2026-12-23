import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ProductService } from '../../services/product.service';
import { CartService } from '../../services/cart.service';
import { Product } from '../../models/music.model';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    @if (isLoading()) {
      <div class="max-w-7xl mx-auto px-4 py-20">
        <div class="h-96 rounded-3xl bg-slate-900 animate-pulse border border-slate-800"></div>
      </div>
    } @else if (!product) {
      <div class="max-w-4xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 class="text-2xl font-bold text-white">Không tìm thấy sản phẩm này</h2>
        <p class="text-slate-400 text-sm">Có thể sản phẩm đã dừng phân phối hoặc đường dẫn không chính xác.</p>
        <a routerLink="/san-pham" class="inline-block px-6 py-2.5 rounded-xl bg-amber-500 text-slate-950 font-bold text-sm">
          Quay lại cửa hàng
        </a>
      </div>
    } @else {
      <!-- Breadcrumb -->
      <div class="bg-slate-950 border-b border-slate-800 py-4">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-2 text-xs text-slate-400">
          <a routerLink="/" class="hover:text-amber-400">Trang Chủ</a>
          <span>/</span>
          <a routerLink="/san-pham" class="hover:text-amber-400">Sản Phẩm</a>
          <span>/</span>
          <a [routerLink]="['/san-pham']" [queryParams]="{category: product.categorySlug}" class="hover:text-amber-400">{{ product.category }}</a>
          <span>/</span>
          <span class="text-amber-400 truncate max-w-xs">{{ product.name }}</span>
        </div>
      </div>

      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-12">

          <!-- Product Media (Left) -->
          <div class="lg:col-span-6 space-y-4">
            <div class="aspect-square bg-slate-900 border border-slate-800 rounded-3xl p-6 flex items-center justify-center overflow-hidden relative shadow-2xl">
              @if (product.discount) {
                <span class="absolute top-4 left-4 z-10 px-3 py-1.5 rounded-xl bg-rose-600 text-white font-bold text-xs shadow-lg">
                  {{ product.discount }}
                </span>
              }
              <img
                [src]="activeImage() || product.image"
                [alt]="product.name"
                class="max-h-full max-w-full object-contain hover:scale-105 transition-transform duration-500"
                (error)="onImgError($event, '/images/products/yamaha-c40-classic.jpg')"
              />
            </div>

            <!-- Gallery Thumbnails -->
            @if (product.gallery && product.gallery.length > 1) {
              <div class="flex gap-3 overflow-x-auto pb-2">
                @for (img of product.gallery; track img) {
                  <button
                    (click)="activeImage.set(img)"
                    [ngClass]="activeImage() === img ? 'border-amber-500 bg-slate-800' : 'border-slate-800 bg-slate-900'"
                    class="w-20 h-20 rounded-2xl border p-2 flex-shrink-0 flex items-center justify-center transition-all"
                  >
                    <img [src]="img" class="max-h-full max-w-full object-contain" (error)="onImgError($event, '/images/products/yamaha-c40-classic.jpg')" />
                  </button>
                }
              </div>
            }
          </div>

          <!-- Product Details (Right) -->
          <div class="lg:col-span-6 space-y-6">

            <div>
              <div class="flex items-center gap-3 text-xs mb-2">
                <span class="px-2.5 py-1 rounded-md bg-amber-500/10 text-amber-400 font-bold uppercase tracking-wider border border-amber-500/20">
                  {{ product.brand }}
                </span>
                <span class="text-slate-400">{{ product.category }}</span>
                <span class="text-emerald-400 font-semibold flex items-center gap-1">
                  <i class="fa-solid fa-circle-check"></i> Còn hàng ({{ product.stock || 8 }} sản phẩm)
                </span>
              </div>

              <h1 class="text-2xl sm:text-3xl font-black text-white font-display leading-tight">
                {{ product.name }}
              </h1>

              <div class="flex items-center gap-4 mt-3">
                <div class="flex items-center gap-1 text-amber-400 text-sm font-bold">
                  <i class="fa-solid fa-star"></i>
                  <span>{{ product.rating }}</span>
                  <span class="text-xs text-slate-400 font-normal">({{ product.reviews }} đánh giá của nghệ sĩ)</span>
                </div>
                <span class="text-slate-700">|</span>
                <span class="text-xs text-slate-400">Đã bán: <strong class="text-slate-200">{{ product.sold || 48 }}</strong></span>
              </div>
            </div>

            <!-- Price Box -->
            <div class="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
              <div class="flex items-baseline gap-4">
                <span class="text-3xl font-black text-amber-400 font-display">
                  {{ cart.formatPrice(product.price) }}
                </span>
                @if (product.oldPrice) {
                  <span class="text-base text-slate-500 line-through">
                    {{ cart.formatPrice(product.oldPrice) }}
                  </span>
                }
              </div>
              <p class="text-xs text-emerald-400 flex items-center gap-1.5 font-medium">
                <i class="fa-solid fa-shield-halved"></i> Giá đã bao gồm thuế VAT và gói bảo hành 2 năm Harmonia Care
              </p>
            </div>

            <!-- Description -->
            <div>
              <h3 class="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">Mô Tả Sản Phẩm</h3>
              <p class="text-sm text-slate-300 leading-relaxed">
                {{ product.description }}
              </p>
            </div>

            <!-- Actions: Quantity & Cart Buttons -->
            <div class="space-y-4 pt-4 border-t border-slate-800">
              <div class="flex items-center gap-4">
                <span class="text-xs text-slate-400 font-semibold">Số lượng:</span>
                <div class="flex items-center bg-slate-900 border border-slate-700 rounded-xl overflow-hidden">
                  <button
                    (click)="decrementQty()"
                    class="w-10 h-10 flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-800"
                  >
                    <i class="fa-solid fa-minus text-xs"></i>
                  </button>
                  <span class="w-12 text-center text-sm font-bold text-white">{{ quantity() }}</span>
                  <button
                    (click)="incrementQty()"
                    class="w-10 h-10 flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-800"
                  >
                    <i class="fa-solid fa-plus text-xs"></i>
                  </button>
                </div>
              </div>

              <div class="flex flex-col sm:flex-row gap-4">
                <button
                  (click)="addToCart()"
                  class="flex-1 py-3.5 px-6 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 transition-all hover:-translate-y-0.5"
                >
                  <i class="fa-solid fa-cart-shopping"></i> Thêm Vào Giỏ Hàng
                </button>
                <button
                  (click)="buyNow()"
                  class="flex-1 py-3.5 px-6 rounded-xl bg-slate-800 hover:bg-slate-750 border border-slate-700 text-white font-bold text-sm flex items-center justify-center gap-2 transition-all hover:-translate-y-0.5"
                >
                  <i class="fa-solid fa-bolt text-amber-500"></i> Mua Ngay
                </button>
              </div>
            </div>

            <!-- Store Guarantee Checklist -->
            <div class="grid grid-cols-2 gap-3 pt-6 border-t border-slate-800 text-xs text-slate-300">
              <div class="flex items-center gap-2">
                <i class="fa-solid fa-check text-amber-500"></i> Cam kết 100% chính hãng
              </div>
              <div class="flex items-center gap-2">
                <i class="fa-solid fa-check text-amber-500"></i> Đổi trả 15 ngày miễn phí
              </div>
              <div class="flex items-center gap-2">
                <i class="fa-solid fa-check text-amber-500"></i> Cân chỉnh đàn trọn đời
              </div>
              <div class="flex items-center gap-2">
                <i class="fa-solid fa-check text-amber-500"></i> Giao nhanh toàn quốc
              </div>
            </div>

          </div>

        </div>

        <!-- Specifications Tab -->
        @if (product.specs && objectKeys(product.specs).length > 0) {
          <div class="mt-16 bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-xl">
            <h2 class="text-xl font-bold text-white mb-6 flex items-center gap-2">
              <i class="fa-solid fa-sliders text-amber-500"></i> Thông Số Kỹ Thuật Chi Tiết
            </h2>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-3">
              @for (key of objectKeys(product.specs); track key) {
                <div class="flex justify-between py-2 border-b border-slate-800/80 text-sm">
                  <span class="text-slate-400">{{ key }}</span>
                  <span class="font-semibold text-white text-right">{{ product.specs[key] }}</span>
                </div>
              }
            </div>
          </div>
        }

        <!-- Related Products -->
        @if (relatedProducts.length > 0) {
          <div class="mt-16">
            <h2 class="text-2xl font-black text-white font-display mb-8">Sản Phẩm Tương Tự Bạn Có Thể Thích</h2>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              @for (rel of relatedProducts; track rel.id) {
                <div class="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden p-4 group hover:border-amber-500/50 transition-all flex flex-col">
                  <a [routerLink]="['/san-pham', rel.slug]" class="aspect-square bg-slate-850 rounded-xl p-3 flex items-center justify-center mb-4">
                    <img [src]="rel.image" [alt]="rel.name" class="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform" (error)="onImgError($event, '/images/products/yamaha-c40-classic.jpg')" />
                  </a>
                  <span class="text-[10px] text-amber-500 font-bold uppercase">{{ rel.brand }}</span>
                  <a [routerLink]="['/san-pham', rel.slug]" class="text-sm font-bold text-white group-hover:text-amber-400 line-clamp-2 mt-1">
                    {{ rel.name }}
                  </a>
                  <div class="mt-auto pt-3 flex items-center justify-between">
                    <span class="text-sm font-extrabold text-amber-400">{{ cart.formatPrice(rel.price) }}</span>
                    <button (click)="cart.addToCart(rel)" class="w-8 h-8 rounded-lg bg-slate-800 hover:bg-amber-500 text-slate-300 hover:text-slate-950 flex items-center justify-center text-xs">
                      <i class="fa-solid fa-plus"></i>
                    </button>
                  </div>
                </div>
              }
            </div>
          </div>
        }

      </div>
    }
  `
})
export class ProductDetailComponent implements OnInit {
  productService = inject(ProductService);
  cart = inject(CartService);
  route = inject(ActivatedRoute);
  router = inject(Router);

  product: Product | null = null;
  relatedProducts: Product[] = [];
  isLoading = signal(true);
  activeImage = signal<string>('');
  quantity = signal(1);

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      const slug = params['slug'];
      if (slug) {
        this.loadProduct(slug);
      }
    });
  }

  loadProduct(slug: string): void {
    this.isLoading.set(true);
    this.quantity.set(1);
    this.productService.getProductBySlug(slug).subscribe({
      next: (res) => {
        this.product = res.product;
        this.relatedProducts = res.related || [];
        if (this.product) {
          this.activeImage.set(this.product.image);
        }
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false)
    });
  }

  incrementQty(): void {
    this.quantity.update(q => q + 1);
  }

  decrementQty(): void {
    if (this.quantity() > 1) {
      this.quantity.update(q => q - 1);
    }
  }

  addToCart(): void {
    if (this.product) {
      this.cart.addToCart(this.product, this.quantity());
    }
  }

  buyNow(): void {
    if (this.product) {
      this.cart.addToCart(this.product, this.quantity());
      this.router.navigate(['/thanh-toan']);
    }
  }

  objectKeys(obj: any): string[] {
    return obj ? Object.keys(obj) : [];
  }

  onImgError(event: any, fallback: string): void {
    event.target.src = fallback;
  }
}
