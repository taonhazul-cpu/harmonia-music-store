import { Component, OnInit, OnDestroy, inject, signal, ViewChild, ElementRef, AfterViewChecked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ChatService, ChatMessage } from '../../services/chat.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-chat-widget',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <!-- Floating Container at Bottom Right -->
    <div class="fixed bottom-6 right-6 z-50 flex flex-col items-end pointer-events-auto">

      <!-- EXPANDED CHAT BOX WINDOW -->
      @if (isOpen()) {
        <div class="w-[340px] sm:w-[380px] h-[520px] bg-slate-900 border border-slate-700/80 rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-200 mb-4 backdrop-blur-md">
          
          <!-- Chat Header -->
          <div class="bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 px-4 py-3.5 border-b border-slate-800 flex items-center justify-between shadow-md">
            <div class="flex items-center gap-3">
              <div class="relative">
                <div class="w-10 h-10 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 p-0.5 shadow-md">
                  <div class="w-full h-full rounded-full bg-slate-900 flex items-center justify-center text-amber-400 font-bold">
                    <i class="fa-solid fa-headset text-base"></i>
                  </div>
                </div>
                <!-- Online Pulse Dot -->
                <span class="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 rounded-full border-2 border-slate-900 animate-pulse"></span>
              </div>
              <div>
                <h3 class="text-xs font-bold text-white flex items-center gap-1.5">
                  <span>Chuyên Viên Harmonia</span>
                  <span class="text-[9px] uppercase px-1.5 py-0.2 bg-amber-500/20 text-amber-300 rounded font-black tracking-wide border border-amber-500/30">24/7</span>
                </h3>
                <p class="text-[11px] text-emerald-400 flex items-center gap-1 mt-0.5">
                  <span class="w-1.5 h-1.5 rounded-full bg-emerald-400"></span> Đang trực tuyến • Sẵn sàng hỗ trợ
                </p>
              </div>
            </div>

            <!-- Header Controls -->
            <div class="flex items-center gap-1 text-slate-400">
              <button
                type="button"
                (click)="toggleChat()"
                class="w-7 h-7 rounded-lg hover:bg-slate-800 hover:text-white flex items-center justify-center transition cursor-pointer"
                title="Thu nhỏ"
              >
                <i class="fa-solid fa-minus text-xs"></i>
              </button>
              <button
                type="button"
                (click)="isOpen.set(false)"
                class="w-7 h-7 rounded-lg hover:bg-slate-800 hover:text-rose-400 flex items-center justify-center transition cursor-pointer"
                title="Đóng chat"
              >
                <i class="fa-solid fa-xmark text-xs"></i>
              </button>
            </div>
          </div>

          <!-- Chat Body: Messages Area -->
          <div #messageContainer class="flex-1 overflow-y-auto p-4 space-y-3.5 text-xs bg-slate-950/60 scroll-smooth">
            
            <!-- Welcome System Message -->
            <div class="p-3 rounded-2xl bg-slate-900/90 border border-slate-800 text-slate-300 text-[11px] leading-relaxed text-center space-y-1">
              <p class="text-amber-400 font-bold">Chào mừng bạn đến với Harmonia Music Store!</p>
              <p class="text-slate-400">Nhân viên tư vấn luôn sẵn sàng giải đáp về thông số đàn, giá ưu đãi & chính sách giao hàng.</p>
            </div>

            <!-- Quick Suggestions (Prompts) -->
            @if (messages.length <= 1) {
              <div class="space-y-1.5 pt-1">
                <span class="text-[10px] text-slate-500 uppercase font-bold tracking-wider block">Gợi ý câu hỏi nhanh:</span>
                <div class="flex flex-col gap-1.5">
                  <button
                    type="button"
                    (click)="sendQuickPrompt('Tư vấn giúp mình mẫu đàn Guitar cho người mới bắt đầu')"
                    class="text-left px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-850 border border-slate-800 hover:border-amber-500/40 text-[11px] text-slate-300 hover:text-amber-300 transition cursor-pointer flex items-center gap-2"
                  >
                    <i class="fa-solid fa-guitar text-amber-500 text-xs"></i>
                    <span>Tư vấn Guitar cho người mới bắt đầu</span>
                  </button>
                  <button
                    type="button"
                    (click)="sendQuickPrompt('Đàn Piano điện Yamaha có hỗ trợ trả góp 0% không?')"
                    class="text-left px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-850 border border-slate-800 hover:border-amber-500/40 text-[11px] text-slate-300 hover:text-amber-300 transition cursor-pointer flex items-center gap-2"
                  >
                    <i class="fa-solid fa-music text-purple-400 text-xs"></i>
                    <span>Chính sách trả góp 0% Piano điện</span>
                  </button>
                  <button
                    type="button"
                    (click)="sendQuickPrompt('Mình muốn kiểm tra thời gian giao hàng và bảo hành')"
                    class="text-left px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-850 border border-slate-800 hover:border-amber-500/40 text-[11px] text-slate-300 hover:text-amber-300 transition cursor-pointer flex items-center gap-2"
                  >
                    <i class="fa-solid fa-truck-fast text-blue-400 text-xs"></i>
                    <span>Thời gian giao hàng & bảo hành 1:1</span>
                  </button>
                </div>
              </div>
            }

            <!-- Messages Stream -->
            @for (msg of messages; track msg.id) {
              <div
                class="flex flex-col"
                [ngClass]="msg.sender === 'user' ? 'items-end' : 'items-start'"
              >
                <div class="flex items-center gap-1.5 mb-1 px-1">
                  <span class="text-[10px] font-bold" [ngClass]="msg.sender === 'user' ? 'text-amber-400' : 'text-slate-400'">
                    {{ msg.sender === 'user' ? 'Bạn' : msg.senderName }}
                  </span>
                  <span class="text-[9px] text-slate-500">{{ formatTime(msg.timestamp) }}</span>
                </div>

                <div
                  class="max-w-[85%] px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed shadow-md break-words"
                  [ngClass]="msg.sender === 'user' 
                    ? 'bg-amber-500 text-slate-950 font-medium rounded-tr-none' 
                    : 'bg-slate-850 text-slate-100 border border-slate-750 rounded-tl-none'"
                >
                  {{ msg.message }}
                </div>
              </div>
            }

            @if (isSending()) {
              <div class="flex items-center gap-2 text-slate-400 text-[11px] italic">
                <i class="fa-solid fa-circle-notch fa-spin text-amber-500"></i>
                <span>Đang gửi tin nhắn...</span>
              </div>
            }

          </div>

          <!-- Chat Footer: Input & Send -->
          <div class="p-3 bg-slate-950 border-t border-slate-800">
            <form (ngSubmit)="sendMessage()" class="flex items-center gap-2">
              <input
                type="text"
                [(ngModel)]="newMessageText"
                name="msg"
                [disabled]="isSending()"
                placeholder="Nhập câu hỏi về nhạc cụ..."
                class="flex-1 bg-slate-900 border border-slate-750 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 transition disabled:opacity-50"
                autocomplete="off"
              />
              <button
                type="submit"
                [disabled]="!newMessageText.trim() || isSending()"
                class="w-10 h-10 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-slate-950 flex items-center justify-center transition shadow-md shadow-amber-500/20 cursor-pointer shrink-0"
              >
                <i class="fa-solid fa-paper-plane text-xs"></i>
              </button>
            </form>
            <div class="text-[10px] text-slate-500 text-center mt-2 flex items-center justify-center gap-1">
              <i class="fa-solid fa-shield-halved text-emerald-400"></i>
              <span>Harmonia Care • Phản hồi thần tốc 24/7</span>
            </div>
          </div>

        </div>
      }

      <!-- FLOATING TRIGGER BUTTON (FAB) -->
      <div class="flex items-center gap-2.5">
        
        <!-- Tooltip Bubble (When Closed) -->
        @if (!isOpen()) {
          <div
            (click)="toggleChat()"
            class="hidden sm:flex items-center gap-2 bg-slate-900/95 border border-slate-700/80 text-white px-3.5 py-2 rounded-2xl shadow-xl text-xs font-semibold cursor-pointer hover:border-amber-500/50 transition-all hover:scale-105 animate-bounce duration-1000"
          >
            <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>Tư vấn nhạc cụ 24/7</span>
          </div>
        }

        <!-- Main Circular Button -->
        <button
          type="button"
          (click)="toggleChat()"
          class="relative w-14 h-14 rounded-full bg-gradient-to-tr from-amber-600 via-amber-500 to-amber-400 hover:from-amber-500 hover:to-amber-300 text-slate-950 flex items-center justify-center shadow-xl shadow-amber-500/30 transition-transform hover:scale-110 active:scale-95 cursor-pointer border-2 border-white/20"
          [attr.aria-label]="isOpen() ? 'Đóng hộp thoại hỗ trợ' : 'Mở hộp thoại hỗ trợ'"
        >
          @if (isOpen()) {
            <i class="fa-solid fa-xmark text-xl"></i>
          } @else {
            <i class="fa-solid fa-headset text-xl"></i>
          }

          <!-- Unread Badge for User -->
          @if (!isOpen() && unreadCount() > 0) {
            <span class="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-rose-500 text-white text-[10px] font-black flex items-center justify-center border-2 border-slate-900 shadow animate-pulse">
              {{ unreadCount() }}
            </span>
          }
        </button>
      </div>

    </div>
  `
})
export class ChatWidgetComponent implements OnInit, OnDestroy, AfterViewChecked {
  chatService = inject(ChatService);
  auth = inject(AuthService);

  @ViewChild('messageContainer') private messageContainer?: ElementRef;

  isOpen = signal(false);
  isSending = signal(false);
  unreadCount = signal(0);
  messages: ChatMessage[] = [];
  newMessageText = '';

  private pollInterval: any = null;
  private shouldScroll = false;

  ngOnInit(): void {
    const sessionId = this.chatService.getOrCreateSessionId();
    this.loadMessages(sessionId, false);

    // Polling messages every 6 seconds
    this.pollInterval = setInterval(() => {
      if (this.isOpen()) {
        this.loadMessages(sessionId, true);
      }
    }, 6000);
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

  toggleChat(): void {
    this.isOpen.update(v => !v);
    if (this.isOpen()) {
      this.unreadCount.set(0);
      const sessionId = this.chatService.getOrCreateSessionId();
      this.loadMessages(sessionId, true);
      this.shouldScroll = true;
    }
  }

  loadMessages(sessionId: string, markRead: boolean): void {
    this.chatService.getMessages(sessionId, markRead ? 'user' : undefined).subscribe({
      next: (res) => {
        const prevLen = this.messages.length;
        this.messages = res.messages || [];
        if (res.session && !this.isOpen()) {
          this.unreadCount.set(res.session.unreadUserCount || 0);
        }
        if (this.messages.length > prevLen) {
          this.shouldScroll = true;
        }
      }
    });
  }

  sendMessage(): void {
    if (!this.newMessageText.trim() || this.isSending()) return;

    const text = this.newMessageText.trim();
    this.newMessageText = '';
    this.isSending.set(true);

    const sessionId = this.chatService.getOrCreateSessionId();
    const currentUser = this.auth.currentUser();

    const customerInfo = {
      name: currentUser?.fullName || 'Khách Ghé Thăm',
      email: currentUser?.email || '',
      phone: currentUser?.phone || '',
      userId: currentUser?.id || null,
      avatar: currentUser?.avatar || null
    };

    this.chatService.sendMessage({
      sessionId,
      sender: 'user',
      senderName: customerInfo.name,
      message: text,
      customerInfo
    }).subscribe({
      next: (res) => {
        this.isSending.set(false);
        this.messages.push(res.message);
        if (res.botGreeting) {
          this.messages.push(res.botGreeting);
        }
        this.shouldScroll = true;
      },
      error: () => {
        this.isSending.set(false);
      }
    });
  }

  sendQuickPrompt(promptText: string): void {
    this.newMessageText = promptText;
    this.sendMessage();
  }

  formatTime(isoStr?: string): string {
    if (!isoStr) return '';
    try {
      const d = new Date(isoStr);
      return d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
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
