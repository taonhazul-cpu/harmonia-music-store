import { Component, OnInit, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../../services/product.service';
import { Category, Brand } from '../../../models/music.model';
import { AdminSidebarComponent } from '../../../components/admin-sidebar/admin-sidebar';

@Component({
  selector: 'app-admin-add-product',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, AdminSidebarComponent],
  template: `
    <div class="bg-slate-950 border-b border-slate-800 py-8">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex items-center gap-2 text-xs text-amber-500 font-bold uppercase tracking-wider mb-1">
          <a routerLink="/admin" class="hover:underline">Quản Trị</a> / <a routerLink="/admin/san-pham" class="hover:underline">Sản Phẩm</a> / Thêm Mới
        </div>
        <h1 class="text-3xl font-black text-white font-display">Thêm Nhạc Cụ Mới Vào Kho</h1>
        <p class="text-xs text-slate-400 mt-1">Thông tin lưu tự động và đồng bộ cả 2 file db.json</p>
      </div>
    </div>

    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div class="flex flex-col lg:flex-row gap-8 items-start">
        <!-- Thanh menu dọc bên trái -->
        <app-admin-sidebar></app-admin-sidebar>

        <!-- Nội dung chính bên phải -->
        <div class="flex-1 min-w-0 w-full">
          <div class="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-10 shadow-xl space-y-6">

        @if (successMessage()) {
          <div class="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center justify-between">
            <span class="flex items-center gap-2">
              <i class="fa-solid fa-circle-check text-emerald-400"></i>
              {{ successMessage() }}
            </span>
            <a routerLink="/admin/san-pham" class="font-bold underline">Xem danh sách</a>
          </div>
        }

        @if (errorMessage()) {
          <div class="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center gap-2">
            <i class="fa-solid fa-triangle-exclamation"></i>
            {{ errorMessage() }}
          </div>
        }

        <form (ngSubmit)="onSubmit()" class="space-y-6">

          <!-- Product Name -->
          <div>
            <label class="text-xs text-slate-300 font-semibold block mb-1.5">Tên sản phẩm nhạc cụ *</label>
            <input
              type="text"
              [(ngModel)]="name"
              name="pName"
              required
              placeholder="Ví dụ: Fender Player Stratocaster Mặt Phím Maple"
              class="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
            />
          </div>

          <!-- Category & Brand -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="text-xs text-slate-300 font-semibold block mb-1.5">Danh mục nhạc cụ *</label>
              <select
                [(ngModel)]="selectedCategory"
                (change)="onCategoryChange()"
                name="pCategory"
                required
                class="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500"
              >
                <option value="">-- Chọn danh mục --</option>
                @for (cat of categories; track cat.id) {
                  @if (cat.id !== 'all') {
                    <option [value]="cat.name">{{ cat.name }}</option>
                  }
                }
              </select>
            </div>

            <div>
              <label class="text-xs text-slate-300 font-semibold block mb-1.5">Thương hiệu *</label>
              <div class="space-y-2">
                <input
                  type="text"
                  [(ngModel)]="brand"
                  name="pBrand"
                  required
                  list="brandOptions"
                  placeholder="Chọn từ danh sách hoặc nhập mới..."
                  class="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                />
                <datalist id="brandOptions">
                  @for (b of brands; track b.id) {
                    <option [value]="b.name">{{ b.name }}</option>
                  }
                </datalist>
              </div>
            </div>
          </div>

          <!-- Pricing & Inventory -->
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label class="text-xs text-slate-300 font-semibold block mb-1.5">Giá bán thực tế (VNĐ) *</label>
              <input
                type="number"
                [(ngModel)]="price"
                name="pPrice"
                required
                min="0"
                placeholder="Ví dụ: 18500000"
                class="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 font-mono"
              />
            </div>
            <div>
              <label class="text-xs text-slate-300 font-semibold block mb-1.5">Giá niêm yết cũ (VNĐ)</label>
              <input
                type="number"
                [(ngModel)]="oldPrice"
                name="pOldPrice"
                min="0"
                placeholder="Ví dụ: 21800000"
                class="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 font-mono"
              />
            </div>
            <div>
              <label class="text-xs text-slate-300 font-semibold block mb-1.5">Số lượng tồn kho</label>
              <input
                type="number"
                [(ngModel)]="stock"
                name="pStock"
                min="0"
                placeholder="10"
                class="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 font-mono"
              />
            </div>
          </div>

          <!-- Badge & Discount -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="text-xs text-slate-300 font-semibold block mb-1.5">Huy hiệu hiển thị (Badge)</label>
              <input
                type="text"
                [(ngModel)]="badge"
                name="pBadge"
                placeholder="Mới, Bán Chạy, Khuyến Mãi, Hot..."
                class="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
              />
            </div>
            <div>
              <label class="text-xs text-slate-300 font-semibold block mb-1.5">Nhãn giảm giá (%)</label>
              <input
                type="text"
                [(ngModel)]="discount"
                name="pDiscount"
                placeholder="-15%, -20%..."
                class="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          <!-- Product Image & Upload -->
          <div>
            <label class="text-xs text-slate-300 font-semibold block mb-1.5">Hình ảnh sản phẩm *</label>
            <div class="flex items-center gap-4">
              <div class="w-16 h-16 bg-slate-950 border border-slate-700 rounded-xl p-1 flex items-center justify-center shrink-0 overflow-hidden">
                <img [src]="image" alt="Preview" class="max-h-full max-w-full object-contain" (error)="onImgError($event)" />
              </div>
              <div class="flex-1 space-y-2">
                <input
                  type="text"
                  [(ngModel)]="image"
                  name="pImage"
                  placeholder="/images/products/yamaha-c40-classic.jpg hoặc URL ngoài"
                  class="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                />
                <div class="flex items-center gap-2">
                  <label class="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-750 text-slate-300 text-xs font-semibold cursor-pointer border border-slate-700 flex items-center gap-1.5">
                    <i class="fa-solid fa-cloud-arrow-up text-amber-500"></i>
                    <span>{{ isUploadingImg() ? 'Đang tải lên...' : 'Tải ảnh từ máy tính' }}</span>
                    <input type="file" accept="image/*" (change)="onUploadProductImage($event)" class="hidden" [disabled]="isUploadingImg()" />
                  </label>
                  <span class="text-[11px] text-slate-500">Tự động lưu vào thư mục public/images/products</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Description -->
          <div>
            <label class="text-xs text-slate-300 font-semibold block mb-1.5">Mô tả sản phẩm</label>
            <textarea
              [(ngModel)]="description"
              name="pDescription"
              rows="3"
              placeholder="Giới thiệu về chất gỗ, âm thanh, tính năng đặc biệt, bảo hành..."
              class="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
            ></textarea>
          </div>

          <!-- Buttons -->
          <div class="flex items-center gap-4 pt-4 border-t border-slate-800">
            <button
              type="submit"
              [disabled]="isSubmitting()"
              class="px-8 py-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-md transition-all disabled:opacity-50 flex items-center gap-2"
            >
              @if (isSubmitting()) {
                <i class="fa-solid fa-spinner fa-spin"></i> Đang Lưu Vào db.json...
              } @else {
                <i class="fa-solid fa-plus"></i> Hoàn Tất Thêm Sản Phẩm
              }
            </button>
            <a routerLink="/admin/san-pham" class="px-6 py-3.5 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-300 font-semibold text-xs transition">
              Hủy Bỏ
            </a>
          </div>

        </form>

          </div>
        </div>
      </div>
    </div>
  `
})
export class AdminAddProductComponent implements OnInit {
  productService = inject(ProductService);
  router = inject(Router);

