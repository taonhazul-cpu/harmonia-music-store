import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductService, ProductFilterParams } from '../../services/product.service';
import { CartService } from '../../services/cart.service';
import { Product, Category, Brand } from '../../models/music.model';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <!-- Page Header / Breadcrumb -->
    <div class="bg-slate-950 border-b border-slate-800 py-8">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex items-center gap-2 text-xs text-slate-400 mb-2">
          <a routerLink="/" class="hover:text-amber-400 transition-colors">Trang Chủ</a>
          <span>/</span>
          <span class="text-amber-400 font-semibold">Cửa Hàng Nhạc Cụ</span>
        </div>
        <h1 class="text-3xl font-black text-white font-display">Tất Cả Sản Phẩm Nhạc Cụ</h1>
        <p class="text-sm text-slate-400 mt-1">Khám phá các sản phẩm nhạc cụ chính hãng tuyển chọn từ các thương hiệu hàng đầu thế giới</p>
      </div>
    </div>

    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div class="grid grid-cols-1 lg:grid-cols-4 gap-8">

        <!-- FILTER SIDEBAR -->
        <aside class="space-y-6">
          <div class="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">

            <!-- Title & Reset -->
            <div class="flex items-center justify-between pb-4 border-b border-slate-800">
              <span class="font-bold text-white text-base flex items-center gap-2">
                <i class="fa-solid fa-sliders text-amber-500"></i> Bộ Lọc Tìm Kiếm
              </span>
              @if (hasActiveFilters()) {
                <button (click)="resetFilters()" class="text-xs text-amber-400 hover:underline">
                  Xóa lọc
                </button>
              }
            </div>

            <!-- Categories Filter -->
            <div>
              <h3 class="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Danh Mục</h3>
              <div class="space-y-1">
                <button
                  (click)="selectCategory('')"
                  [ngClass]="selectedCategory === '' ? 'text-amber-400 bg-slate-800 font-bold' : 'text-slate-300 hover:bg-slate-800/60'"
                  class="w-full text-left px-3 py-2 rounded-xl text-sm flex items-center justify-between transition-colors"
                >
                  <span class="flex items-center gap-2"><i class="fa-solid fa-list text-xs"></i> Tất cả danh mục</span>
                  <span class="text-xs text-slate-500">{{ totalProducts() }}</span>
                </button>
                @for (cat of categories; track cat.id) {
                  @if (cat.slug) {
                    <button
                      (click)="selectCategory(cat.slug)"
                      [ngClass]="selectedCategory === cat.slug ? 'text-amber-400 bg-slate-800 font-bold' : 'text-slate-300 hover:bg-slate-800/60'"
                      class="w-full text-left px-3 py-2 rounded-xl text-sm flex items-center justify-between transition-colors"
                    >
                      <span class="flex items-center gap-2"><i class="fa-solid" [ngClass]="cat.icon || 'fa-music'"></i> {{ cat.name }}</span>
                      <span class="text-xs text-slate-500">{{ cat.productCount || '' }}</span>
                    </button>
                  }
                }
              </div>
            </div>

            <!-- Brands Filter -->
            <div class="pt-4 border-t border-slate-800">
              <h3 class="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Thương Hiệu</h3>
              <div class="space-y-1 max-h-48 overflow-y-auto pr-1">
                <button
                  (click)="selectBrand('')"
                  [ngClass]="selectedBrand === '' ? 'text-amber-400 bg-slate-800 font-bold' : 'text-slate-300 hover:bg-slate-800/60'"
                  class="w-full text-left px-3 py-1.5 rounded-lg text-sm transition-colors"
                >
                  Tất cả thương hiệu
                </button>
                @for (brand of brands; track brand.name) {
                  <button
                    (click)="selectBrand(brand.name)"
                    [ngClass]="selectedBrand.toLowerCase() === brand.name.toLowerCase() ? 'text-amber-400 bg-slate-800 font-bold' : 'text-slate-300 hover:bg-slate-800/60'"
                    class="w-full text-left px-3 py-1.5 rounded-lg text-sm transition-colors flex items-center justify-between"
                  >
                    <span>{{ brand.name }}</span>
                  </button>
                }
              </div>
            </div>

            <!-- Price Range Filter -->
            <div class="pt-4 border-t border-slate-800">
              <h3 class="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Khoảng Giá (VNĐ)</h3>
              <div class="grid grid-cols-2 gap-2 mb-3">
                <div>
                  <label class="text-[10px] text-slate-400 block mb-1">Từ:</label>
                  <input
                    type="number"
                    [(ngModel)]="minPrice"
                    placeholder="0"
                    class="w-full bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white"
                  />
                </div>
                <div>
                  <label class="text-[10px] text-slate-400 block mb-1">Đến:</label>
                  <input
                    type="number"
                    [(ngModel)]="maxPrice"
                    placeholder="100.000.000"
                    class="w-full bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white"
                  />
                </div>
              </div>
              <button
                (click)="applyPriceFilter()"
                class="w-full py-2 rounded-xl bg-slate-800 hover:bg-amber-500 hover:text-slate-950 text-xs font-bold text-amber-400 transition-colors border border-slate-700"
              >
                Áp Dụng Khoảng Giá
              </button>

              <!-- Quick Price Presets -->
              <div class="flex flex-wrap gap-1.5 mt-3">
                <button (click)="setPricePreset(0, 5000000)" class="text-[11px] px-2.5 py-1 rounded bg-slate-800/80 text-slate-300 hover:text-white">&lt; 5 triệu</button>
                <button (click)="setPricePreset(5000000, 20000000)" class="text-[11px] px-2.5 py-1 rounded bg-slate-800/80 text-slate-300 hover:text-white">5 - 20 triệu</button>
                <button (click)="setPricePreset(20000000, 60000000)" class="text-[11px] px-2.5 py-1 rounded bg-slate-800/80 text-slate-300 hover:text-white">20 - 60 triệu</button>
                <button (click)="setPricePreset(60000000, 500000000)" class="text-[11px] px-2.5 py-1 rounded bg-slate-800/80 text-slate-300 hover:text-white">&gt; 60 triệu</button>
              </div>
            </div>

            <!-- In Stock Only -->
            <div class="pt-4 border-t border-slate-800 flex items-center justify-between">
              <label class="text-sm text-slate-300 cursor-pointer flex items-center gap-2">
                <input
                  type="checkbox"
                  [(ngModel)]="inStockOnly"
                  (change)="loadProducts()"
                  class="rounded bg-slate-800 border-slate-700 text-amber-500 focus:ring-0 cursor-pointer"
                />
                Chỉ hiện sản phẩm còn hàng
              </label>
            </div>

          </div>
        </aside>

        <!-- MAIN PRODUCT LISTING -->
        <main class="lg:col-span-3 space-y-6">

          <!-- Top Toolbar: Search, Sort, View Toggle -->
          <div class="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-4">

            <!-- Search Field -->
            <div class="relative w-full sm:w-72">
              <input
                type="text"
                [(ngModel)]="searchKeyword"
                (keyup.enter)="loadProducts()"
                placeholder="Tìm tên sản phẩm..."
                class="w-full bg-slate-800 border border-slate-700 rounded-xl py-2 pl-4 pr-10 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-amber-500"
              />
              <button (click)="loadProducts()" class="absolute right-3 top-2.5 text-slate-400 hover:text-amber-400">
                <i class="fa-solid fa-magnifying-glass text-xs"></i>
              </button>
            </div>

            <!-- Sort & View Controls -->
            <div class="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
              <div class="flex items-center gap-2">
                <span class="text-xs text-slate-400">Sắp xếp:</span>
                <select
                  [(ngModel)]="selectedSort"
                  (change)="loadProducts()"
                  class="bg-slate-800 border border-slate-700 rounded-xl py-1.5 px-3 text-xs text-white focus:outline-none focus:border-amber-500"
                >
                  <option value="newest">Mới nhất</option>
                  <option value="price-asc">Giá: Thấp đến Cao</option>
                  <option value="price-desc">Giá: Cao đến Thấp</option>
                  <option value="name-asc">Tên: A - Z</option>
                  <option value="rating">Đánh giá cao nhất</option>
                </select>
              </div>

              <!-- View Grid / List Toggle -->
              <div class="flex items-center bg-slate-800 p-1 rounded-xl border border-slate-700">
                <button
                  (click)="viewMode.set('grid')"
                  [ngClass]="viewMode() === 'grid' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-white'"
                  class="w-7 h-7 rounded-lg flex items-center justify-center text-xs transition-colors"
                >
                  <i class="fa-solid fa-grip"></i>
                </button>
                <button
                  (click)="viewMode.set('list')"
                  [ngClass]="viewMode() === 'list' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-white'"
                  class="w-7 h-7 rounded-lg flex items-center justify-center text-xs transition-colors"
                >
                  <i class="fa-solid fa-list"></i>
                </button>
              </div>
            </div>
          </div>

          <!-- Product Count Summary -->
          <div class="flex items-center justify-between text-xs text-slate-400 px-1">
            <span>Hiển thị <strong class="text-white">{{ products.length }}</strong> trên tổng số <strong class="text-white">{{ totalProducts() }}</strong> nhạc cụ</span>
          </div>

          <!-- Loading State -->
          @if (isLoading()) {
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              @for (item of [1,2,3,4,5,6]; track item) {
                <div class="h-96 rounded-2xl bg-slate-900 animate-pulse border border-slate-800"></div>
              }
            </div>
          } @else if (products.length === 0) {
            <!-- Empty State -->
            <div class="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center space-y-4">
              <div class="w-16 h-16 rounded-full bg-slate-800 text-amber-500 flex items-center justify-center text-2xl mx-auto">
                <i class="fa-solid fa-music"></i>
              </div>
              <h3 class="text-lg font-bold text-white">Không tìm thấy nhạc cụ phù hợp</h3>
              <p class="text-xs text-slate-400 max-w-md mx-auto">
                Hãy thử nới lỏng bộ lọc khoảng giá, tìm theo từ khóa khác hoặc bấm nút bên dưới để xem lại tất cả sản phẩm.
              </p>
              <button
                (click)="resetFilters()"
                class="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition-all"
              >
                Xóa Bộ Lọc & Xem Tất Cả
              </button>
            </div>
          } @else {
            <!-- GRID VIEW -->
            @if (viewMode() === 'grid') {
              <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                @for (product of products; track product.id) {
                  <div class="group bg-slate-900 border border-slate-800 hover:border-amber-500/50 rounded-2xl overflow-hidden flex flex-col transition-all hover:-translate-y-1 hover:shadow-2xl hover:shadow-amber-500/10">

                    <!-- Image container -->
                    <div class="relative aspect-square overflow-hidden bg-slate-850 p-4 flex items-center justify-center">
                      @if (product.discount) {
                        <span class="absolute top-3 left-3 z-10 px-2.5 py-1 rounded-lg bg-rose-600 text-white font-bold text-xs shadow-md">
                          {{ product.discount }}
                        </span>
                      }
                      @if (product.badge) {
                        <span class="absolute top-3 right-3 z-10 px-2.5 py-1 rounded-lg bg-amber-500/20 border border-amber-500/40 text-amber-400 font-semibold text-xs backdrop-blur-md">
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

                    <!-- Details -->
                    <div class="p-5 flex flex-col flex-1">
                      <div class="flex items-center justify-between text-xs text-slate-400 mb-1.5">
                        <span class="font-medium text-amber-500/90">{{ product.brand }}</span>
                        <span class="flex items-center gap-1 text-amber-400 font-semibold">
                          <i class="fa-solid fa-star text-[10px]"></i> {{ product.rating }}
                        </span>
                      </div>

                      <a [routerLink]="['/san-pham', product.slug]" class="font-bold text-sm text-white group-hover:text-amber-400 transition-colors line-clamp-2 leading-snug">
                        {{ product.name }}
                      </a>

                      <p class="text-xs text-slate-400 line-clamp-2 mt-2 leading-relaxed">
                        {{ product.description }}
                      </p>

                      <!-- Price and Cart -->
                      <div class="mt-auto pt-4 flex items-center justify-between">
                        <div>
                          <div class="text-base font-extrabold text-amber-400 font-display">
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
                          class="w-10 h-10 rounded-xl bg-slate-800 hover:bg-amber-500 text-slate-300 hover:text-slate-950 flex items-center justify-center transition-all shadow-sm"
                        >
                          <i class="fa-solid fa-cart-plus"></i>
                        </button>
                      </div>
                    </div>

                  </div>
                }
              </div>
            } @else {
              <!-- LIST VIEW -->
              <div class="space-y-4">
                @for (product of products; track product.id) {
                  <div class="group bg-slate-900 border border-slate-800 hover:border-amber-500/50 rounded-2xl overflow-hidden p-4 flex flex-col sm:flex-row items-center gap-6 transition-all hover:shadow-xl">
                    <div class="w-full sm:w-44 h-44 bg-slate-850 rounded-xl p-3 flex-shrink-0 flex items-center justify-center">
                      <img
                        [src]="product.image"
                        [alt]="product.name"
                        class="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform"
                        (error)="onImgError($event, '/images/products/yamaha-c40-classic.jpg')"
                      />
                    </div>
                    <div class="flex-1 space-y-2 text-center sm:text-left">
                      <div class="flex flex-wrap items-center gap-2 justify-center sm:justify-start text-xs">
                        <span class="text-amber-500 font-bold">{{ product.brand }}</span>
                        <span>•</span>
                        <span class="text-slate-400">{{ product.category }}</span>
                        <span class="text-amber-400 ml-2"><i class="fa-solid fa-star text-[10px]"></i> {{ product.rating }}</span>
                      </div>
                      <a [routerLink]="['/san-pham', product.slug]" class="font-bold text-base text-white hover:text-amber-400 block transition-colors">
                        {{ product.name }}
                      </a>
                      <p class="text-xs text-slate-400 line-clamp-2">
                        {{ product.description }}
                      </p>
                    </div>
                    <div class="sm:text-right flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto pt-3 sm:pt-0 border-t sm:border-t-0 border-slate-800 gap-3">
                      <div>
                        <div class="text-lg font-black text-amber-400 font-display">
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
                        class="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-2 transition-all shadow-md"
                      >
                        <i class="fa-solid fa-cart-plus"></i> Thêm Vào Giỏ
                      </button>
                    </div>
                  </div>
                }
              </div>
            }

            <!-- Pagination -->
            @if (totalPages() > 1) {
              <div class="flex items-center justify-center gap-2 pt-8">
                <button
                  [disabled]="currentPage() === 1"
                  (click)="goToPage(currentPage() - 1)"
                  class="w-9 h-9 rounded-xl bg-slate-900 border border-slate-800 disabled:opacity-40 text-slate-300 hover:border-amber-500 hover:text-white flex items-center justify-center text-xs"
                >
                  <i class="fa-solid fa-angle-left"></i>
                </button>

                @for (p of pagesArray(); track p) {
                  <button
                    (click)="goToPage(p)"
                    [ngClass]="currentPage() === p ? 'bg-amber-500 text-slate-950 font-bold' : 'bg-slate-900 border border-slate-800 text-slate-300 hover:text-white'"
                    class="w-9 h-9 rounded-xl text-xs flex items-center justify-center transition-all"
                  >
                    {{ p }}
                  </button>
                }

                <button
                  [disabled]="currentPage() === totalPages()"
                  (click)="goToPage(currentPage() + 1)"
                  class="w-9 h-9 rounded-xl bg-slate-900 border border-slate-800 disabled:opacity-40 text-slate-300 hover:border-amber-500 hover:text-white flex items-center justify-center text-xs"
                >
                  <i class="fa-solid fa-angle-right"></i>
                </button>
              </div>
            }
          }

        </main>

      </div>
    </div>
  `
})
export class ProductsComponent implements OnInit {
  productService = inject(ProductService);
  cart = inject(CartService);
  route = inject(ActivatedRoute);
  router = inject(Router);

  products: Product[] = [];
  categories: Category[] = [];
  brands: Brand[] = [];

  isLoading = signal(true);
  viewMode = signal<'grid' | 'list'>('grid');
  totalProducts = signal(0);
  currentPage = signal(1);
  totalPages = signal(1);

  selectedCategory = '';
  selectedBrand = '';
  searchKeyword = '';
  minPrice: number | null = null;
  maxPrice: number | null = null;
  inStockOnly = false;
  selectedSort = 'newest';

  ngOnInit(): void {
    this.productService.getCategories().subscribe(res => this.categories = res);
    this.productService.getBrands().subscribe(res => this.brands = res);

    this.route.queryParams.subscribe(params => {
      if (params['category']) this.selectedCategory = params['category'];
      if (params['brand']) this.selectedBrand = params['brand'];
      if (params['search']) this.searchKeyword = params['search'];
      if (params['page']) this.currentPage.set(parseInt(params['page'], 10) || 1);
      this.loadProducts();
    });
  }

  loadProducts(): void {
    this.isLoading.set(true);

    const filterParams: ProductFilterParams = {
      category: this.selectedCategory || undefined,
      brand: this.selectedBrand || undefined,
      search: this.searchKeyword || undefined,
      minPrice: this.minPrice !== null ? this.minPrice : undefined,
      maxPrice: this.maxPrice !== null ? this.maxPrice : undefined,
      inStock: this.inStockOnly ? true : undefined,
      sort: this.selectedSort,
      page: this.currentPage(),
      limit: 12
    };

    this.productService.getProducts(filterParams).subscribe({
      next: (res) => {
        this.products = res.products || [];
        this.totalProducts.set(res.total || 0);
        this.totalPages.set(res.totalPages || 1);
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false)
    });
  }

  selectCategory(slug: string): void {
    this.selectedCategory = slug;
    this.currentPage.set(1);
    this.loadProducts();
  }

  selectBrand(name: string): void {
    this.selectedBrand = name;
    this.currentPage.set(1);
    this.loadProducts();
  }

  applyPriceFilter(): void {
    this.currentPage.set(1);
    this.loadProducts();
  }

  setPricePreset(min: number, max: number): void {
    this.minPrice = min;
    this.maxPrice = max;
    this.currentPage.set(1);
    this.loadProducts();
  }

  resetFilters(): void {
    this.selectedCategory = '';
    this.selectedBrand = '';
    this.searchKeyword = '';
    this.minPrice = null;
    this.maxPrice = null;
    this.inStockOnly = false;
    this.selectedSort = 'newest';
    this.currentPage.set(1);
    this.loadProducts();
  }

  hasActiveFilters(): boolean {
    return Boolean(
      this.selectedCategory ||
      this.selectedBrand ||
      this.searchKeyword ||
      this.minPrice !== null ||
      this.maxPrice !== null ||
      this.inStockOnly
    );
  }

  goToPage(page: number): void {
    this.currentPage.set(page);
    this.loadProducts();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  pagesArray(): number[] {
    const total = this.totalPages();
    return Array.from({ length: total }, (_, i) => i + 1);
  }

  onImgError(event: any, fallback: string): void {
    event.target.src = fallback;
  }
}
