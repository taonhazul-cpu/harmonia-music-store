import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <!-- Header -->
    <div class="bg-slate-950 border-b border-slate-800 py-12">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-3">
        <span class="text-xs font-bold text-amber-500 uppercase tracking-widest">Hỗ Trợ & Liên Hệ</span>
        <h1 class="text-3xl sm:text-4xl lg:text-5xl font-black text-white font-display">Kết Nối Với Harmonia</h1>
        <p class="text-sm sm:text-base text-slate-400 max-w-xl mx-auto">
          Đội ngũ tư vấn kỹ thuật và chăm sóc khách hàng luôn sẵn sàng lắng nghe mọi thắc mắc của bạn
        </p>
      </div>
    </div>

    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-12">

        <!-- Contact Info & Showrooms -->
        <div class="lg:col-span-5 space-y-6">
          <div class="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-xl">
            <h2 class="text-lg font-bold text-white flex items-center gap-2">
              <i class="fa-solid fa-location-dot text-amber-500"></i> Hệ Thống Showroom
            </h2>

            <div class="space-y-4 text-xs text-slate-300">
              <div class="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-1.5">
                <div class="font-bold text-white text-sm">Showroom 1 - Quận 1 (Trung Tâm)</div>
                <p class="text-slate-400">182 Nguyễn Du, Phường Bến Thành, Quận 1, TP. Hồ Chí Minh</p>
                <p class="text-amber-400 font-semibold"><i class="fa-solid fa-phone"></i> Hotline: 028 3822 6868</p>
                <p class="text-[11px] text-slate-500">Giờ mở cửa: 08:30 - 21:30 (Cả Thứ 7 & CN)</p>
              </div>

              <div class="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-1.5">
                <div class="font-bold text-white text-sm">Showroom 2 - Quận 3 (Âm Nhạc Cổ Điển)</div>
                <p class="text-slate-400">369 Điện Biên Phủ, Phường 4, Quận 3, TP. Hồ Chí Minh</p>
                <p class="text-amber-400 font-semibold"><i class="fa-solid fa-phone"></i> Hotline: 028 3925 8899</p>
                <p class="text-[11px] text-slate-500">Giờ mở cửa: 08:30 - 21:00 (Cả Thứ 7 & CN)</p>
              </div>
            </div>

            <div class="pt-2 border-t border-slate-800 space-y-2 text-xs text-slate-400">
              <p><strong class="text-white">Email CSKH:</strong> cskh&#64;harmonia.vn</p>
              <p><strong class="text-white">Hợp tác đại lý:</strong> b2b&#64;harmonia.vn</p>
              <p><strong class="text-white">Kỹ thuật & bảo hành:</strong> kythuat&#64;harmonia.vn</p>
            </div>
          </div>
        </div>

        <!-- Contact Form -->
        <div class="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-10 shadow-xl space-y-6">
          <h2 class="text-xl font-bold text-white">Gửi Lời Nhắn Cho Harmonia</h2>
          <p class="text-xs text-slate-400">Chúng tôi sẽ phản hồi lại bạn qua email hoặc số điện thoại trong vòng 2 giờ làm việc.</p>

          @if (submitted()) {
            <div class="p-6 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 space-y-2 text-center">
              <i class="fa-solid fa-circle-check text-2xl"></i>
              <h3 class="font-bold text-sm">Gửi tin nhắn thành công!</h3>
              <p class="text-xs">Cảm ơn bạn. Chuyên viên tư vấn nhạc cụ sẽ liên hệ với bạn trong thời gian sớm nhất.</p>
              <button (click)="submitted.set(false)" class="mt-2 text-xs text-amber-400 underline">Gửi tin nhắn khác</button>
            </div>
          } @else {
            <form (ngSubmit)="sendContact()" class="space-y-4">
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label class="text-xs text-slate-300 font-semibold block mb-1.5">Họ và tên *</label>
                  <input
                    type="text"
                    [(ngModel)]="name"
                    name="cName"
                    required
                    placeholder="Nguyễn Văn A"
                    class="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label class="text-xs text-slate-300 font-semibold block mb-1.5">Số điện thoại *</label>
                  <input
                    type="tel"
                    [(ngModel)]="phone"
                    name="cPhone"
                    required
                    placeholder="0901 234 567"
                    class="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div>
                <label class="text-xs text-slate-300 font-semibold block mb-1.5">Email</label>
                <input
                  type="email"
                  [(ngModel)]="email"
                  name="cEmail"
                  placeholder="name@example.com"
                  class="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label class="text-xs text-slate-300 font-semibold block mb-1.5">Nội dung thắc mắc / Nhạc cụ cần tư vấn *</label>
                <textarea
                  [(ngModel)]="message"
                  name="cMessage"
                  rows="4"
                  required
                  placeholder="Ví dụ: Tôi muốn tư vấn đàn Guitar Acoustic tầm giá 15-20 triệu cho người mới bắt đầu..."
                  class="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                ></textarea>
              </div>

              <button
                type="submit"
                class="w-full py-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm shadow-md shadow-amber-500/20 transition-all flex items-center justify-center gap-2"
              >
                <i class="fa-solid fa-paper-plane"></i> Gửi Tin Nhắn Ngay
              </button>
            </form>
          }
        </div>

      </div>
    </div>
  `
})
export class ContactComponent {
  name = '';
  phone = '';
  email = '';
  message = '';
  submitted = signal(false);

  sendContact(): void {
    if (this.name && this.phone && this.message) {
      this.submitted.set(true);
      this.name = '';
      this.phone = '';
      this.email = '';
      this.message = '';
    }
  }
}
