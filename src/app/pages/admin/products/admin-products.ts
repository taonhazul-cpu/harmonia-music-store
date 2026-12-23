import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../../services/product.service';
import { CartService } from '../../../services/cart.service';
import { Product, Category, Brand } from '../../../models/music.model';
import { AdminSidebarComponent } from '../../../components/admin-sidebar/admin-sidebar';

@Component({
  selector: 'app-admin-products',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, AdminSidebarComponent],
  template: `
    <div class="bg-slate-950 border-b border-slate-800 py-8">
      <div class="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div class="flex items-center gap-2 text-xs text-amber-500 font-bold uppercase tracking-wider mb-1">
            <a routerLink="/admin" class="hover:underline">Quản Trị</a> / Quản Lý Sản Phẩm
          </div>
          <h1 class="text-3xl font-black text-white font-display">Danh Sách Nhạc Cụ ({{ products.length }})</h1>
          <p class="text-xs text-slate-400 mt-1">Đồng bộ hai chiều trực tiếp với cơ sở dữ liệu db.json</p>
        </div>
        <div class="flex items-center gap-3">
          <button (click)="loadProducts()" class="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-200 font-bold text-xs flex items-center gap-2 transition border border-slate-700">
            <i class="fa-solid fa-arrows-rotate" [class.fa-spin]="isLoading()"></i> Đồng Bộ Dữ Liệu
          </button>
          <a routerLink="/admin/san-pham/them" class="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-2 shadow-md transition">
            <i class="fa-solid fa-plus"></i> Thêm Nhạc Cụ Mới
          </a>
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
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
        <div class="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
          <span class="text-xs text-slate-400 font-semibold uppercase">Tổng Số Nhạc Cụ</span>
          <div class="text-2xl font-black text-white font-display">{{ products.length }}</div>
          <span class="text-[11px] text-amber-400 flex items-center gap-1">
            <i class="fa-solid fa-guitar"></i> Tất cả trong database
          </span>
        </div>
        <div class="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
          <span class="text-xs text-slate-400 font-semibold uppercase">Đang Còn Hàng</span>
          <div class="text-2xl font-black text-emerald-400 font-display">{{ countInStock() }}</div>
          <span class="text-[11px] text-emerald-400/80 flex items-center gap-1">
            <i class="fa-solid fa-circle-check"></i> Sẵn sàng giao ngay
          </span>
        </div>
        <div class="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
          <span class="text-xs text-slate-400 font-semibold uppercase">Tạm Hết Hàng</span>
          <div class="text-2xl font-black text-rose-400 font-display">{{ countOutOfStock() }}</div>
          <span class="text-[11px] text-rose-400/80 flex items-center gap-1">
            <i class="fa-solid fa-circle-exclamation"></i> Cần nhập thêm kho
          </span>
        </div>
        <div class="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
          <span class="text-xs text-slate-400 font-semibold uppercase">Thương Hiệu Hợp Tác</span>
          <div class="text-2xl font-black text-purple-400 font-display">{{ countBrands() }}</div>
          <span class="text-[11px] text-purple-400/80 flex items-center gap-1">
            <i class="fa-solid fa-award"></i> Chính hãng quốc tế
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
              placeholder="Tìm theo mã ID, tên đàn, thương hiệu, danh mục..."
              class="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 pl-10 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-amber-500"
            />
            <i class="fa-solid fa-magnifying-glass absolute left-3.5 top-3 text-slate-400 text-xs"></i>
          </div>

          <!-- Category filter -->
          <div>
            <select
              [(ngModel)]="selectedCategoryFilter"
              (ngModelChange)="onFilterChange()"
              class="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500"
            >
              <option value="">-- Tất cả danh mục --</option>
              @for (cat of categories; track cat.id) {
                @if (cat.id !== 'all') {
                  <option [value]="cat.name">{{ cat.name }}</option>
                }
              }
            </select>
          </div>

          <!-- Stock filter -->
          <div>
            <select
              [(ngModel)]="selectedStockFilter"
              (ngModelChange)="onFilterChange()"
              class="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500"
            >
              <option value="all">-- Tất cả trạng thái --</option>
              <option value="in_stock">Còn hàng ({{ countInStock() }})</option>
              <option value="out_of_stock">Hết hàng ({{ countOutOfStock() }})</option>
            </select>
          </div>
        </div>

        <div class="flex items-center justify-between text-xs text-slate-400 pt-2 border-t border-slate-800">
          <span>Tìm thấy <strong class="text-white">{{ filteredProducts().length }}</strong> / {{ products.length }} sản phẩm nhạc cụ</span>
          @if (searchQuery || selectedCategoryFilter || selectedStockFilter !== 'all') {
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

      <!-- Products Content: Responsive Table (md+) and Mobile Cards (<md) -->
      <div class="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        
        <!-- 1. DESKTOP / TABLET TABLE VIEW (Hiển thị từ md trở lên) -->
        <div class="hidden md:block overflow-x-auto">
          <table class="w-full text-left text-xs text-slate-300">
            <thead class="bg-slate-950 text-slate-400 uppercase font-bold border-b border-slate-800 tracking-wider">
              <tr>
                <th class="py-3 px-2 text-center w-12 whitespace-nowrap">ID</th>
                <th class="py-3 px-2 text-center w-14 whitespace-nowrap">Ảnh</th>
                <th class="py-3 px-3">Tên Sản Phẩm</th>
                <th class="py-3 px-2.5 whitespace-nowrap">Danh Mục</th>
                <th class="py-3 px-2.5 whitespace-nowrap">Thương Hiệu</th>
                <th class="py-3 px-2.5 whitespace-nowrap">Giá Bán</th>
                <th class="py-3 px-2.5 whitespace-nowrap text-center">Tồn Kho</th>
                <th class="py-3 px-3 text-right whitespace-nowrap w-28">Thao Tác</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-800/60">
              @if (isLoading()) {
                <tr>
                  <td colspan="8" class="p-12 text-center text-slate-400">
                    <i class="fa-solid fa-spinner fa-spin text-2xl text-amber-500 mb-2"></i>
                    <p>Đang tải dữ liệu sản phẩm từ db.json...</p>
                  </td>
                </tr>
              } @else if (filteredProducts().length === 0) {
                <tr>
                  <td colspan="8" class="p-12 text-center text-slate-500">
                    <i class="fa-solid fa-box-open text-3xl mb-2 block"></i>
                    Không tìm thấy sản phẩm nào phù hợp với bộ lọc.
                  </td>
                </tr>
              } @else {
                @for (p of paginatedProducts(); track p.id) {
                  <tr class="hover:bg-slate-850/60 transition-colors">
                    <!-- ID -->
                    <td class="py-2.5 px-2 font-mono font-bold text-amber-400 text-center text-xs">#{{ p.id }}</td>

                    <!-- Image -->
                    <td class="py-2.5 px-2 text-center">
                      <div class="w-10 h-10 bg-slate-950 border border-slate-800 rounded-lg p-0.5 mx-auto flex items-center justify-center overflow-hidden">
                        <img [src]="p.image" [alt]="p.name" class="max-h-full max-w-full object-contain" (error)="onImgError($event)" />
                      </div>
                    </td>

                    <!-- Name & Badge -->
                    <td class="py-2.5 px-3 min-w-0">
                      <div class="flex items-center gap-1.5 flex-wrap">
                        <a [routerLink]="['/san-pham', p.slug]" target="_blank" class="font-bold text-white hover:text-amber-400 transition-colors truncate max-w-[200px] lg:max-w-[240px] xl:max-w-[300px] text-xs" [title]="p.name">
                          {{ p.name }}
                        </a>
                        @if (p.badge) {
                          <span class="px-1.5 py-0.5 rounded text-[9px] font-bold uppercase bg-amber-500/10 text-amber-400 border border-amber-500/20 whitespace-nowrap">
                            {{ p.badge }}
                          </span>
                        }
                      </div>
                      <span class="text-[10px] text-slate-500 font-mono block truncate max-w-[200px]">slug: {{ p.slug }}</span>
                    </td>

                    <!-- Category -->
                    <td class="py-2.5 px-2.5 whitespace-nowrap">
                      <span class="px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 text-[11px] font-medium inline-block whitespace-nowrap">
                        {{ p.category || 'Chưa phân loại' }}
                      </span>
                    </td>

                    <!-- Brand -->
                    <td class="py-2.5 px-2.5 whitespace-nowrap">
                      <span class="text-amber-400 font-semibold text-xs">{{ p.brand || 'Khác' }}</span>
                    </td>

                    <!-- Price -->
                    <td class="py-2.5 px-2.5 whitespace-nowrap">
                      <div class="font-bold text-white text-xs">{{ cart.formatPrice(p.price) }}</div>
                      @if (p.oldPrice && p.oldPrice > p.price) {
                        <div class="text-[10px] text-slate-500 line-through">{{ cart.formatPrice(p.oldPrice) }}</div>
                      }
                    </td>

                    <!-- Stock & Status Quick Toggle -->
                    <td class="py-2.5 px-2.5 whitespace-nowrap text-center">
                      <button
                        (click)="quickToggleStock(p)"
                        [title]="'Click để đổi sang ' + (p.inStock ? 'Hết hàng' : 'Còn hàng')"
                        class="px-2 py-0.5 rounded-full text-[10px] font-semibold inline-flex items-center gap-1 transition-all hover:scale-105 whitespace-nowrap"
                        [ngClass]="p.inStock ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'"
                      >
                        <i class="fa-solid" [ngClass]="p.inStock ? 'fa-check' : 'fa-xmark'"></i>
                        {{ p.inStock ? ((p.stock || 10) + ' còn') : 'Hết' }}
                      </button>
                    </td>

                    <!-- Action buttons -->
                    <td class="py-2.5 px-3 text-right whitespace-nowrap">
                      <div class="flex items-center justify-end gap-1.5 whitespace-nowrap">
                        <!-- Edit Button -->
                        <button
                          (click)="openEditModal(p)"
                          class="w-7 h-7 bg-blue-600/20 text-blue-400 hover:bg-blue-600 hover:text-white rounded-lg transition inline-flex items-center justify-center"
                          title="Sửa thông tin sản phẩm"
                        >
                          <i class="fa-solid fa-pen text-[11px]"></i>
                        </button>

                        <!-- Delete Button -->
                        <button
                          (click)="onDelete(p)"
                          class="w-7 h-7 bg-rose-600/20 text-rose-400 hover:bg-rose-600 hover:text-white rounded-lg transition inline-flex items-center justify-center"
                          title="Xóa nhạc cụ khỏi database"
                        >
                          <i class="fa-solid fa-trash text-[11px]"></i>
                        </button>

                        <!-- View Web -->
                        <a
                          [routerLink]="['/san-pham', p.slug]"
                          target="_blank"
                          class="w-7 h-7 rounded-lg bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition inline-flex items-center justify-center"
                          title="Xem trên website"
                        >
                          <i class="fa-solid fa-arrow-up-right-from-square text-[11px]"></i>
                        </a>
                      </div>
                    </td>
                  </tr>
                }
              }
            </tbody>
          </table>
        </div>

        <!-- 2. MOBILE CARD VIEW (Hiển thị trên màn hình nhỏ < md) -->
        <div class="md:hidden divide-y divide-slate-850">
          @if (isLoading()) {
            <div class="p-8 text-center text-slate-400">
              <i class="fa-solid fa-spinner fa-spin text-2xl text-amber-500 mb-2"></i>
              <p>Đang tải dữ liệu sản phẩm...</p>
            </div>
          } @else if (filteredProducts().length === 0) {
            <div class="p-8 text-center text-slate-500">
              <i class="fa-solid fa-box-open text-3xl mb-2 block"></i>
              Không tìm thấy sản phẩm nào phù hợp.
            </div>
          } @else {
            @for (p of paginatedProducts(); track p.id) {
              <div class="p-3.5 space-y-2.5 hover:bg-slate-850/40 transition-colors">
                <!-- Hàng trên: Ảnh, Thông tin chính, Badge -->
                <div class="flex items-start gap-3">
                  <div class="w-12 h-12 bg-slate-950 border border-slate-800 rounded-xl p-0.5 flex items-center justify-center overflow-hidden shrink-0">
                    <img [src]="p.image" [alt]="p.name" class="max-h-full max-w-full object-contain" (error)="onImgError($event)" />
                  </div>
                  <div class="flex-1 min-w-0">
                    <div class="flex items-center justify-between gap-1">
                      <span class="font-mono font-bold text-amber-400 text-xs">#{{ p.id }}</span>
                      @if (p.badge) {
                        <span class="px-1.5 py-0.5 rounded text-[9px] font-bold uppercase bg-amber-500/10 text-amber-400 border border-amber-500/20">
                          {{ p.badge }}
                        </span>
                      }
                    </div>
                    <a [routerLink]="['/san-pham', p.slug]" target="_blank" class="font-bold text-white hover:text-amber-400 text-xs line-clamp-1 mt-0.5 block" [title]="p.name">
                      {{ p.name }}
                    </a>
                    <div class="flex items-center gap-2 mt-1 text-[11px]">
                      <span class="px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-medium">{{ p.category || 'Chưa phân loại' }}</span>
                      <span class="text-amber-400 font-semibold">{{ p.brand || 'Khác' }}</span>
                    </div>
                  </div>
                </div>

                <!-- Hàng dưới: Giá, Nút kho, Nút thao tác -->
                <div class="flex items-center justify-between pt-2 border-t border-slate-800/60 gap-2">
                  <div>
                    <div class="font-bold text-white text-xs">{{ cart.formatPrice(p.price) }}</div>
                    @if (p.oldPrice && p.oldPrice > p.price) {
                      <div class="text-[10px] text-slate-500 line-through">{{ cart.formatPrice(p.oldPrice) }}</div>
                    }
                  </div>

                  <div class="flex items-center gap-2">
                    <!-- Toggle Stock Mobile -->
                    <button
                      (click)="quickToggleStock(p)"
                      class="px-2 py-0.5 rounded-full text-[10px] font-semibold inline-flex items-center gap-1"
                      [ngClass]="p.inStock ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'"
                    >
                      <i class="fa-solid" [ngClass]="p.inStock ? 'fa-check' : 'fa-xmark'"></i>
                      {{ p.inStock ? ((p.stock || 10) + ' còn') : 'Hết' }}
                    </button>

                    <!-- Action buttons -->
                    <div class="flex items-center gap-1">
                      <button
                        (click)="openEditModal(p)"
                        class="w-7 h-7 bg-blue-600/20 text-blue-400 hover:bg-blue-600 hover:text-white rounded-lg transition flex items-center justify-center text-xs"
                        title="Sửa"
                      >
                        <i class="fa-solid fa-pen text-[11px]"></i>
                      </button>
                      <button
                        (click)="onDelete(p)"
                        class="w-7 h-7 bg-rose-600/20 text-rose-400 hover:bg-rose-600 hover:text-white rounded-lg transition flex items-center justify-center text-xs"
                        title="Xóa"
                      >
                        <i class="fa-solid fa-trash text-[11px]"></i>
                      </button>
                      <a
                        [routerLink]="['/san-pham', p.slug]"
                        target="_blank"
                        class="w-7 h-7 rounded-lg bg-slate-800 text-slate-400 hover:text-white transition flex items-center justify-center text-xs"
                        title="Xem ngoài web"
                      >
                        <i class="fa-solid fa-arrow-up-right-from-square text-[11px]"></i>
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            }
          }
        </div>

        <!-- 3. THANH PHÂN TRANG RESPONSIVE (10 sản phẩm/trang) -->
        @if (filteredProducts().length > 0) {
          <div class="px-3 sm:px-4 py-3 bg-slate-950 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
            <div class="text-slate-400 text-center sm:text-left text-[11px] sm:text-xs">
              Hiển thị <span class="text-white font-bold">{{ getPaginationStart() }} - {{ getPaginationEnd() }}</span> trong <span class="text-amber-400 font-bold">{{ filteredProducts().length }}</span> SP (Trang {{ currentPage() }}/{{ totalPages() }})
            </div>
            <div class="flex items-center gap-1 sm:gap-1.5 flex-wrap justify-center">
              <!-- Nút Trang trước -->
              <button
                (click)="setPage(currentPage() - 1)"
                [disabled]="currentPage() === 1"
                class="px-2 sm:px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 disabled:opacity-30 disabled:hover:bg-slate-800 transition flex items-center gap-1 font-semibold text-xs"
                title="Trang trước"
              >
                <i class="fa-solid fa-chevron-left text-[10px]"></i> <span class="hidden xs:inline">Trước</span>
              </button>

              <!-- Các số trang -->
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

              <!-- Nút Trang sau -->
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

    <!-- ==================== EDIT PRODUCT MODAL ==================== -->
    @if (editingProduct()) {
      <div class="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
        <div class="bg-slate-900 border border-slate-700 rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl animate-scaleIn my-8">
          
          <!-- Modal Header -->
          <div class="p-6 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center text-lg">
                <i class="fa-solid fa-pen-to-square"></i>
              </div>
              <div>
                <h3 class="text-lg font-bold text-white">Chỉnh Sửa Nhạc Cụ #{{ editForm.id }}</h3>
                <p class="text-xs text-slate-400">Cập nhật thông tin lưu trực tiếp vào db.json</p>
              </div>
            </div>
            <button (click)="closeEditModal()" class="w-8 h-8 rounded-lg bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center">
              <i class="fa-solid fa-xmark"></i>
            </button>
          </div>

          <!-- Modal Body -->
          <form (ngSubmit)="onSaveEdit()" class="p-6 space-y-4 max-h-[75vh] overflow-y-auto">

            <!-- Product Name -->
            <div>
              <label class="text-xs text-slate-300 font-semibold block mb-1">Tên sản phẩm nhạc cụ *</label>
              <input
                type="text"
                [(ngModel)]="editForm.name"
                name="eName"
                required
                class="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500"
              />
            </div>

            <!-- Category & Brand -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="text-xs text-slate-300 font-semibold block mb-1">Danh mục *</label>
                <select
                  [(ngModel)]="editForm.category"
                  name="eCategory"
                  required
                  class="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500"
                >
                  @for (cat of categories; track cat.id) {
                    @if (cat.id !== 'all') {
                      <option [value]="cat.name">{{ cat.name }}</option>
                    }
                  }
                </select>
              </div>

              <div>
                <label class="text-xs text-slate-300 font-semibold block mb-1">Thương hiệu *</label>
                <input
                  type="text"
                  [(ngModel)]="editForm.brand"
                  name="eBrand"
                  required
                  placeholder="Yamaha, Fender, Roland, Gibson..."
                  class="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <!-- Price & Old Price -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="text-xs text-slate-300 font-semibold block mb-1">Giá bán hiện tại (VNĐ) *</label>
                <input
                  type="number"
                  [(ngModel)]="editForm.price"
                  name="ePrice"
                  required
                  min="0"
                  class="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500 font-mono"
                />
              </div>
              <div>
                <label class="text-xs text-slate-300 font-semibold block mb-1">Giá niêm yết cũ (VNĐ)</label>
                <input
                  type="number"
                  [(ngModel)]="editForm.oldPrice"
                  name="eOldPrice"
                  min="0"
                  placeholder="Để trống nếu không giảm giá"
                  class="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500 font-mono"
                />
              </div>
            </div>

            <!-- Stock & InStock Status -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
              <div>
                <label class="text-xs text-slate-300 font-semibold block mb-1">Số lượng tồn kho</label>
                <input
                  type="number"
                  [(ngModel)]="editForm.stock"
                  name="eStock"
                  min="0"
                  class="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500 font-mono"
                />
              </div>
              <div>
                <label class="text-xs text-slate-300 font-semibold block mb-1">Trạng thái kho hàng</label>
                <label class="flex items-center gap-3 bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    [(ngModel)]="editForm.inStock"
                    name="eInStock"
                    class="w-4 h-4 rounded text-amber-500 bg-slate-900 border-slate-700 focus:ring-0"
                  />
                  <span class="text-xs font-semibold" [ngClass]="editForm.inStock ? 'text-emerald-400' : 'text-rose-400'">
                    {{ editForm.inStock ? 'Đang còn hàng (Mở bán)' : 'Tạm hết hàng' }}
                  </span>
                </label>
              </div>
            </div>

            <!-- Badge & Discount -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="text-xs text-slate-300 font-semibold block mb-1">Huy hiệu (Badge)</label>
                <input
                  type="text"
                  [(ngModel)]="editForm.badge"
                  name="eBadge"
                  placeholder="Mới, Bán Chạy, Khuyến Mãi, Hot..."
                  class="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>
              <div>
                <label class="text-xs text-slate-300 font-semibold block mb-1">Mức giảm (VD: -15%)</label>
                <input
                  type="text"
                  [(ngModel)]="editForm.discount"
                  name="eDiscount"
                  placeholder="-10%, -20%..."
                  class="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <!-- Product Image & Upload -->
            <div>
              <label class="text-xs text-slate-300 font-semibold block mb-1">Hình ảnh sản phẩm *</label>
              <div class="flex items-center gap-4">
                <div class="w-16 h-16 bg-slate-950 border border-slate-700 rounded-xl p-1 flex items-center justify-center shrink-0 overflow-hidden">
                  <img [src]="editForm.image" alt="Preview" class="max-h-full max-w-full object-contain" (error)="onImgError($event)" />
                </div>
                <div class="flex-1 space-y-2">
                  <input
                    type="text"
                    [(ngModel)]="editForm.image"
                    name="eImage"
                    required
                    placeholder="/images/products/... hoặc URL"
                    class="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                  />
                  <div class="flex items-center gap-2">
                    <label class="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-750 text-slate-300 text-xs font-semibold cursor-pointer border border-slate-700 flex items-center gap-1.5">
                      <i class="fa-solid fa-cloud-arrow-up text-amber-500"></i>
                      <span>{{ isUploadingImg() ? 'Đang tải lên...' : 'Tải ảnh từ máy tính' }}</span>
                      <input type="file" accept="image/*" (change)="onUploadModalImage($event)" class="hidden" [disabled]="isUploadingImg()" />
                    </label>
                    <span class="text-[11px] text-slate-500">Tự lưu vào public/images/products</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Description -->
            <div>
              <label class="text-xs text-slate-300 font-semibold block mb-1">Mô tả sản phẩm</label>
              <textarea
                [(ngModel)]="editForm.description"
                name="eDescription"
                rows="3"
                placeholder="Mô tả âm thanh, chất gỗ, nguồn gốc nhạc cụ..."
                class="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
              ></textarea>
            </div>

            <!-- Modal Footer Buttons -->
            <div class="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
              <button
                type="button"
                (click)="closeEditModal()"
                class="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-300 font-semibold text-xs transition"
              >
                Hủy Bỏ
              </button>
              <button
                type="submit"
                [disabled]="isSaving()"
                class="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-md transition flex items-center gap-2 disabled:opacity-50"
              >
                @if (isSaving()) {
                  <i class="fa-solid fa-spinner fa-spin"></i> Đang Lưu db.json...
                } @else {
                  <i class="fa-solid fa-floppy-disk"></i> Lưu Cập Nhật
                }
              </button>
            </div>

          </form>

        </div>
      </div>
    }
  `
})
export class AdminProductsComponent implements OnInit {
  productService = inject(ProductService);
  cart = inject(CartService);

