import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { User } from '../models/music.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:3000/api/auth';
  private readonly USER_KEY = 'harmonia_user';
  private readonly TOKEN_KEY = 'harmonia_token';

  readonly currentUser = signal<User | null>(this.loadUserFromStorage());
  readonly isLoggedIn = computed(() => this.currentUser() !== null);
  readonly isAdmin = computed(() => this.currentUser()?.isAdmin || this.currentUser()?.role === 'admin');

  constructor() {
    this.refreshCurrentUser();
  }

  getAvatarUrl(avatar?: string | null): string {
    if (!avatar) return '';
    if (avatar.startsWith('data:image') || avatar.startsWith('http://') || avatar.startsWith('https://')) {
      return avatar;
    }
    if (avatar.startsWith('/images/avatars/')) {
      return `http://localhost:3000${avatar}`;
    }
    return avatar;
  }

  refreshCurrentUser(): void {
    const user = this.currentUser();
    if (!user || !user.id) return;
    this.http.get<{ success: boolean; user: User }>(`http://localhost:3000/api/users/${user.id}`).subscribe({
      next: (res) => {
        if (res.success && res.user) {
          const merged: User = {
            ...user,
            ...res.user,
            avatar: res.user.avatar || user.avatar || ''
          };
          this.setCurrentUser(merged);
        }
      },
      error: () => {}
    });
  }

  private loadUserFromStorage(): User | null {
    try {
      if (typeof window !== 'undefined') {
        const rawLocal = window.localStorage ? localStorage.getItem(this.USER_KEY) : null;
        if (rawLocal) return JSON.parse(rawLocal);
        const rawSession = window.sessionStorage ? sessionStorage.getItem(this.USER_KEY) : null;
        if (rawSession) return JSON.parse(rawSession);
      }
    } catch (e) {
      console.error(e);
    }
    return null;
  }

  getToken(): string | null {
    try {
      if (typeof window !== 'undefined') {
        return (window.localStorage ? localStorage.getItem(this.TOKEN_KEY) : null) ||
               (window.sessionStorage ? sessionStorage.getItem(this.TOKEN_KEY) : null);
      }
    } catch (e) {
      console.error(e);
    }
    return null;
  }

  login(email: string, password: string, rememberMe: boolean = true): Observable<{ success: boolean; user: User; token: string; message: string }> {
    return this.http.post<{ success: boolean; user: User; token: string; message: string }>(
      `${this.apiUrl}/login`,
      { email, password }
    ).pipe(
      tap(res => {
        if (res.success && res.user) {
          this.currentUser.set(res.user);
          if (rememberMe) {
            try {
              sessionStorage.removeItem(this.USER_KEY);
              sessionStorage.removeItem(this.TOKEN_KEY);
              localStorage.setItem(this.USER_KEY, JSON.stringify(res.user));
              localStorage.setItem(this.TOKEN_KEY, res.token);
            } catch (e) {}
          } else {
            try {
              localStorage.removeItem(this.USER_KEY);
              localStorage.removeItem(this.TOKEN_KEY);
              sessionStorage.setItem(this.USER_KEY, JSON.stringify(res.user));
              sessionStorage.setItem(this.TOKEN_KEY, res.token);
            } catch (e) {}
          }
        }
      })
    );
  }

  sendRegisterCode(email: string, fullName: string): Observable<{ success: boolean; message: string; email: string; code?: string; preview?: string }> {
    return this.http.post<{ success: boolean; message: string; email: string; code?: string; preview?: string }>(
      `${this.apiUrl}/send-register-code`,
      { email, fullName }
    );
  }

  register(data: { fullName: string; email: string; password: string; phone?: string; confirmPassword?: string }): Observable<{
    success: boolean;
    message: string;
    data?: {
      id: number;
      fullName: string;
      email: string;
      role: string;
      verificationToken: string;
      verifyUrl: string;
      previewUrl?: string | null;
    };
    error?: string;
  }> {
    return this.http.post<{
      success: boolean;
      message: string;
      data?: any;
      error?: string;
    }>(`${this.apiUrl}/register`, data);
  }

  verifyEmail(token: string): Observable<{
    success: boolean;
    message: string;
    token: string;
    user: User;
  }> {
    return this.http.get<{
      success: boolean;
      message: string;
      token: string;
      user: User;
    }>(`${this.apiUrl}/verify-email?token=${encodeURIComponent(token)}`).pipe(
      tap((res) => {
        if (res.success && res.user && res.token) {
          this.setCurrentUser(res.user);
          try {
            if (typeof window !== 'undefined') {
              localStorage.setItem(this.USER_KEY, JSON.stringify(res.user));
              localStorage.setItem(this.TOKEN_KEY, res.token);
            }
          } catch (e) {}
        }
      })
    );
  }

  sendForgotPasswordCode(email: string): Observable<{ success: boolean; message: string; email: string; code?: string; preview?: string }> {
    return this.http.post<{ success: boolean; message: string; email: string; code?: string; preview?: string }>(
      `${this.apiUrl}/forgot-password`,
      { email }
    );
  }

  resetPassword(data: { email: string; code: string; newPassword: string }): Observable<{ success: boolean; message: string }> {
    return this.http.post<{ success: boolean; message: string }>(
      `${this.apiUrl}/reset-password`,
      data
    );
  }

  getMockEmails(email?: string): Observable<{ success: boolean; emails: any[] }> {
    const url = email ? `${this.apiUrl}/mock-emails?email=${encodeURIComponent(email)}` : `${this.apiUrl}/mock-emails`;
    return this.http.get<{ success: boolean; emails: any[] }>(url);
  }

  setCurrentUser(user: User): void {
    this.currentUser.set(user);
    try {
      if (typeof window !== 'undefined') {
        if (window.sessionStorage && sessionStorage.getItem(this.USER_KEY)) {
          sessionStorage.setItem(this.USER_KEY, JSON.stringify(user));
        } else if (window.localStorage) {
          localStorage.setItem(this.USER_KEY, JSON.stringify(user));
        }
      }
    } catch (e) {
      console.error(e);
    }
  }

  logout(): void {
    this.currentUser.set(null);
    try {
      if (typeof window !== 'undefined') {
        if (window.localStorage) {
          localStorage.removeItem(this.USER_KEY);
          localStorage.removeItem(this.TOKEN_KEY);
        }
        if (window.sessionStorage) {
          sessionStorage.removeItem(this.USER_KEY);
          sessionStorage.removeItem(this.TOKEN_KEY);
        }
      }
    } catch (e) {}
  }
}
