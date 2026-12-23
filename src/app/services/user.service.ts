import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { User } from '../models/music.model';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:3000/api';

  getUsers(): Observable<{ success: boolean; users: User[] }> {
    return this.http.get<{ success: boolean; users: User[] }>(`${this.apiUrl}/users`);
  }

  getUserById(id: string | number): Observable<{ success: boolean; user: User }> {
    return this.http.get<{ success: boolean; user: User }>(`${this.apiUrl}/users/${id}`);
  }

  updateUser(id: string | number, data: Partial<User>): Observable<{ success: boolean; user: User; message: string }> {
    return this.http.put<{ success: boolean; user: User; message: string }>(`${this.apiUrl}/users/${id}`, data);
  }

  updateRole(id: string | number, role: 'admin' | 'customer'): Observable<any> {
    return this.http.put(`${this.apiUrl}/users/${id}`, { role, isAdmin: role === 'admin' });
  }

  updateStatus(id: string | number, status: 'active' | 'locked'): Observable<any> {
    return this.http.put(`${this.apiUrl}/users/${id}`, { status });
  }

  deleteUser(id: string | number): Observable<{ success: boolean; message: string }> {
    return this.http.delete<{ success: boolean; message: string }>(`${this.apiUrl}/users/${id}`);
  }

  uploadAvatar(base64Image: string): Observable<{ success: boolean; url: string }> {
    return this.http.post<{ success: boolean; url: string }>(`${this.apiUrl}/upload`, { image: base64Image });
  }
}
