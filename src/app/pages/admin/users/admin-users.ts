import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { UserService } from '../../../services/user.service';
import { AuthService } from '../../../services/auth.service';
import { User } from '../../../models/music.model';
import { AdminSidebarComponent } from '../../../components/admin-sidebar/admin-sidebar';

@Component({
  selector: 'app-admin-users',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, AdminSidebarComponent],
  template: `
    <div class="bg-slate-950 border-b border-slate-800 py-6 sm:py-8">
      <div class="max-w-[1600px] w-full mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div class="flex items-center gap-2 text-xs text-amber-500 font-bold uppercase tracking-wider mb-1">
            <a routerLink="/admin" class="hover:underline">Quản Trị</a> / Người Dùng
          </div>
          <h1 class="text-2xl sm:text-3xl font-black text-white font-display">Quản Lý & Phân Quyền Người Dùng</h1>
        </div>
        <div class="flex items-center gap-3">
          <span class="text-xs text-slate-400 font-semibold">Tự động đồng bộ db.json</span>
        </div>
      </div>
    </div>

    <div class="max-w-[1600px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      <div class="flex flex-col lg:flex-row gap-6 lg:gap-8 items-start">
        <!-- Thanh menu dọc bên trái -->
        <app-admin-sidebar></app-admin-sidebar>

        <!-- Nội dung chính bên phải -->
        <div class="flex-1 min-w-0 w-full space-y-6">

      <!-- Notification Alerts -->
      @if (message()) {
        <div class="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center justify-between animate-in fade-in">
          <div class="flex items-center gap-2.5">
            <i class="fa-solid fa-circle-check text-emerald-400"></i>
            <span>{{ message() }}</span>
          </div>
          <button (click)="message.set('')" class="text-emerald-400 hover:text-emerald-200">
            <i class="fa-solid fa-xmark"></i>
          </button>
        </div>
      }

      @if (errorMessage()) {
        <div class="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center justify-between animate-in fade-in">
          <div class="flex items-center gap-2.5">
            <i class="fa-solid fa-triangle-exclamation text-rose-400"></i>
            <span>{{ errorMessage() }}</span>
          </div>
          <button (click)="errorMessage.set('')" class="text-rose-400 hover:text-rose-200">
            <i class="fa-solid fa-xmark"></i>
          </button>
        </div>
      }

      <!-- KPI METRIC CARDS -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">

        <div class="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-2">
          <div class="flex items-center justify-between">
            <span class="text-xs text-slate-400 font-semibold uppercase tracking-wider">Tổng Thành Viên</span>
            <div class="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center text-lg">
              <i class="fa-solid fa-users"></i>
            </div>
          </div>
          <div class="text-2xl font-black text-white font-display">
            {{ users().length }}
          </div>
          <span class="text-slate-400 text-xs">Tất cả tài khoản trong hệ thống</span>
        </div>

        <div class="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-2">
          <div class="flex items-center justify-between">
            <span class="text-xs text-slate-400 font-semibold uppercase tracking-wider">Quản Trị Viên</span>
            <div class="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center text-lg">
              <i class="fa-solid fa-crown"></i>
            </div>
          </div>
          <div class="text-2xl font-black text-amber-400 font-display">
            {{ adminCount() }}
          </div>
          <span class="text-amber-400 text-xs">Có toàn quyền hệ thống</span>
        </div>

        <div class="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-2">
          <div class="flex items-center justify-between">
            <span class="text-xs text-slate-400 font-semibold uppercase tracking-wider">Khách Hàng Mua Sắm</span>
            <div class="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center text-lg">
              <i class="fa-solid fa-bag-shopping"></i>
            </div>
          </div>
          <div class="text-2xl font-black text-white font-display">
            {{ customerCount() }}
          </div>
          <span class="text-slate-400 text-xs">Khách hàng tiêu chuẩn</span>
        </div>

        <div class="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-2">
          <div class="flex items-center justify-between">
            <span class="text-xs text-slate-400 font-semibold uppercase tracking-wider">Đang Hoạt Động</span>
            <div class="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center text-lg">
              <i class="fa-solid fa-circle-check"></i>
            </div>
          </div>
          <div class="text-2xl font-black text-emerald-400 font-display">
            {{ activeCount() }}
          </div>
          <span class="text-emerald-400 text-xs">Trạng thái bình thường</span>
        </div>

      </div>

      <!-- FILTER & SEARCH TOOLBAR -->
      <div class="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div class="relative w-full sm:w-80">
          <input
            type="text"
            [(ngModel)]="searchQuery"
            placeholder="Tìm theo tên, email, số điện thoại..."
            class="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2 pl-10 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-amber-500"
          />
          <i class="fa-solid fa-magnifying-glass absolute left-3.5 top-2.5 text-slate-400 text-xs"></i>
        </div>

        <div class="flex items-center gap-3 w-full sm:w-auto">
          <select
            [(ngModel)]="roleFilter"
            class="bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-amber-500"
          >
            <option value="all">Tất cả vai trò</option>
            <option value="admin">Quản trị viên (Admin)</option>
            <option value="customer">Khách hàng (Customer)</option>
          </select>

          <span class="text-xs text-slate-400 whitespace-nowrap">
            Hiển thị {{ filteredUsers().length }} người dùng
          </span>
        </div>
      </div>

      <!-- USERS TABLE -->
      <div class="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs text-slate-300">
            <thead class="bg-slate-950 text-slate-400 uppercase font-bold text-[11px] border-b border-slate-800">
              <tr>
                <th class="py-3 px-3.5 w-[26%] min-w-[190px]">Người Dùng</th>
                <th class="py-3 px-2.5 w-[14%] min-w-[110px]">Liên Hệ</th>
                <th class="py-3 px-2.5 w-[18%] min-w-[120px]">Địa Chỉ</th>
                <th class="py-3 px-2 text-center w-[16%] min-w-[130px]">Phân Quyền</th>
                <th class="py-3 px-2 text-center w-[12%] min-w-[100px]">Trạng Thái</th>
                <th class="py-3 px-3 text-right w-[14%] min-w-[110px]">Thao Tác</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-850">
              @for (u of filteredUsers(); track u.id) {
                <tr class="hover:bg-slate-850/50 transition-colors">

                  <!-- User Avatar & Info -->
                  <td class="py-2.5 px-3.5">
                    <div class="flex items-center gap-2.5 min-w-0">
                      <div class="w-8 h-8 rounded-full overflow-hidden bg-slate-800 border border-slate-700 flex-shrink-0 flex items-center justify-center font-bold text-amber-400 text-xs">
                        @if (u.avatar) {
                          <img [src]="auth.getAvatarUrl(u.avatar)" alt="Avatar" class="w-full h-full object-cover" (error)="onAvatarError($event)" />
                        } @else {
                          {{ (u.fullName || 'U').charAt(0).toUpperCase() }}
                        }
                      </div>
                      <div class="min-w-0 truncate">
                        <div class="font-bold text-white flex items-center gap-1.5 truncate">
                          <span class="truncate">{{ u.fullName }}</span>
                          @if (u.id === auth.currentUser()?.id) {
                            <span class="px-1.5 py-0.2 rounded text-[9px] bg-amber-500/20 text-amber-300 font-normal shrink-0">Bạn</span>
                          }
                        </div>
                        <div class="text-[11px] text-slate-400 truncate mt-0.5">{{ u.email }}</div>
                      </div>
                    </div>
                  </td>

                  <!-- Phone -->
                  <td class="py-2.5 px-2.5">
                    <span class="text-slate-200 text-xs">{{ u.phone || 'Chưa cập nhật' }}</span>
                  </td>

                  <!-- Address -->
                  <td class="py-2.5 px-2.5 text-slate-400 truncate max-w-[150px]" [title]="u.address || ''">
                    {{ u.address || 'Chưa thiết lập' }}
                  </td>

                  <!-- Role Authorization Switch -->
                  <td class="py-2.5 px-2 text-center">
                    @if (u.role === 'admin') {
                      <button
                        type="button"
                        (click)="toggleRole(u)"
                        [disabled]="u.id === auth.currentUser()?.id"
                        class="px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-500/15 text-amber-400 border border-amber-500/30 hover:bg-amber-500/25 transition-all inline-flex items-center gap-1 disabled:opacity-50 cursor-pointer"
                        title="Bấm để hạ xuống Khách hàng"
                      >
                        <i class="fa-solid fa-crown text-[9px]"></i> Quản Trị Viên
                      </button>
                    } @else {
                      <button
                        type="button"
                        (click)="toggleRole(u)"
                        class="px-2.5 py-1 rounded-full text-[11px] font-bold bg-slate-800 text-slate-300 border border-slate-700 hover:border-amber-500/40 hover:text-amber-400 transition-all inline-flex items-center gap-1 cursor-pointer"
                        title="Bấm để nâng cấp lên Quản trị viên"
                      >
                        <i class="fa-solid fa-user text-[9px]"></i> Khách Hàng
                      </button>
                    }
                  </td>

                  <!-- Status Lock / Unlock -->
                  <td class="py-2.5 px-2 text-center">
                    @if (u.status === 'locked' || u.status === 'inactive') {
                      <button
                        type="button"
                        (click)="toggleStatus(u)"
                        class="px-2 py-0.5 rounded-full text-[11px] font-medium bg-rose-500/10 text-rose-400 border border-rose-500/30 hover:bg-rose-500/20 transition-all cursor-pointer inline-flex items-center gap-1"
                        title="Bấm để mở khóa"
                      >
                        <i class="fa-solid fa-lock text-[9px]"></i> Đã Khóa
                      </button>
                    } @else {
                      <button
                        type="button"
                        (click)="toggleStatus(u)"
                        [disabled]="u.id === auth.currentUser()?.id"
                        class="px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/20 transition-all cursor-pointer inline-flex items-center gap-1 disabled:opacity-50"
                        title="Bấm để khóa tài khoản"
                      >
                        <i class="fa-solid fa-check text-[9px]"></i> Hoạt Động
                      </button>
                    }
                  </td>

                  <!-- Actions (Edit & Delete) -->
                  <td class="py-2.5 px-3 text-right whitespace-nowrap">
                    <button
                      type="button"
                      (click)="openEditModal(u)"
                      class="px-2.5 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-amber-400 text-xs font-semibold transition-colors cursor-pointer mr-1.5 inline-flex items-center gap-1"
                      title="Chỉnh sửa thông tin người dùng"
                    >
                      <i class="fa-solid fa-pen-to-square text-[11px]"></i> Sửa
                    </button>

                    @if (u.id !== auth.currentUser()?.id) {
                      <button
                        type="button"
                        (click)="onDeleteUser(u)"
                        class="p-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-rose-400 text-xs transition-colors cursor-pointer inline-flex items-center justify-center"
                        title="Xóa tài khoản này"
                      >
                        <i class="fa-solid fa-trash-can text-[11px]"></i>
                      </button>
                    } @else {
                      <span class="text-[10px] text-slate-500 italic">Đang đăng nhập</span>
                    }
                  </td>

                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>

      <!-- EDIT USER MODAL -->
      @if (editingUser()) {
        <div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
          <div class="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl space-y-6 p-6 sm:p-8 animate-in zoom-in-95">
            
            <!-- Modal Header -->
            <div class="flex items-center justify-between pb-4 border-b border-slate-800">
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center text-lg">
                  <i class="fa-solid fa-user-pen"></i>
                </div>
                <div>
                  <h3 class="text-base font-bold text-white">Chỉnh Sửa Thông Tin Người Dùng</h3>
                  <p class="text-xs text-slate-400">Mã ID: #{{ editingUser()?.id }} - {{ editingUser()?.email }}</p>
                </div>
              </div>
              <button
                type="button"
                (click)="closeEditModal()"
                class="text-slate-400 hover:text-white text-lg p-1 transition-colors cursor-pointer"
              >
                <i class="fa-solid fa-xmark"></i>
              </button>
            </div>

            <!-- Modal Body Form -->
            <form (ngSubmit)="onSaveUser()" class="space-y-4">
              <div>
                <label class="block text-xs font-semibold text-slate-300 mb-1.5">Họ và tên *</label>
                <input
                  type="text"
                  [(ngModel)]="editForm.fullName"
                  name="fullName"
                  required
                  placeholder="Nguyễn Văn A"
                  class="w-full bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors"
                />
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label class="block text-xs font-semibold text-slate-300 mb-1.5">Địa chỉ Email *</label>
                  <input
                    type="email"
                    [(ngModel)]="editForm.email"
                    name="email"
                    required
                    placeholder="email@example.com"
                    class="w-full bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors"
                  />
                </div>
                <div>
                  <label class="block text-xs font-semibold text-slate-300 mb-1.5">Số điện thoại</label>
                  <input
                    type="tel"
                    [(ngModel)]="editForm.phone"
                    name="phone"
                    placeholder="0901 234 567"
                    class="w-full bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors"
                  />
                </div>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label class="block text-xs font-semibold text-slate-300 mb-1.5">Giới tính</label>
                  <select
                    [(ngModel)]="editForm.gender"
                    name="gender"
                    class="w-full bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-amber-500 transition-colors"
                  >
                    <option value="nam">Nam</option>
                    <option value="nu">Nữ</option>
                    <option value="khac">Khác</option>
                  </select>
                </div>
                <div>
                  <label class="block text-xs font-semibold text-slate-300 mb-1.5">Phân quyền (Vai trò)</label>
                  <select
                    [(ngModel)]="editForm.role"
                    name="role"
                    [disabled]="editingUser()?.id === auth.currentUser()?.id"
                    class="w-full bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-amber-500 transition-colors disabled:opacity-50"
                  >
                    <option value="customer">Khách hàng (Customer)</option>
                    <option value="admin">Quản trị viên (Admin)</option>
                  </select>
                </div>
              </div>

              <div>
                <label class="block text-xs font-semibold text-slate-300 mb-1.5">Địa chỉ</label>
                <input
                  type="text"
                  [(ngModel)]="editForm.address"
                  name="address"
                  placeholder="Quận/Huyện, Tỉnh/Thành phố..."
                  class="w-full bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors"
                />
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label class="block text-xs font-semibold text-slate-300 mb-1.5">Trạng thái tài khoản</label>
                  <select
                    [(ngModel)]="editForm.status"
                    name="status"
                    [disabled]="editingUser()?.id === auth.currentUser()?.id"
                    class="w-full bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-amber-500 transition-colors disabled:opacity-50"
                  >
                    <option value="active">Hoạt động (Active)</option>
                    <option value="locked">Khóa tài khoản (Locked)</option>
                  </select>
                </div>
                <div>
                  <label class="block text-xs font-semibold text-slate-300 mb-1.5">Đổi mật khẩu mới (tùy chọn)</label>
                  <input
                    type="password"
                    [(ngModel)]="editForm.password"
                    name="password"
                    placeholder="Để trống nếu giữ nguyên"
                    class="w-full bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors"
                  />
                </div>
              </div>

              <!-- Modal Footer Actions -->
              <div class="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  (click)="closeEditModal()"
                  class="px-4 py-2.5 rounded-xl border border-slate-700 hover:border-slate-600 text-slate-300 hover:text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  Hủy Bỏ
                </button>
                <button
                  type="submit"
                  [disabled]="isSaving()"
                  class="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs shadow-lg shadow-amber-500/20 transition-all disabled:opacity-50 flex items-center gap-2 cursor-pointer"
                >
                  @if (isSaving()) {
                    <i class="fa-solid fa-spinner fa-spin"></i> Đang lưu...
                  } @else {
                    <i class="fa-solid fa-floppy-disk"></i> Lưu Thay Đổi
                  }
                </button>
              </div>
            </form>

          </div>
        </div>
      }

        </div>
      </div>
    </div>
  `
})
export class AdminUsersComponent implements OnInit {
  userService = inject(UserService);
  auth = inject(AuthService);

