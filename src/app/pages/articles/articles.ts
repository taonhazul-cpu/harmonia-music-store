import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ArticleService } from '../../services/article.service';
import { Article } from '../../models/music.model';

@Component({
  selector: 'app-articles',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <!-- Header -->
    <div class="bg-slate-950 border-b border-slate-800 py-8">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex items-center gap-2 text-xs text-slate-400 mb-2">
          <a routerLink="/" class="hover:text-amber-400">Trang Chủ</a>
          <span>/</span>
          <span class="text-amber-400 font-semibold">Bài Viết & Cẩm Nang</span>
        </div>
        <h1 class="text-3xl font-black text-white font-display">Cẩm Nang & Tin Tức Âm Nhạc</h1>
        <p class="text-sm text-slate-400 mt-1">Kiến thức chuyên sâu, mẹo bảo quản và kinh nghiệm chọn mua nhạc cụ từ các chuyên gia hàng đầu</p>
      </div>
    </div>

    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">

      @if (isLoading()) {
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          @for (item of [1,2,3,4,5,6]; track item) {
            <div class="h-80 rounded-2xl bg-slate-900 animate-pulse border border-slate-800"></div>
          }
        </div>
      } @else {
        <!-- Featured Top Article -->
        @if (featuredArticle()) {
          <div class="mb-12 bg-slate-900 border border-slate-800 hover:border-amber-500/40 rounded-3xl overflow-hidden shadow-2xl transition-all grid grid-cols-1 lg:grid-cols-12 group">
            <div class="lg:col-span-7 aspect-video lg:aspect-auto overflow-hidden bg-slate-850">
              <img [src]="featuredArticle()?.image" [alt]="featuredArticle()?.title" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" (error)="onImgError($event, '/images/posts/chon-guitar.jpg')" />
            </div>
            <div class="lg:col-span-5 p-8 sm:p-10 flex flex-col justify-center space-y-4">
              <div class="flex items-center gap-2 text-xs">
                <span class="px-2.5 py-1 rounded-md bg-amber-500/20 text-amber-400 font-bold uppercase tracking-wider">
                  {{ featuredArticle()?.category }}
                </span>
                <span class="text-slate-400">• {{ featuredArticle()?.date }}</span>
              </div>
              <a [routerLink]="['/bai-viet', featuredArticle()?.slug]" class="text-2xl sm:text-3xl font-black text-white group-hover:text-amber-400 transition-colors font-display leading-tight">
                {{ featuredArticle()?.title }}
              </a>
              <p class="text-slate-300 text-sm leading-relaxed line-clamp-3">
                {{ featuredArticle()?.summary }}
              </p>
              <div class="pt-2 flex items-center justify-between text-xs text-slate-400">
                <span class="font-medium text-slate-300"><i class="fa-solid fa-user-pen text-amber-500"></i> {{ featuredArticle()?.author }}</span>
                <a [routerLink]="['/bai-viet', featuredArticle()?.slug]" class="px-4 py-2 rounded-xl bg-amber-500 text-slate-950 font-bold hover:bg-amber-400 transition-colors">
                  Đọc Bài Viết <i class="fa-solid fa-arrow-right"></i>
                </a>
              </div>
            </div>
          </div>
        }

        <!-- Articles Grid -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          @for (article of articles; track article.id) {
            <div class="group bg-slate-900 border border-slate-800 hover:border-amber-500/40 rounded-3xl overflow-hidden flex flex-col transition-all hover:-translate-y-1 shadow-lg hover:shadow-xl">
              <div class="aspect-video overflow-hidden bg-slate-850">
                <img [src]="article.image" [alt]="article.title" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" (error)="onImgError($event, '/images/posts/chon-guitar.jpg')" />
              </div>
              <div class="p-6 flex flex-col flex-1">
                <div class="flex items-center justify-between text-xs text-slate-400 mb-2">
                  <span class="text-amber-400 font-semibold">{{ article.category }}</span>
                  <span>{{ article.date }}</span>
                </div>
                <a [routerLink]="['/bai-viet', article.slug]" class="font-bold text-white group-hover:text-amber-400 transition-colors text-base line-clamp-2 mb-2 leading-snug">
                  {{ article.title }}
                </a>
                <p class="text-xs text-slate-400 line-clamp-2 leading-relaxed mb-4">
                  {{ article.summary }}
                </p>
                <div class="mt-auto pt-4 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
                  <span>{{ article.author }}</span>
                  <span class="text-amber-500 font-semibold flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                    Xem chi tiết <i class="fa-solid fa-arrow-right text-[10px]"></i>
                  </span>
                </div>
              </div>
            </div>
          }
        </div>
      }

    </div>
  `
})
export class ArticlesComponent implements OnInit {
  articleService = inject(ArticleService);

  articles: Article[] = [];
  featuredArticle = signal<Article | null>(null);
  isLoading = signal(true);

  ngOnInit(): void {
    this.articleService.getArticles().subscribe({
      next: (res) => {
        this.articles = res.articles || [];
        if (this.articles.length > 0) {
          this.featuredArticle.set(this.articles[0]);
        }
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false)
    });
  }

  onImgError(event: any, fallback: string): void {
    event.target.src = fallback;
  }
}
