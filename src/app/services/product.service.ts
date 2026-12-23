import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { Product, Category, Brand } from '../models/music.model';

export interface ProductFilterParams {
  slug?: string;
  category?: string;
  brand?: string;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
  sort?: string;
  page?: number;
  limit?: number;
}

export interface ProductsResponse {
  success: boolean;
  products: Product[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  categories: Category[];
  brands: Brand[];
}

export interface SingleProductResponse {
  success: boolean;
  product: Product;
  related?: Product[];
}

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:3000/api';

  getProducts(params: ProductFilterParams = {}): Observable<ProductsResponse> {
    let httpParams = new HttpParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        httpParams = httpParams.set(key, String(value));
      }
    });

    return this.http.get<ProductsResponse>(`${this.apiUrl}/products`, { params: httpParams });
  }

  getProductBySlug(slug: string): Observable<SingleProductResponse> {
    return this.http.get<SingleProductResponse>(`${this.apiUrl}/products/${slug}`);
  }

  getCategories(): Observable<Category[]> {
    return this.http.get<{ success: boolean; categories: Category[] }>(`${this.apiUrl}/categories`)
      .pipe(map(res => res.categories || []));
  }

  getBrands(): Observable<Brand[]> {
    return this.http.get<{ success: boolean; brands: Brand[] }>(`${this.apiUrl}/brands`)
      .pipe(map(res => res.brands || []));
  }

  createProduct(product: Partial<Product>): Observable<any> {
    return this.http.post(`${this.apiUrl}/products`, product);
  }

  updateProduct(slugOrId: string | number, product: Partial<Product>): Observable<any> {
    return this.http.put(`${this.apiUrl}/products/${slugOrId}`, product);
  }

  deleteProduct(slugOrId: string | number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/products/${slugOrId}`);
  }

  createCategory(category: { name: string; icon?: string; slug?: string }): Observable<any> {
    return this.http.post(`${this.apiUrl}/categories`, category);
  }

  deleteCategory(id: string | number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/categories/${id}`);
  }

  uploadProductImage(file: File): Observable<{ success: boolean; url: string }> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<{ success: boolean; url: string }>(`${this.apiUrl}/upload?type=product`, formData);
  }
}
