import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../../services/product.service';
import { Category } from '../../../models/music.model';
import { AdminSidebarComponent } from '../../../components/admin-sidebar/admin-sidebar';

@Component({
  selector: 'app-admin-categories',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, AdminSidebarComponent],
  template: `
    <div class="bg-slate-950 border-b border-slate-800 py-8">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex items-center gap-2 text-xs text-amber-500 font-bold uppercase tracking-wider mb-1">
          <a routerLink="/admin" class="hover:underline">Quản Trị</a> / Danh Mục
        </div>
        <h1 class="text-3xl font-black text-white font-display">Quản Lý Phân Loại Nhạc Cụ</h1>
      </div>
    </div>

    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div class="flex flex-col lg:flex-row gap-8 items-start">
        <!-- Thanh menu dọc bên trái -->
        <app-admin-sidebar></app-admin-sidebar>

        <!-- Nội dung chính bên phải -->
        <div class="flex-1 min-w-0 w-full">
          <div class="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">

            <!-- Form Add Category (Left) -->
            <div class="xl:col-span-5 bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl space-y-5">
          <h2 class="text-base font-bold text-white flex items-center gap-2">
            <i class="fa-solid fa-folder-plus text-amber-500"></i> Thêm Danh Mục Mới
          </h2>

          @if (message()) {
            <div class="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs">
              {{ message() }}
            </div>
          }

          <form (ngSubmit)="onAddCategory()" class="space-y-4">
            <div>
              <label class="text-xs text-slate-300 font-semibold block mb-1.5">Tên danh mục *</label>
              <input
                type="text"
                [(ngModel)]="newCatName"
                name="cName"
                required
                placeholder="Ví dụ: Đàn Ukulele, Đàn Mandolin..."
                class="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label class="text-xs text-slate-300 font-semibold block mb-1.5">Mã biểu tượng (Font Awesome class)</label>
              <input
                type="text"
                [(ngModel)]="newCatIcon"
                name="cIcon"
                placeholder="fa-guitar, fa-music, fa-drum..."
                class="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
              />
            </div>

            <button
              type="submit"
              class="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2"
            >
              <i class="fa-solid fa-plus"></i> Tạo Danh Mục Mới
            </button>
          </form>
        </div>

        <!-- Categories List (Right) -->
        <div class="xl:col-span-7 bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-xl">
          <div class="p-6 border-b border-slate-800 flex justify-between items-center">
            <h2 class="text-base font-bold text-white">Danh Sách Danh Mục Hiện Tại</h2>
            <span class="text-xs text-slate-400">{{ categories.length }} phân loại</span>
          </div>

          <div class="divide-y divide-slate-850">
            @for (cat of categories; track cat.id) {
              <div class="p-4 flex items-center justify-between hover:bg-slate-850/50 transition-colors">
                <div class="flex items-center gap-3">
                  <div class="w-10 h-10 rounded-xl bg-slate-800 text-amber-400 flex items-center justify-center text-base">
                    <i class="fa-solid" [ngClass]="cat.icon || 'fa-music'"></i>
                  </div>
                  <div>
                    <h3 class="text-sm font-bold text-white">{{ cat.name }}</h3>
                    <span class="text-xs text-slate-400">Slug: <code class="text-amber-400">{{ cat.slug || 'all' }}</code> • {{ cat.productCount || 0 }} sản phẩm</span>
                  </div>
                </div>

                @if (cat.id !== 'all') {
                  <button
                    (click)="onDeleteCategory(cat)"
                    class="p-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 text-xs"
                    title="Xóa danh mục"
                  >
                    <i class="fa-solid fa-trash-can"></i>
                  </button>
                }
              </div>
            }
          </div>
        </div>

          </div>
        </div>
      </div>
    </div>
  `
})
export class AdminCategoriesComponent implements OnInit {
  productService = inject(ProductService);

  categories: Category[] = [];
  newCatName = '';
  newCatIcon = 'fa-guitar';
  message = signal('');

  ngOnInit(): void {
    this.loadCategories();
  }

  loadCategories(): void {
    this.productService.getCategories().subscribe(res => this.categories = res);
  }

  onAddCategory(): void {
    if (!this.newCatName.trim()) return;

    this.productService.createCategory({
      name: this.newCatName.trim(),
      icon: this.newCatIcon.trim() || 'fa-music'
    }).subscribe({
      next: () => {
        this.message.set(`Đã thêm thành công danh mục: ${this.newCatName}`);
        this.newCatName = '';
        this.loadCategories();
      }
    });
  }

  onDeleteCategory(category: Category): void {
    if (confirm(`Bạn có chắc muốn xóa danh mục "${category.name}"?`)) {
      this.productService.deleteCategory(category.id).subscribe({
        next: () => {
          this.message.set(`Đã xóa danh mục: ${category.name}`);
          this.loadCategories();
        }
      });
    }
  }
}
