import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

export interface ChatMessage {
  id: number;
  sessionId: string;
  sender: 'user' | 'admin';
  senderName: string;
  message: string;
  timestamp: string;
  isRead: boolean;
}

export interface ChatSession {
  id: string;
  sessionId: string;
  customerName: string;
  customerEmail?: string;
  customerPhone?: string;
  userId?: string | number | null;
  avatar?: string | null;
  lastMessage: string;
  lastSender: 'user' | 'admin';
  lastMessageTime: string;
  unreadAdminCount: number;
  unreadUserCount: number;
  status: 'open' | 'resolved';
  createdAt: string;
  updatedAt: string;
}

@Injectable({
  providedIn: 'root'
})
export class ChatService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:3000/api';

  // Signals for real-time notification
  unreadAdminCount = signal<number>(0);
  unreadUserCount = signal<number>(0);

  // Client Session ID in localStorage
  private sessionKey = 'harmonia_chat_session_id';

  getOrCreateSessionId(): string {
    if (typeof window === 'undefined') return 'sess_default';
    let sid = localStorage.getItem(this.sessionKey);
    if (!sid) {
      sid = `sess_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      localStorage.setItem(this.sessionKey, sid);
    }
    return sid;
  }

  // Get messages for a session
  getMessages(sessionId: string, markAsRead?: 'user' | 'admin'): Observable<{ success: boolean; session: ChatSession | null; messages: ChatMessage[]; unreadAdminTotal: number }> {
    const params: any = { sessionId };
    if (markAsRead) params.markAsRead = markAsRead;

    return this.http.get<{ success: boolean; session: ChatSession | null; messages: ChatMessage[]; unreadAdminTotal: number }>(
      `${this.apiUrl}/chat`,
      { params }
    ).pipe(
      tap(res => {
        if (typeof res.unreadAdminTotal === 'number') {
          this.unreadAdminCount.set(res.unreadAdminTotal);
        }
        if (res.session && markAsRead === 'user') {
          this.unreadUserCount.set(0);
        }
      })
    );
  }

  // Send a message
  sendMessage(payload: {
    sessionId?: string;
    sender: 'user' | 'admin';
    senderName: string;
    message: string;
    customerInfo?: any;
  }): Observable<{ success: boolean; sessionId: string; message: ChatMessage; botGreeting?: ChatMessage; session: ChatSession; unreadAdminTotal: number }> {
    return this.http.post<{ success: boolean; sessionId: string; message: ChatMessage; botGreeting?: ChatMessage; session: ChatSession; unreadAdminTotal: number }>(
      `${this.apiUrl}/chat`,
      payload
    ).pipe(
      tap(res => {
        if (typeof res.unreadAdminTotal === 'number') {
          this.unreadAdminCount.set(res.unreadAdminTotal);
        }
      })
    );
  }

  // Get all chat sessions (Admin)
  getAllSessions(): Observable<{ success: boolean; sessions: ChatSession[]; unreadAdminTotal: number }> {
    return this.http.get<{ success: boolean; sessions: ChatSession[]; unreadAdminTotal: number }>(`${this.apiUrl}/chat`).pipe(
      tap(res => {
        if (typeof res.unreadAdminTotal === 'number') {
          this.unreadAdminCount.set(res.unreadAdminTotal);
        }
      })
    );
  }

  // Check unread count for bell notification
  checkUnreadCount(): Observable<{ success: boolean; sessions: ChatSession[]; unreadAdminTotal: number }> {
    return this.http.get<{ success: boolean; sessions: ChatSession[]; unreadAdminTotal: number }>(`${this.apiUrl}/chat`).pipe(
      tap(res => {
        if (typeof res.unreadAdminTotal === 'number') {
          this.unreadAdminCount.set(res.unreadAdminTotal);
        }
      })
    );
  }

  // Delete a session (Admin)
  deleteSession(sessionId: string): Observable<{ success: boolean; message: string; unreadAdminTotal: number }> {
    return this.http.delete<{ success: boolean; message: string; unreadAdminTotal: number }>(
      `${this.apiUrl}/chat`,
      { params: { sessionId } }
    ).pipe(
      tap(res => {
        if (typeof res.unreadAdminTotal === 'number') {
          this.unreadAdminCount.set(res.unreadAdminTotal);
        }
      })
    );
  }
}