  products: Product[] = [];
  categories: Category[] = [];
  brands: Brand[] = [];

  searchQuery = '';
  selectedCategoryFilter = '';
  selectedStockFilter = 'all';

  // Pagination State
  currentPage = signal(1);
  readonly pageSize = 10;

  isLoading = signal(false);
  isSaving = signal(false);
  isUploadingImg = signal(false);
  alertMessage = signal('');

  // Edit Modal State
  editingProduct = signal<Product | null>(null);
  editForm: {
    id: number | string;
    slug: string;
    name: string;
    category: string;
    categorySlug: string;
    brand: string;
    price: number;
    oldPrice: number | null;
    discount: string;
    badge: string;
    stock: number;
    inStock: boolean;
    image: string;
    description: string;
  } = {
    id: '',
    slug: '',
    name: '',
    category: '',
    categorySlug: '',
    brand: '',
    price: 0,
    oldPrice: null,
    discount: '',
    badge: '',
    stock: 10,
    inStock: true,
    image: '',
    description: ''
  };

  ngOnInit(): void {
    this.loadProducts();
    this.loadCategoriesAndBrands();
  }

  loadProducts(): void {
    this.isLoading.set(true);
    this.productService.getProducts({ limit: 1000 }).subscribe({
      next: (res) => {
        this.products = res.products || [];
        this.isLoading.set(false);
        if (this.currentPage() > this.totalPages()) {
          this.currentPage.set(Math.max(1, this.totalPages()));
        }
      },
      error: () => this.isLoading.set(false)
    });
  }

