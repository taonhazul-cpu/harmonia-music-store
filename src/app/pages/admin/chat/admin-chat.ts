import { Component, OnInit, OnDestroy, inject, signal, ViewChild, ElementRef, AfterViewChecked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ChatService, ChatSession, ChatMessage } from '../../../services/chat.service';
import { AuthService } from '../../../services/auth.service';
import { AdminSidebarComponent } from '../../../components/admin-sidebar/admin-sidebar';

@Component({
  selector: 'app-admin-chat',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, AdminSidebarComponent],
  template: `
    <!-- Top Banner -->
    <div class="bg-slate-950 border-b border-slate-800 py-8">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div class="flex items-center gap-2 text-xs text-amber-500 font-bold uppercase tracking-wider mb-1">
            <a routerLink="/admin" class="hover:underline">Quản Trị</a> / Quản Lý Box Chat Khách Hàng
          </div>
          <h1 class="text-3xl font-black text-white font-display">Trung Tâm Hỗ Trợ & Tư Vấn Nhạc Cụ ({{ sessions.length }})</h1>
          <p class="text-xs text-slate-400 mt-1">Trò chuyện trực tiếp với khách hàng, giải đáp thắc mắc và tư vấn mua đàn thời gian thực</p>
        </div>
        <div class="flex items-center gap-3">
          <button
            (click)="loadSessions()"
            class="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-200 font-bold text-xs flex items-center gap-2 transition border border-slate-700 cursor-pointer"
          >
            <i class="fa-solid fa-arrows-rotate" [class.fa-spin]="isLoading()"></i> Làm Mới Dữ Liệu
          </button>
        </div>
      </div>
    </div>

    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div class="flex flex-col lg:flex-row gap-8 items-start">
        <!-- Thanh menu dọc bên trái -->
        <app-admin-sidebar></app-admin-sidebar>

        <!-- Nội dung chính bên phải -->
        <div class="flex-1 min-w-0 w-full space-y-8">

      <!-- KPI METRIC CARDS -->
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
        <div class="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
          <span class="text-xs text-slate-400 font-semibold uppercase">Tổng Phiên Trò Chuyện</span>
          <div class="text-2xl font-black text-white font-display">{{ sessions.length }}</div>
          <span class="text-[11px] text-blue-400 flex items-center gap-1">
            <i class="fa-solid fa-comments"></i> Khách đã nhắn tin
          </span>
        </div>

        <div class="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
          <span class="text-xs text-slate-400 font-semibold uppercase">Tin Nhắn Mới Chưa Đọc</span>
          <div class="text-2xl font-black text-rose-400 font-display">{{ unreadTotal() }}</div>
          <span class="text-[11px] text-rose-300 flex items-center gap-1">
            <i class="fa-solid fa-bell"></i> Cần phản hồi sớm
          </span>
        </div>

        <div class="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
          <span class="text-xs text-slate-400 font-semibold uppercase">Hội Thoại Đang Mở</span>
          <div class="text-2xl font-black text-amber-400 font-display">{{ countOpenSessions() }}</div>
          <span class="text-[11px] text-amber-300 flex items-center gap-1">
            <i class="fa-solid fa-door-open"></i> Đang tương tác
          </span>
        </div>

        <div class="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
          <span class="text-xs text-slate-400 font-semibold uppercase">Tỉ Lệ Hỗ Trợ 24/7</span>
          <div class="text-2xl font-black text-emerald-400 font-display">100%</div>
          <span class="text-[11px] text-emerald-300 flex items-center gap-1">
            <i class="fa-solid fa-shield-check"></i> Trực tuyến sẵn sàng
          </span>
        </div>
      </div>

      <!-- CHAT CONSOLE: 2 COLUMNS -->
      <div class="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl grid grid-cols-1 lg:grid-cols-12 min-h-[620px]">
        
        <!-- LEFT COLUMN: SESSIONS LIST (4 cols) -->
        <div class="lg:col-span-4 border-r border-slate-800 flex flex-col bg-slate-950/60">
          
          <!-- Search & Filter Toolbar -->
          <div class="p-4 border-b border-slate-800 space-y-3">
            <div class="relative">
              <i class="fa-solid fa-magnifying-glass absolute left-3.5 top-3 text-slate-500 text-xs"></i>
              <input
                type="text"
                [(ngModel)]="searchQuery"
                placeholder="Tìm khách theo tên, SĐT, tin nhắn..."
                class="w-full bg-slate-900 border border-slate-700/80 rounded-xl pl-9 pr-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
              />
            </div>

            <!-- Filter Pills -->
            <div class="flex items-center gap-2">
              <button
                type="button"
                (click)="filterType = 'all'"
                class="px-3 py-1 rounded-lg text-xs font-semibold transition cursor-pointer"
                [ngClass]="filterType === 'all' ? 'bg-amber-500 text-slate-950 font-bold' : 'bg-slate-800 text-slate-400 hover:text-white'"
              >
                Tất Cả ({{ sessions.length }})
              </button>
              <button
                type="button"
                (click)="filterType = 'unread'"
                class="px-3 py-1 rounded-lg text-xs font-semibold transition cursor-pointer flex items-center gap-1.5"
                [ngClass]="filterType === 'unread' ? 'bg-rose-500 text-white font-bold' : 'bg-slate-800 text-slate-400 hover:text-white'"
              >
                <span>Chưa Đọc</span>
                @if (unreadTotal() > 0) {
                  <span class="w-2 h-2 rounded-full bg-white"></span>
                }
              </button>
            </div>
          </div>

          <!-- Session Items List -->
          <div class="flex-1 overflow-y-auto divide-y divide-slate-850/80 max-h-[520px]">
            @if (filteredSessions().length === 0) {
              <div class="p-8 text-center text-slate-500 text-xs space-y-2">
                <i class="fa-solid fa-inbox text-3xl text-slate-600 block"></i>
                <span>Không có cuộc hội thoại nào phù hợp.</span>
              </div>
            } @else {
              @for (sess of filteredSessions(); track sess.sessionId || sess.id) {
                <div
                  (click)="selectSession(sess)"
                  class="p-4 cursor-pointer transition flex items-start gap-3 hover:bg-slate-850/80 relative"
                  [ngClass]="selectedSession()?.sessionId === sess.sessionId ? 'bg-slate-800/90 border-l-4 border-amber-500' : ''"
                >
                  <!-- Avatar -->
                  <div class="w-10 h-10 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-xs text-amber-400 shrink-0 shadow">
                    @if (sess.avatar) {
                      <img [src]="sess.avatar" alt="Avatar" class="w-full h-full rounded-full object-cover" />
                    } @else {
                      {{ (sess.customerName || 'U').charAt(0).toUpperCase() }}
                    }
                  </div>

                  <!-- Text Details -->
                  <div class="flex-1 min-w-0">
                    <div class="flex items-center justify-between gap-1">
                      <h4 class="text-xs font-bold text-white truncate">{{ sess.customerName || 'Khách Vãng Lai' }}</h4>
                      <span class="text-[10px] text-slate-500 shrink-0">{{ formatTime(sess.lastMessageTime || sess.updatedAt) }}</span>
                    </div>

                    <p class="text-[11px] text-slate-400 truncate mt-0.5" [ngClass]="sess.unreadAdminCount > 0 ? 'text-amber-200 font-semibold' : ''">
                      @if (sess.lastSender === 'admin') {
                        <span class="text-slate-500">Bạn: </span>
                      }
                      {{ sess.lastMessage || 'Bắt đầu trò chuyện' }}
                    </p>

                    <div class="flex items-center gap-2 mt-1.5 text-[10px] text-slate-500">
                      @if (sess.customerPhone) {
                        <span><i class="fa-solid fa-phone text-amber-500 mr-1"></i>{{ sess.customerPhone }}</span>
                      }
                      @if (sess.customerEmail) {
                        <span class="truncate"><i class="fa-solid fa-envelope mr-1"></i>{{ sess.customerEmail }}</span>
                      }
                    </div>
                  </div>

                  <!-- Unread Badge & Delete -->
                  <div class="flex flex-col items-end justify-between self-stretch shrink-0">
                    @if (sess.unreadAdminCount > 0) {
                      <span class="w-5 h-5 rounded-full bg-rose-500 text-white font-bold text-[10px] flex items-center justify-center shadow">
                        {{ sess.unreadAdminCount }}
                      </span>
                    }
                    <button
                      type="button"
                      (click)="deleteSession(sess, $event)"
                      class="text-slate-500 hover:text-rose-400 text-xs p-1 mt-auto"
                      title="Xóa phiên chat"
                    >
                      <i class="fa-solid fa-trash-can"></i>
                    </button>
                  </div>
                </div>
              }
            }
          </div>

        </div>

        <!-- RIGHT COLUMN: CHAT WINDOW (8 cols) -->
        <div class="lg:col-span-8 flex flex-col bg-slate-900">
          
          @if (selectedSession(); as sess) {
            <!-- Active Chat Header -->
            <div class="p-4 border-b border-slate-800 bg-slate-950 flex items-center justify-between">
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-xs text-amber-400">
                  {{ (sess.customerName || 'U').charAt(0).toUpperCase() }}
                </div>
                <div>
                  <h3 class="text-sm font-bold text-white flex items-center gap-2">
                    <span>{{ sess.customerName || 'Khách Vãng Lai' }}</span>
                    @if (sess.customerPhone) {
                      <span class="text-xs text-amber-400 font-mono">({{ sess.customerPhone }})</span>
                    }
                  </h3>
                  <p class="text-[11px] text-slate-400 mt-0.5 flex items-center gap-3">
                    @if (sess.customerEmail) {
                      <span><i class="fa-solid fa-envelope mr-1 text-slate-500"></i>{{ sess.customerEmail }}</span>
                    }
                    <span class="font-mono text-slate-500">Mã phiên: {{ sess.sessionId }}</span>
                  </p>
                </div>
              </div>

              <!-- Actions -->
              <div class="flex items-center gap-2">
                <button
                  type="button"
                  (click)="loadCurrentMessages()"
                  class="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-750 text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition"
                >
                  <i class="fa-solid fa-arrows-rotate" [class.fa-spin]="isLoadingMessages()"></i>
                  <span class="hidden sm:inline">Tải lại</span>
                </button>
              </div>
            </div>

            <!-- Messages Stream Area -->
            <div #messageContainer class="flex-1 overflow-y-auto p-6 space-y-4 max-h-[420px] bg-slate-950/40">
              @for (msg of currentMessages; track msg.id) {
                <div
                  class="flex flex-col"
                  [ngClass]="msg.sender === 'admin' ? 'items-end' : 'items-start'"
                >
                  <div class="flex items-center gap-2 mb-1 px-1">
                    <span class="text-[11px] font-bold" [ngClass]="msg.sender === 'admin' ? 'text-amber-400' : 'text-slate-300'">
                      {{ msg.sender === 'admin' ? 'Nhân Viên Harmonia (Bạn)' : msg.senderName }}
                    </span>
                    <span class="text-[10px] text-slate-500">{{ formatFullTime(msg.timestamp) }}</span>
                  </div>

                  <div
                    class="max-w-[75%] px-4 py-3 rounded-2xl text-xs leading-relaxed shadow break-words"
                    [ngClass]="msg.sender === 'admin'
                      ? 'bg-amber-500 text-slate-950 font-medium rounded-tr-none'
                      : 'bg-slate-800 text-slate-100 border border-slate-700 rounded-tl-none'"
                  >
                    {{ msg.message }}
                  </div>
                </div>
              }

              @if (currentMessages.length === 0) {
                <div class="py-12 text-center text-slate-500 text-xs">
                  <span>Chưa có tin nhắn nào trong phiên này.</span>
                </div>
              }
            </div>

            <!-- Quick Template Answers for Admin -->
            <div class="px-4 py-2 border-t border-slate-800/80 bg-slate-950 flex items-center gap-2 overflow-x-auto scrollbar-none text-[11px]">
              <span class="text-slate-500 font-bold shrink-0 text-[10px] uppercase">Mẫu trả lời:</span>
              <button
                type="button"
                (click)="applyTemplate('Dạ Harmonia xin chào bạn, mẫu đàn này hiện đang có sẵn tại showroom chính hãng ạ!')"
                class="px-2.5 py-1 rounded-lg bg-slate-850 hover:bg-slate-800 text-slate-300 whitespace-nowrap border border-slate-750 transition"
              >
                🎸 Còn sẵn hàng tại showroom
              </button>
              <button
                type="button"
                (click)="applyTemplate('Dạ sản phẩm được bảo hành chính hãng 12 tháng, đổi mới 1:1 trong 30 ngày và miễn phí ship toàn quốc ạ!')"
                class="px-2.5 py-1 rounded-lg bg-slate-850 hover:bg-slate-800 text-slate-300 whitespace-nowrap border border-slate-750 transition"
              >
                🛡️ Chính sách bảo hành & Ship
              </button>
              <button
                type="button"
                (click)="applyTemplate('Dạ bên em có hỗ trợ trả góp 0% lãi suất qua thẻ tín dụng 25 ngân hàng ạ!')"
                class="px-2.5 py-1 rounded-lg bg-slate-850 hover:bg-slate-800 text-slate-300 whitespace-nowrap border border-slate-750 transition"
              >
                💳 Hỗ trợ trả góp 0%
              </button>
            </div>

            <!-- Send Message Input Bar -->
            <div class="p-4 bg-slate-950 border-t border-slate-800">
              <form (ngSubmit)="sendReply()" class="flex items-center gap-2">
                <input
                  type="text"
                  [(ngModel)]="replyText"
                  name="reply"
                  [disabled]="isSendingReply()"
                  placeholder="Nhập nội dung phản hồi cho khách hàng..."
                  class="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 transition disabled:opacity-50"
                  autocomplete="off"
                />
                <button
                  type="submit"
                  [disabled]="!replyText.trim() || isSendingReply()"
                  class="px-5 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-slate-950 font-bold text-xs flex items-center gap-2 transition shadow-lg shadow-amber-500/20 cursor-pointer shrink-0"
                >
                  @if (isSendingReply()) {
                    <i class="fa-solid fa-spinner fa-spin"></i>
                  } @else {
                    <i class="fa-solid fa-paper-plane"></i>
                    <span>Gửi Phản Hồi</span>
                  }
                </button>
              </form>
            </div>

          } @else {
            <!-- Empty State -->
            <div class="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4">
              <div class="w-20 h-20 rounded-3xl bg-slate-800 text-amber-500 flex items-center justify-center text-3xl shadow-xl">
                <i class="fa-solid fa-comments"></i>
              </div>
              <div>
                <h3 class="text-base font-bold text-white">Chưa Chọn Cuộc Trò Chuyện</h3>
                <p class="text-xs text-slate-400 mt-1 max-w-sm">
                  Chọn một khách hàng từ danh sách bên trái để xem nội dung câu hỏi và hỗ trợ tư vấn trực tuyến.
                </p>
              </div>
            </div>
          }

        </div>

      </div>

        </div>
      </div>
    </div>
  `
})
export class AdminChatComponent implements OnInit, OnDestroy, AfterViewChecked {
  chatService = inject(ChatService);
  auth = inject(AuthService);

