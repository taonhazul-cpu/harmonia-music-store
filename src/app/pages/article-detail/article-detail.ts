import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ArticleService } from '../../services/article.service';
import { Article } from '../../models/music.model';

@Component({
  selector: 'app-article-detail',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    @if (isLoading()) {
      <div class="max-w-4xl mx-auto px-4 py-20">
        <div class="h-96 rounded-3xl bg-slate-900 animate-pulse border border-slate-800"></div>
      </div>
    } @else if (!article) {
      <div class="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 class="text-2xl font-bold text-white">Không tìm thấy bài viết này</h2>
        <a routerLink="/bai-viet" class="inline-block px-6 py-2.5 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs">
          Quay lại danh sách bài viết
        </a>
      </div>
    } @else {
      <!-- Breadcrumb -->
      <div class="bg-slate-950 border-b border-slate-800 py-4">
        <div class="max-w-4xl mx-auto px-4 flex items-center gap-2 text-xs text-slate-400">
          <a routerLink="/" class="hover:text-amber-400">Trang Chủ</a>
          <span>/</span>
          <a routerLink="/bai-viet" class="hover:text-amber-400">Cẩm Nang</a>
          <span>/</span>
          <span class="text-amber-400 truncate max-w-xs">{{ article.title }}</span>
        </div>
      </div>

      <article class="max-w-4xl mx-auto px-4 py-12">
        <div class="space-y-6">

          <!-- Meta -->
          <div class="flex flex-wrap items-center gap-3 text-xs">
            <span class="px-3 py-1 rounded-md bg-amber-500/10 text-amber-400 font-bold uppercase tracking-wider border border-amber-500/20">
              {{ article.category }}
            </span>
            <span class="text-slate-400"><i class="fa-regular fa-calendar"></i> {{ article.date }}</span>
            <span class="text-slate-400"><i class="fa-regular fa-eye"></i> {{ article.views }} lượt xem</span>
          </div>

          <h1 class="text-3xl sm:text-4xl lg:text-5xl font-black text-white font-display leading-tight">
            {{ article.title }}
          </h1>

          <div class="flex items-center gap-3 py-3 border-y border-slate-800">
            <div class="w-10 h-10 rounded-full bg-amber-500 text-slate-950 font-bold flex items-center justify-center">
              <i class="fa-solid fa-feather-pointed"></i>
            </div>
            <div>
              <div class="text-sm font-bold text-white">{{ article.author }}</div>
              <div class="text-xs text-slate-400">Biên tập viên Chuyên trang Âm nhạc Harmonia</div>
            </div>
          </div>

          <!-- Featured Image -->
          <div class="rounded-3xl overflow-hidden bg-slate-900 border border-slate-800 shadow-2xl">
            <img [src]="article.image" [alt]="article.title" class="w-full max-h-[480px] object-cover" (error)="onImgError($event, '/images/posts/chon-guitar.jpg')" />
          </div>

          <!-- Lead Summary -->
          <div class="p-6 rounded-2xl bg-amber-500/10 border-l-4 border-amber-500 text-amber-200 text-base leading-relaxed italic">
            "{{ article.summary }}"
          </div>

          <!-- Rich Content -->
          <div class="text-slate-300 text-base leading-loose space-y-6 pt-4 font-normal">
            <p>
              Đối với người yêu âm nhạc và các nghệ sĩ, việc lựa chọn và chăm sóc cây đàn hoặc bộ nhạc cụ của mình là một hành trình đầy đam mê. Tại Harmonia, chúng tôi luôn tin rằng mỗi cây đàn acoustic, piano điện hay kèn saxophone đều sở hữu một linh hồn và âm sắc độc bản.
            </p>
            <p>
              {{ article.content || 'Nội dung chi tiết đang được cập nhật thêm từ đội ngũ kỹ thuật viên và chuyên gia giảng dạy âm nhạc của chúng tôi.' }}
            </p>
            <h3 class="text-xl font-bold text-white pt-4">Lời Khuyên Của Chuyên Gia</h3>
            <p>
              Để duy trì chất âm chuẩn xác và tuổi thọ bền bỉ qua năm tháng, quý khách nên duy trì nhạc cụ ở điều kiện độ ẩm lý tưởng từ 45% - 55%, sử dụng bao đàn chống ẩm chuyên dụng và mang đến showroom Harmonia định kỳ 6 tháng/lần để được vệ sinh và cân chỉnh miễn phí.
            </p>
          </div>

          <!-- Share & Back -->
          <div class="pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
            <a routerLink="/bai-viet" class="text-xs font-bold text-amber-400 hover:underline flex items-center gap-2">
              <i class="fa-solid fa-arrow-left"></i> Trở về danh sách cẩm nang
            </a>
            <div class="flex items-center gap-3 text-xs text-slate-400">
              <span>Chia sẻ bài viết:</span>
              <button class="w-8 h-8 rounded-lg bg-slate-900 border border-slate-800 hover:text-amber-400 flex items-center justify-center"><i class="fa-brands fa-facebook-f"></i></button>
              <button class="w-8 h-8 rounded-lg bg-slate-900 border border-slate-800 hover:text-amber-400 flex items-center justify-center"><i class="fa-brands fa-twitter"></i></button>
            </div>
          </div>

          <!-- Related Posts -->
          @if (relatedArticles.length > 0) {
            <div class="pt-12 mt-12 border-t border-slate-800 space-y-6">
              <h3 class="text-xl font-black text-white font-display">Bài Viết Liên Quan</h3>
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-6">
                @for (rel of relatedArticles; track rel.id) {
                  <a [routerLink]="['/bai-viet', rel.slug]" class="group bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden p-3 block hover:border-amber-500/40 transition-all">
                    <div class="aspect-video rounded-xl overflow-hidden mb-3 bg-slate-850">
                      <img [src]="rel.image" [alt]="rel.title" class="w-full h-full object-cover group-hover:scale-105 transition-transform" (error)="onImgError($event, '/images/posts/chon-guitar.jpg')" />
                    </div>
                    <span class="text-[10px] text-amber-400 font-bold uppercase">{{ rel.category }}</span>
                    <h4 class="text-xs font-bold text-white group-hover:text-amber-400 line-clamp-2 mt-1">
                      {{ rel.title }}
                    </h4>
                  </a>
                }
              </div>
            </div>
          }

        </div>
      </article>
    }
  `
})
export class ArticleDetailComponent implements OnInit {
  articleService = inject(ArticleService);
  route = inject(ActivatedRoute);

  article: Article | null = null;
  relatedArticles: Article[] = [];
  isLoading = signal(true);

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      const slug = params['slug'];
      if (slug) {
        this.loadArticle(slug);
      }
    });
  }

  loadArticle(slug: string): void {
    this.isLoading.set(true);
    this.articleService.getArticleBySlug(slug).subscribe({
      next: (res) => {
        this.article = res.article;
        this.relatedArticles = res.related || [];
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false)
    });
  }

  onImgError(event: any, fallback: string): void {
    event.target.src = fallback;
  }
}
