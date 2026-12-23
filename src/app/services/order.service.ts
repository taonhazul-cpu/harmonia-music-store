import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Order, DashboardStats } from '../models/music.model';

@Injectable({
  providedIn: 'root'
})
export class OrderService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:3000/api';

  placeOrder(orderData: any): Observable<{ success: boolean; message: string; order: Order }> {
    return this.http.post<{ success: boolean; message: string; order: Order }>(`${this.apiUrl}/orders`, orderData);
  }

  getOrders(): Observable<{ success: boolean; orders: any[] }> {
    return this.http.get<{ success: boolean; orders: any[] }>(`${this.apiUrl}/orders`);
  }

  getOrderById(id: string | number): Observable<{ success: boolean; order: any }> {
    return this.http.get<{ success: boolean; order: any }>(`${this.apiUrl}/orders/${id}`);
  }

  updateOrder(id: string | number, data: any): Observable<{ success: boolean; message: string; order: any }> {
    return this.http.put<{ success: boolean; message: string; order: any }>(`${this.apiUrl}/orders/${id}`, data);
  }

  deleteOrder(id: string | number): Observable<{ success: boolean; message: string }> {
    return this.http.delete<{ success: boolean; message: string }>(`${this.apiUrl}/orders/${id}`);
  }

  getStats(): Observable<{ success: boolean; stats: DashboardStats }> {
    return this.http.get<{ success: boolean; stats: DashboardStats }>(`${this.apiUrl}/stats`);
  }

  getUserOrders(filters: { userId?: string | number; email?: string; phone?: string }): Observable<{ success: boolean; orders: any[] }> {
    const params: any = {};
    if (filters.userId) params.userId = String(filters.userId);
    if (filters.email) params.email = filters.email;
    if (filters.phone) params.phone = filters.phone;
    return this.http.get<{ success: boolean; orders: any[] }>(`${this.apiUrl}/orders`, { params });
  }

  cancelOrder(id: string | number, reason: string = 'Khách hàng yêu cầu hủy đơn'): Observable<{ success: boolean; message: string; order: any }> {
    return this.updateOrder(id, {
      status: 'Đã hủy',
      notes: reason
    });
  }

  confirmPayment(id: string | number, data: { transactionCode?: string; notes?: string } = {}): Observable<{ success: boolean; message: string; order: any }> {
    return this.http.put<{ success: boolean; message: string; order: any }>(`${this.apiUrl}/orders/${id}`, {
      confirmPayment: true,
      transactionCode: data.transactionCode,
      notes: data.notes
    });
  }
}