  @ViewChild('messageContainer') private messageContainer?: ElementRef;

  sessions: ChatSession[] = [];
  selectedSession = signal<ChatSession | null>(null);
  currentMessages: ChatMessage[] = [];
  searchQuery = '';
  filterType: 'all' | 'unread' = 'all';

  replyText = '';
  isLoading = signal(false);
  isLoadingMessages = signal(false);
  isSendingReply = signal(false);

  private pollInterval: any = null;
  private shouldScroll = false;

  unreadTotal(): number {
    return this.chatService.unreadAdminCount();
  }

  countOpenSessions(): number {
    return this.sessions.filter(s => s.status !== 'resolved').length;
  }

  ngOnInit(): void {
    this.loadSessions();

    // Polling session list and current messages every 5 seconds
    this.pollInterval = setInterval(() => {
      this.chatService.getAllSessions().subscribe({
        next: (res) => {
          this.sessions = res.sessions || [];
        }
      });

      if (this.selectedSession()) {
        const sid = this.selectedSession()!.sessionId;
        this.chatService.getMessages(sid, 'admin').subscribe({
          next: (res) => {
            const prevLen = this.currentMessages.length;
            this.currentMessages = res.messages || [];
            if (this.currentMessages.length > prevLen) {
              this.shouldScroll = true;
            }
          }
        });
      }
    }, 5000);
  }

