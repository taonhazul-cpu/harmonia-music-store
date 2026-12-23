import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Article } from '../models/music.model';

export interface ArticlesResponse {
  success: boolean;
  articles: Article[];
  categories: any[];
}

export interface SingleArticleResponse {
  success: boolean;
  article: Article;
  related: Article[];
}

@Injectable({
  providedIn: 'root'
})
export class ArticleService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:3000/api';

  getArticles(category?: string, featured?: boolean): Observable<ArticlesResponse> {
    let params = new HttpParams();
    if (category) params = params.set('category', category);
    if (featured !== undefined) params = params.set('featured', String(featured));
    return this.http.get<ArticlesResponse>(`${this.apiUrl}/articles`, { params });
  }

  getArticleBySlug(slug: string): Observable<SingleArticleResponse> {
    return this.http.get<SingleArticleResponse>(`${this.apiUrl}/articles/${slug}`);
  }
}
