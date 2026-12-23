import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { UserService } from '../../services/user.service';
import { User } from '../../models/music.model';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="bg-slate-950 border-b border-slate-800 py-8">
      <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex items-center gap-2 text-xs text-amber-500 font-bold uppercase tracking-wider mb-1">
          <a routerLink="/" class="hover:underline">Trang Chủ</a> / Tài Khoản
        </div>
        <h1 class="text-3xl font-black text-white font-display">Thông Tin Cá Nhân</h1>
        <p class="text-xs text-slate-400 mt-1">Quản lý hồ sơ, cập nhật hình đại diện avatar và địa chỉ nhận hàng</p>
      </div>
    </div>

    <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">

      <!-- Navigation Tabs (Tài Khoản vs Lịch Sử Đơn vs Đổi Mật Khẩu) -->
      <div class="flex border-b border-slate-800 gap-4 text-sm font-semibold overflow-x-auto">
        <a routerLink="/tai-khoan" class="py-3 px-4 text-amber-400 border-b-2 border-amber-500 whitespace-nowrap flex items-center gap-2">
          <i class="fa-solid fa-user-pen text-xs"></i> Thông Tin Cá Nhân
        </a>
        <a routerLink="/lich-su-don-hang" class="py-3 px-4 text-slate-400 hover:text-white transition-colors whitespace-nowrap flex items-center gap-2">
          <i class="fa-solid fa-clock-rotate-left text-xs"></i> Lịch Sử Đơn Hàng
        </a>
        <a routerLink="/doi-mat-khau" class="py-3 px-4 text-slate-400 hover:text-white transition-colors whitespace-nowrap flex items-center gap-2">
          <i class="fa-solid fa-key text-xs"></i> Đổi Mật Khẩu
        </a>
      </div>

      @if (successMessage()) {
        <div class="mb-6 p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-sm flex items-center justify-between animate-in fade-in duration-200">
          <div class="flex items-center gap-3">
            <i class="fa-solid fa-circle-check text-emerald-400 text-lg"></i>
            <span>{{ successMessage() }}</span>
          </div>
          <button (click)="successMessage.set('')" class="text-emerald-400 hover:text-emerald-200">
            <i class="fa-solid fa-xmark"></i>
          </button>
        </div>
      }

      @if (errorMessage()) {
        <div class="mb-6 p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm flex items-center justify-between animate-in fade-in duration-200">
          <div class="flex items-center gap-3">
            <i class="fa-solid fa-circle-exclamation text-rose-400 text-lg"></i>
            <span>{{ errorMessage() }}</span>
          </div>
          <button (click)="errorMessage.set('')" class="text-rose-400 hover:text-rose-200">
            <i class="fa-solid fa-xmark"></i>
          </button>
        </div>
      }

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

        <!-- Left Column: Avatar & Summary Card -->
        <div class="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col items-center text-center space-y-6">
          <div class="relative group">
            <div class="w-32 h-32 rounded-full overflow-hidden bg-slate-800 border-4 border-amber-500/50 shadow-2xl flex items-center justify-center">
              @if (avatarPreview()) {
                <img [src]="auth.getAvatarUrl(avatarPreview())" alt="Avatar" class="w-full h-full object-cover" (error)="onAvatarError($event)" />
              } @else {
                <span class="text-4xl font-extrabold text-amber-400 font-display">
                  {{ (form.fullName || auth.currentUser()?.fullName || 'U').charAt(0).toUpperCase() }}
                </span>
              }
            </div>

            <!-- Upload Avatar Overlay Button -->
            <label
              for="avatarUpload"
              class="absolute bottom-0 right-0 w-10 h-10 rounded-full bg-amber-500 hover:bg-amber-400 text-slate-950 flex items-center justify-center shadow-lg cursor-pointer transition-transform hover:scale-110"
              title="Đổi ảnh đại diện"
            >
              <i class="fa-solid fa-camera text-sm"></i>
              <input
                id="avatarUpload"
                type="file"
                accept="image/*"
                (change)="onFileSelected($event)"
                class="hidden"
              />
            </label>
          </div>

          <div>
            <h2 class="text-lg font-bold text-white">{{ form.fullName || 'Chưa đặt tên' }}</h2>
            <p class="text-xs text-slate-400 mt-0.5">{{ auth.currentUser()?.email }}</p>
            <div class="mt-3 flex items-center justify-center gap-2">
              <span class="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-500/10 text-amber-400 border border-amber-500/20">
                {{ auth.currentUser()?.role === 'admin' ? 'Quản Trị Viên' : 'Khách Hàng' }}
              </span>
              <span class="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                Hoạt động
              </span>
            </div>
          </div>

          <div class="w-full border-t border-slate-800 pt-4 text-left space-y-2.5 text-xs text-slate-400">
            <div class="flex items-center justify-between">
              <span>Định dạng hỗ trợ:</span>
              <strong class="text-slate-300">JPG, PNG, WebP</strong>
            </div>
            <div class="flex items-center justify-between">
              <span>Dung lượng tối đa:</span>
              <strong class="text-slate-300">5 MB</strong>
            </div>
          </div>

          <div class="w-full pt-2 space-y-2">
            <a
              routerLink="/lich-su-don-hang"
              class="w-full py-2.5 px-4 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-400 text-xs font-bold flex items-center justify-center gap-2 transition-all"
            >
              <i class="fa-solid fa-clock-rotate-left"></i> Lịch Sử Mua Hàng
            </a>
            <a
              routerLink="/doi-mat-khau"
              class="w-full py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-750 border border-slate-700 text-slate-200 text-xs font-semibold flex items-center justify-center gap-2 transition-all"
            >
              <i class="fa-solid fa-key text-amber-500"></i> Đổi Mật Khẩu
            </a>
          </div>
        </div>

        <!-- Right Column: Edit Profile Form -->
        <div class="lg:col-span-8 bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl">
          <div class="border-b border-slate-800 pb-4 mb-6">
            <h2 class="text-base font-bold text-white flex items-center gap-2">
              <i class="fa-solid fa-user-pen text-amber-500"></i> Chỉnh Sửa Thông Tin
            </h2>
            <p class="text-xs text-slate-400 mt-1">Thông tin này sẽ được dùng khi bạn đặt hàng nhạc cụ trên Harmonia</p>
          </div>

          <form (ngSubmit)="onSubmit()" class="space-y-6">

            <!-- Full Name -->
            <div>
              <label class="block text-xs font-semibold text-slate-300 mb-2">Họ và tên *</label>
              <input
                type="text"
                [(ngModel)]="form.fullName"
                name="fullName"
                required
                placeholder="Nhập họ và tên đầy đủ"
                class="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-all"
              />
            </div>

            <!-- Email & Phone -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-semibold text-slate-300 mb-2">Email đăng nhập</label>
                <div class="relative">
                  <input
                    type="email"
                    [value]="auth.currentUser()?.email"
                    disabled
                    class="w-full bg-slate-950 border border-slate-800 text-slate-400 rounded-xl px-4 py-2.5 text-sm cursor-not-allowed"
                  />
                  <i class="fa-solid fa-lock absolute right-3.5 top-3 text-slate-500 text-xs"></i>
                </div>
                <span class="text-[11px] text-slate-500 mt-1 block">Email dùng để đăng nhập và nhận hóa đơn điện tử</span>
              </div>

              <div>
                <label class="block text-xs font-semibold text-slate-300 mb-2">Số điện thoại *</label>
                <input
                  type="tel"
                  [(ngModel)]="form.phone"
                  name="phone"
                  required
                  placeholder="Ví dụ: 0901234567"
                  class="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-all"
                />
              </div>
            </div>

            <!-- Gender -->
            <div>
              <label class="block text-xs font-semibold text-slate-300 mb-2">Giới tính</label>
              <div class="flex items-center gap-6">
                <label class="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                  <input
                    type="radio"
                    name="gender"
                    value="nam"
                    [(ngModel)]="form.gender"
                    class="text-amber-500 focus:ring-amber-500"
                  />
                  <span>Nam</span>
                </label>
                <label class="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                  <input
                    type="radio"
                    name="gender"
                    value="nu"
                    [(ngModel)]="form.gender"
                    class="text-amber-500 focus:ring-amber-500"
                  />
                  <span>Nữ</span>
                </label>
                <label class="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                  <input
                    type="radio"
                    name="gender"
                    value="khac"
                    [(ngModel)]="form.gender"
                    class="text-amber-500 focus:ring-amber-500"
                  />
                  <span>Khác</span>
                </label>
              </div>
            </div>

            <!-- Shipping Address -->
            <div>
              <label class="block text-xs font-semibold text-slate-300 mb-2">Địa chỉ giao hàng mặc định</label>
              <textarea
                [(ngModel)]="form.address"
                name="address"
                rows="3"
                placeholder="Số nhà, tên đường, phường/xã, quận/huyện, tỉnh/thành phố..."
                class="w-full bg-slate-800 border border-slate-700 rounded-xl p-4 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-all resize-none"
              ></textarea>
            </div>

            <!-- Submit Button -->
            <div class="pt-4 flex items-center justify-end gap-3 border-t border-slate-800">
              <a
                routerLink="/"
                class="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-300 text-xs font-semibold transition-all"
              >
                Hủy Bỏ
              </a>
              <button
                type="submit"
                [disabled]="isSaving()"
                class="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs flex items-center gap-2 transition-all shadow-md disabled:opacity-50 cursor-pointer"
              >
                @if (isSaving()) {
                  <i class="fa-solid fa-spinner fa-spin"></i> Đang Lưu...
                } @else {
                  <i class="fa-solid fa-floppy-disk"></i> Lưu Thay Đổi
                }
              </button>
            </div>

          </form>
        </div>

      </div>

    </div>
  `
})
export class ProfileComponent implements OnInit {
  auth = inject(AuthService);
  userService = inject(UserService);
  router = inject(Router);

  form = {
    fullName: '',
    phone: '',
    address: '',
    gender: 'nam'
  };

  avatarPreview = signal<string>('');
  selectedBase64 = signal<string>('');
  isSaving = signal(false);
  successMessage = signal('');
  errorMessage = signal('');

  ngOnInit(): void {
    const user = this.auth.currentUser();
    if (!user) {
      this.router.navigate(['/dang-nhap']);
      return;
    }

    this.form.fullName = user.fullName || '';
    this.form.phone = user.phone || '';
    this.form.address = user.address || '';
    this.form.gender = (user as any).gender || 'nam';
    this.avatarPreview.set((user as any).avatar || '');

    // Fetch fresh user data from server
    if (user.id) {
      this.userService.getUserById(user.id).subscribe({
        next: (res) => {
          if (res.success && res.user) {
            this.form.fullName = res.user.fullName || this.form.fullName;
            this.form.phone = res.user.phone || this.form.phone;
            this.form.address = res.user.address || this.form.address;
            this.form.gender = res.user.gender || this.form.gender;
            if (res.user.avatar) {
              this.avatarPreview.set(res.user.avatar);
            }
          }
        }
      });
    }
  }

  onAvatarError(event: any): void {
    event.target.style.display = 'none';
  }

  onFileSelected(event: any): void {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      this.errorMessage.set('Vui lòng chọn một tệp hình ảnh hợp lệ (JPG, PNG, WebP)');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      this.errorMessage.set('Dung lượng hình ảnh không được vượt quá 5MB');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e: any) => {
      const base64 = e.target.result;
      this.avatarPreview.set(base64);
      this.selectedBase64.set(base64);
      this.errorMessage.set('');
    };
    reader.readAsDataURL(file);
  }

  onSubmit(): void {
    const user = this.auth.currentUser();
    if (!user) return;

    if (!this.form.fullName.trim()) {
      this.errorMessage.set('Vui lòng nhập họ và tên');
      return;
    }

    this.isSaving.set(true);
    this.successMessage.set('');
    this.errorMessage.set('');

    const updatePayload: Partial<User> = {
      fullName: this.form.fullName.trim(),
      phone: this.form.phone.trim(),
      address: this.form.address.trim(),
      gender: this.form.gender
    };

    // If new avatar was chosen
    if (this.selectedBase64()) {
      this.userService.uploadAvatar(this.selectedBase64()).subscribe({
        next: (uploadRes) => {
          updatePayload.avatar = uploadRes.url || this.selectedBase64();
          this.performUpdate(user.id, updatePayload);
        },
        error: () => {
          // Fallback to storing base64 directly
          updatePayload.avatar = this.selectedBase64();
          this.performUpdate(user.id, updatePayload);
        }
      });
    } else {
      if (this.avatarPreview()) {
        updatePayload.avatar = this.avatarPreview();
      }
      this.performUpdate(user.id, updatePayload);
    }
  }

  private performUpdate(userId: string | number, payload: Partial<User>): void {
    this.userService.updateUser(userId, payload).subscribe({
      next: (res) => {
        this.isSaving.set(false);
        this.successMessage.set('Đã cập nhật thông tin cá nhân thành công!');
        if (res.user) {
          this.auth.setCurrentUser(res.user);
          this.avatarPreview.set(res.user.avatar || '');
        }
      },
      error: (err) => {
        this.isSaving.set(false);
        this.errorMessage.set(err.error?.error || 'Có lỗi xảy ra khi lưu thông tin. Vui lòng thử lại!');
      }
    });
  }
}