  loadCategoriesAndBrands(): void {
    this.productService.getCategories().subscribe(cats => this.categories = cats);
    this.productService.getBrands().subscribe(brs => this.brands = brs);
  }

  filteredProducts(): Product[] {
    return this.products.filter(p => {
      // 1. Search Query
      if (this.searchQuery.trim()) {
        const q = this.searchQuery.trim().toLowerCase();
        const matchName = p.name.toLowerCase().includes(q);
        const matchBrand = (p.brand || '').toLowerCase().includes(q);
        const matchCategory = (p.category || '').toLowerCase().includes(q);
        const matchId = String(p.id).includes(q);
        if (!matchName && !matchBrand && !matchCategory && !matchId) return false;
      }

      // 2. Category Filter
      if (this.selectedCategoryFilter) {
        if (p.category !== this.selectedCategoryFilter && p.categorySlug !== this.selectedCategoryFilter) {
          return false;
        }
      }

      // 3. Stock Filter
      if (this.selectedStockFilter === 'in_stock' && !p.inStock) return false;
      if (this.selectedStockFilter === 'out_of_stock' && p.inStock) return false;

      return true;
    });
  }

  // Pagination Logic
  totalPages(): number {
    return Math.ceil(this.filteredProducts().length / this.pageSize) || 1;
  }