  ngOnDestroy(): void {
    if (this.pollInterval) {
      clearInterval(this.pollInterval);
    }
  }

  ngAfterViewChecked(): void {
    if (this.shouldScroll) {
      this.scrollToBottom();
      this.shouldScroll = false;
    }
  }

  loadSessions(): void {
    this.isLoading.set(true);
    this.chatService.getAllSessions().subscribe({
      next: (res) => {
        this.sessions = res.sessions || [];
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false)
    });
  }

  filteredSessions(): ChatSession[] {
    return this.sessions.filter(s => {
      // 1. Filter Type
      if (this.filterType === 'unread' && (!s.unreadAdminCount || s.unreadAdminCount === 0)) {
        return false;
      }

      // 2. Search Query
      if (this.searchQuery.trim()) {
        const q = this.searchQuery.trim().toLowerCase();
        const name = (s.customerName || '').toLowerCase();
        const phone = (s.customerPhone || '').toLowerCase();
        const email = (s.customerEmail || '').toLowerCase();
        const msg = (s.lastMessage || '').toLowerCase();
        if (!name.includes(q) && !phone.includes(q) && !email.includes(q) && !msg.includes(q)) {
          return false;
        }
      }

      return true;
    });
  }

  selectSession(sess: ChatSession): void {
    this.selectedSession.set(sess);
    this.loadCurrentMessages();
  }