  categories: Category[] = [];
  brands: Brand[] = [];

  name = '';
  brand = '';
  selectedCategory = '';
  categorySlug = '';
  price: number | null = null;
  oldPrice: number | null = null;
  discount = '';
  badge = 'Mới';
  stock = 10;
  image = '/images/products/yamaha-c40-classic.jpg';
  description = '';

  isSubmitting = signal(false);
  isUploadingImg = signal(false);
  successMessage = signal('');
  errorMessage = signal('');

  ngOnInit(): void {
    this.productService.getCategories().subscribe(res => {
      this.categories = res;
      if (res.length > 0) {
        const first = res.find(c => c.id !== 'all') || res[0];
        this.selectedCategory = first.name;
        this.categorySlug = first.slug || '';
      }
    });

    this.productService.getBrands().subscribe(res => {
      this.brands = res;
      if (res.length > 0) {
        this.brand = res[0].name;
      }
    });
  }

  onCategoryChange(): void {
    const found = this.categories.find(c => c.name === this.selectedCategory);
    if (found && found.slug) {
      this.categorySlug = found.slug;
    }
  }

  onUploadProductImage(event: any): void {
    const file = event.target.files?.[0];
    if (!file) return;

    this.isUploadingImg.set(true);
    this.productService.uploadProductImage(file).subscribe({
      next: (res) => {
        this.isUploadingImg.set(false);
        if (res.url) {
          this.image = res.url;
        }
      },
      error: () => this.isUploadingImg.set(false)
    });
  }

  onSubmit(): void {
    if (!this.name || !this.brand || !this.price) {
      this.errorMessage.set('Vui lòng nhập đầy đủ Tên, Thương hiệu và Giá bán');
      return;
    }

    this.isSubmitting.set(true);
    this.errorMessage.set('');

    const payload = {
      name: this.name,
      brand: this.brand,
      category: this.selectedCategory || 'Nhạc Cụ Khác',
      categorySlug: this.categorySlug || 'khac',
      price: Number(this.price),
      oldPrice: this.oldPrice ? Number(this.oldPrice) : null,
      discount: this.discount || null,
      badge: this.badge || null,
      image: this.image || '/images/products/yamaha-c40-classic.jpg',
      description: this.description,
      inStock: Number(this.stock) > 0,
      stock: Number(this.stock || 10)
    };

    this.productService.createProduct(payload).subscribe({
      next: (res) => {
        this.isSubmitting.set(false);
        this.successMessage.set(`Đã thêm thành công sản phẩm: ${this.name}`);
        setTimeout(() => this.router.navigate(['/admin/san-pham']), 1200);
      },
      error: (err) => {
        this.isSubmitting.set(false);
        this.errorMessage.set('Lỗi khi thêm sản phẩm: ' + (err.error?.error || 'Vui lòng kiểm tra lại'));
      }
    });
  }

  onImgError(event: any): void {
    event.target.src = '/images/products/yamaha-c40-classic.jpg';
  }
}