  paginatedProducts(): Product[] {
    const startIndex = (this.currentPage() - 1) * this.pageSize;
    return this.filteredProducts().slice(startIndex, startIndex + this.pageSize);
  }

  setPage(page: number): void {
    if (page >= 1 && page <= this.totalPages()) {
      this.currentPage.set(page);
    }
  }

  getPaginationStart(): number {
    if (this.filteredProducts().length === 0) return 0;
    return (this.currentPage() - 1) * this.pageSize + 1;
  }

  getPaginationEnd(): number {
    return Math.min(this.currentPage() * this.pageSize, this.filteredProducts().length);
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
    this.selectedCategoryFilter = '';
    this.selectedStockFilter = 'all';
    this.currentPage.set(1);
  }

  countInStock(): number {
    return this.products.filter(p => p.inStock).length;
  }

  countOutOfStock(): number {
    return this.products.filter(p => !p.inStock).length;
  }

  countBrands(): number {
    const set = new Set(this.products.map(p => p.brand).filter(Boolean));
    return set.size;
  }

  quickToggleStock(product: Product): void {
    const newStatus = !product.inStock;
    const currentStock = product.stock !== undefined ? product.stock : 10;
    const newStock = newStatus ? (currentStock > 0 ? currentStock : 10) : 0;

    this.productService.updateProduct(product.id, {
      inStock: newStatus,
      stock: newStock
    }).subscribe({
      next: () => {
        product.inStock = newStatus;
        product.stock = newStock;
        this.alertMessage.set(`Đã chuyển sản phẩm "${product.name}" sang: ${newStatus ? 'Còn hàng' : 'Hết hàng'}`);
      }
    });
  }