  loadCurrentMessages(): void {
    const sess = this.selectedSession();
    if (!sess) return;

    this.isLoadingMessages.set(true);
    this.chatService.getMessages(sess.sessionId, 'admin').subscribe({
      next: (res) => {
        this.currentMessages = res.messages || [];
        sess.unreadAdminCount = 0;
        this.isLoadingMessages.set(false);
        this.shouldScroll = true;
      },
      error: () => this.isLoadingMessages.set(false)
    });
  }

  sendReply(): void {
    const sess = this.selectedSession();
    if (!sess || !this.replyText.trim() || this.isSendingReply()) return;

    const text = this.replyText.trim();
    this.replyText = '';
    this.isSendingReply.set(true);

    const currentUser = this.auth.currentUser();
    const adminName = currentUser?.fullName || 'Chuyên Viên Tư Vấn Harmonia';

    this.chatService.sendMessage({
      sessionId: sess.sessionId,
      sender: 'admin',
      senderName: adminName,
      message: text
    }).subscribe({
      next: (res) => {
        this.isSendingReply.set(false);
        this.currentMessages.push(res.message);
        sess.lastMessage = text;
        sess.lastSender = 'admin';
        this.shouldScroll = true;
      },
      error: () => {
        this.isSendingReply.set(false);
      }
    });
  }