  users = signal<User[]>([]);
  searchQuery = '';
  roleFilter = 'all';

  message = signal('');
  errorMessage = signal('');

  // Edit User State
  editingUser = signal<User | null>(null);
  isSaving = signal(false);
  editForm = {
    fullName: '',
    email: '',
    phone: '',
    address: '',
    gender: 'nam',
    role: 'customer' as 'admin' | 'customer',
    status: 'active' as 'active' | 'locked',
    password: ''
  };

  adminCount = computed(() => this.users().filter(u => u.role === 'admin').length);
  customerCount = computed(() => this.users().filter(u => u.role === 'customer').length);
  activeCount = computed(() => this.users().filter(u => u.status !== 'locked' && u.status !== 'inactive').length);

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.userService.getUsers().subscribe({
      next: (res) => {
        this.users.set(res.users || []);
      },
      error: () => {
        this.errorMessage.set('Không thể tải danh sách người dùng từ hệ thống.');
      }
    });
  }

  filteredUsers(): User[] {
    return this.users().filter(u => {
      // Role filter
      if (this.roleFilter !== 'all' && u.role !== this.roleFilter) {
        return false;
      }
      // Search filter
      if (this.searchQuery.trim()) {
        const q = this.searchQuery.toLowerCase();
        const matchName = (u.fullName || '').toLowerCase().includes(q);
        const matchEmail = (u.email || '').toLowerCase().includes(q);
        const matchPhone = (u.phone || '').toLowerCase().includes(q);
        return matchName || matchEmail || matchPhone;
      }
      return true;
    });
  }

  openEditModal(user: User): void {
    this.editingUser.set(user);
    this.editForm = {
      fullName: user.fullName || '',
      email: user.email || '',
      phone: user.phone || '',
      address: user.address || '',
      gender: user.gender || 'nam',
      role: (user.role === 'admin' ? 'admin' : 'customer') as 'admin' | 'customer',
      status: (user.status === 'locked' || user.status === 'inactive' ? 'locked' : 'active') as 'active' | 'locked',
      password: ''
    };
  }

  closeEditModal(): void {
    this.editingUser.set(null);
    this.isSaving.set(false);
  }

  onSaveUser(): void {
    const user = this.editingUser();
    if (!user) return;

    if (!this.editForm.fullName.trim()) {
      this.errorMessage.set('Họ và tên người dùng không được để trống.');
      return;
    }

    if (!this.editForm.email.trim()) {
      this.errorMessage.set('Email người dùng không được để trống.');
      return;
    }

    this.isSaving.set(true);
    this.errorMessage.set('');

    const payload: any = {
      fullName: this.editForm.fullName.trim(),
      email: this.editForm.email.trim().toLowerCase(),
      phone: this.editForm.phone.trim(),
      address: this.editForm.address.trim(),
      gender: this.editForm.gender,
      role: this.editForm.role,
      status: this.editForm.status
    };

    if (this.editForm.password.trim()) {
      payload.password = this.editForm.password.trim();
    }

    this.userService.updateUser(user.id, payload).subscribe({
      next: (res) => {
        this.isSaving.set(false);
        this.closeEditModal();
        this.message.set(res.message || `Đã cập nhật thông tin người dùng "${payload.fullName}" thành công!`);
        this.loadUsers();
      },
      error: (err) => {
        this.isSaving.set(false);
        const errorMsg = err.error?.error || err.error?.message || 'Có lỗi xảy ra khi cập nhật người dùng.';
        this.errorMessage.set(errorMsg);
      }
    });
  }

  toggleRole(user: User): void {
    if (user.id === this.auth.currentUser()?.id) {
      this.errorMessage.set('Bạn không thể tự hạ quyền quản trị của chính tài khoản đang đăng nhập!');
      return;
    }

    const newRole = user.role === 'admin' ? 'customer' : 'admin';
    const roleLabel = newRole === 'admin' ? 'Quản Trị Viên (Admin)' : 'Khách Hàng (Customer)';

    if (confirm(`Bạn có chắc muốn đổi vai trò của "${user.fullName}" thành ${roleLabel}?`)) {
      this.userService.updateRole(user.id, newRole).subscribe({
        next: () => {
          this.message.set(`Đã phân quyền thành công: "${user.fullName}" hiện là ${roleLabel}`);
          this.loadUsers();
        },
        error: (err) => {
          this.errorMessage.set(err.error?.error || 'Có lỗi xảy ra khi phân quyền');
        }
      });
    }
  }

  toggleStatus(user: User): void {
    if (user.id === this.auth.currentUser()?.id) {
      this.errorMessage.set('Bạn không thể tự khóa tài khoản của chính mình!');
      return;
    }

    const isLocked = user.status === 'locked' || user.status === 'inactive';
    const newStatus = isLocked ? 'active' : 'locked';
    const statusLabel = isLocked ? 'Mở Khóa' : 'Khóa';

    if (confirm(`Bạn có chắc muốn ${statusLabel} tài khoản "${user.fullName}"?`)) {
      this.userService.updateStatus(user.id, newStatus).subscribe({
        next: () => {
          this.message.set(`Đã ${statusLabel.toLowerCase()} tài khoản "${user.fullName}" thành công`);
          this.loadUsers();
        },
        error: (err) => {
          this.errorMessage.set(err.error?.error || 'Có lỗi xảy ra khi cập nhật trạng thái');
        }
      });
    }
  }

  onDeleteUser(user: User): void {
    if (user.id === this.auth.currentUser()?.id) {
      this.errorMessage.set('Không thể xóa tài khoản của chính bạn!');
      return;
    }

    if (confirm(`CẢNH BÁO: Bạn có chắc chắn muốn xóa vĩnh viễn người dùng "${user.fullName}" (${user.email}) khỏi hệ thống?`)) {
      this.userService.deleteUser(user.id).subscribe({
        next: (res) => {
          this.message.set(res.message || `Đã xóa người dùng thành công`);
          this.loadUsers();
        },
        error: (err) => {
          this.errorMessage.set(err.error?.error || 'Có lỗi xảy ra khi xóa người dùng');
        }
      });
    }
  }

  onAvatarError(event: any): void {
    event.target.style.display = 'none';
  }
}
