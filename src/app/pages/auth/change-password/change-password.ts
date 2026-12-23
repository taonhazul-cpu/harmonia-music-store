import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-change-password',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <div class="min-h-[80vh] flex items-center justify-center py-16 px-4 sm:px-6 lg:px-8">
      <div class="max-w-md w-full bg-slate-900 border border-slate-800 rounded-3xl p-8 sm:p-10 shadow-2xl space-y-6">

        <div class="text-center space-y-2">
          <div class="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-400 flex items-center justify-center text-2xl mx-auto border border-amber-500/20">
            <i class="fa-solid fa-shield-halved"></i>
          </div>
          <h1 class="text-2xl font-black text-white font-display">Đổi Mật Khẩu</h1>
          <p class="text-xs text-slate-400">Cập nhật mật khẩu định kỳ để nâng cao bảo mật tài khoản</p>
        </div>

        @if (successMessage()) {
          <div class="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs text-center">
            {{ successMessage() }}
          </div>
        }

        @if (errorMessage()) {
          <div class="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs">
            {{ errorMessage() }}
          </div>
        }

        <form (ngSubmit)="onSubmit()" class="space-y-4">
          <div>
            <label class="text-xs text-slate-300 font-semibold block mb-1.5">Mật khẩu hiện tại *</label>
            <input
              type="password"
              [(ngModel)]="oldPass"
              name="oldPass"
              required
              class="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
            />
          </div>

          <div>
            <label class="text-xs text-slate-300 font-semibold block mb-1.5">Mật khẩu mới *</label>
            <input
              type="password"
              [(ngModel)]="newPass"
              name="newPass"
              required
              placeholder="Tối thiểu 6 ký tự"
              class="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
            />
          </div>

          <div>
            <label class="text-xs text-slate-300 font-semibold block mb-1.5">Xác nhận mật khẩu mới *</label>
            <input
              type="password"
              [(ngModel)]="confirmPass"
              name="confirmPass"
              required
              class="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
            />
          </div>

          <button
            type="submit"
            class="w-full py-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm shadow-lg shadow-amber-500/20 transition-all flex items-center justify-center gap-2"
          >
            <i class="fa-solid fa-key"></i> Cập Nhật Mật Khẩu
          </button>
        </form>

        <div class="pt-4 border-t border-slate-800 text-center text-xs text-slate-400">
          <a routerLink="/" class="text-amber-400 hover:underline">
            <i class="fa-solid fa-arrow-left"></i> Quay lại trang chủ
          </a>
        </div>

      </div>
    </div>
  `
})
export class ChangePasswordComponent {
  oldPass = '';
  newPass = '';
  confirmPass = '';
  successMessage = signal('');
  errorMessage = signal('');

  onSubmit(): void {
    if (!this.oldPass || !this.newPass || !this.confirmPass) {
      this.errorMessage.set('Vui lòng điền đầy đủ các thông tin');
      return;
    }
    if (this.newPass !== this.confirmPass) {
      this.errorMessage.set('Mật khẩu mới và xác nhận mật khẩu không trùng khớp');
      return;
    }
    if (this.newPass.length < 6) {
      this.errorMessage.set('Mật khẩu mới phải có tối thiểu 6 ký tự');
      return;
    }

    this.errorMessage.set('');
    this.successMessage.set('Đổi mật khẩu thành công! Mật khẩu mới của bạn đã có hiệu lực.');
    this.oldPass = '';
    this.newPass = '';
    this.confirmPass = '';
  }
}