  applyTemplate(text: string): void {
    this.replyText = text;
  }

  deleteSession(sess: ChatSession, event: MouseEvent): void {
    event.stopPropagation();
    if (confirm(`Bạn có chắc muốn xóa cuộc trò chuyện với khách hàng "${sess.customerName || sess.sessionId}"?`)) {
      this.chatService.deleteSession(sess.sessionId).subscribe({
        next: () => {
          this.sessions = this.sessions.filter(s => s.sessionId !== sess.sessionId);
          if (this.selectedSession()?.sessionId === sess.sessionId) {
            this.selectedSession.set(null);
            this.currentMessages = [];
          }
        }
      });
    }
  }

  formatTime(isoStr?: string): string {
    if (!isoStr) return '';
    try {
      const d = new Date(isoStr);
      const now = new Date();
      const isToday = d.toDateString() === now.toDateString();
      if (isToday) {
        return d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
      }
      return d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' });
    } catch {
      return '';
    }
  }

  formatFullTime(isoStr?: string): string {
    if (!isoStr) return '';
    try {
      const d = new Date(isoStr);
      return d.toLocaleDateString('vi-VN') + ' ' + d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
    } catch {
      return '';
    }
  }

  private scrollToBottom(): void {
    try {
      if (this.messageContainer) {
        this.messageContainer.nativeElement.scrollTop = this.messageContainer.nativeElement.scrollHeight;
      }
    } catch {}
  }
}