  openEditModal(product: Product): void {
    this.editingProduct.set(product);
    this.editForm = {
      id: product.id,
      slug: product.slug,
      name: product.name,
      category: product.category,
      categorySlug: product.categorySlug,
      brand: product.brand,
      price: product.price,
      oldPrice: product.oldPrice ?? null,
      discount: product.discount || '',
      badge: product.badge || '',
      stock: product.stock !== undefined ? product.stock : 10,
      inStock: product.inStock,
      image: product.image,
      description: product.description || ''
    };
  }

  closeEditModal(): void {
    this.editingProduct.set(null);
  }

  onUploadModalImage(event: any): void {
    const file = event.target.files?.[0];
    if (!file) return;

    this.isUploadingImg.set(true);
    this.productService.uploadProductImage(file).subscribe({
      next: (res) => {
        this.isUploadingImg.set(false);
        if (res.url) {
          this.editForm.image = res.url;
        }
      },
      error: () => this.isUploadingImg.set(false)
    });
  }

  onSaveEdit(): void {
    if (!this.editForm.name || !this.editForm.price) {
      alert('Vui lòng nhập tên và giá bán hợp lệ');
      return;
    }

    this.isSaving.set(true);

    const payload = {
      name: this.editForm.name,
      category: this.editForm.category,
      categorySlug: this.editForm.categorySlug,
      brand: this.editForm.brand,
      price: Number(this.editForm.price),
      oldPrice: this.editForm.oldPrice ? Number(this.editForm.oldPrice) : null,
      discount: this.editForm.discount || null,
      badge: this.editForm.badge || null,
      stock: Number(this.editForm.stock || 0),
      inStock: Boolean(this.editForm.inStock),
      image: this.editForm.image,
      description: this.editForm.description
    };

    this.productService.updateProduct(this.editForm.id, payload).subscribe({
      next: (res) => {
        this.isSaving.set(false);
        this.alertMessage.set(`Đã lưu thay đổi cho sản phẩm "${this.editForm.name}" thành công!`);
        this.closeEditModal();
        this.loadProducts();
      },
      error: (err) => {
        this.isSaving.set(false);
        alert('Lỗi khi cập nhật sản phẩm: ' + (err.error?.error || err.message));
      }
    });
  }

  onDelete(product: Product): void {
    if (confirm(`Bạn có chắc chắn muốn xóa sản phẩm "${product.name}" (#${product.id}) khỏi cơ sở dữ liệu?`)) {
      this.productService.deleteProduct(product.id).subscribe({
        next: () => {
          this.alertMessage.set(`Đã xóa thành công sản phẩm: ${product.name}`);
          this.loadProducts();
        },
        error: (err) => {
          alert('Lỗi khi xóa sản phẩm: ' + (err.error?.error || err.message));
        }
      });
    }
  }

  onImgError(event: any): void {
    event.target.src = '/images/products/yamaha-c40-classic.jpg';
  }
}
