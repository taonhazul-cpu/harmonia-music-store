import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MusicService, BgMusicTrack, BgMusicConfig } from '../../../services/music.service';
import { AdminSidebarComponent } from '../../../components/admin-sidebar/admin-sidebar';

@Component({
  selector: 'app-admin-music',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, AdminSidebarComponent],
  template: `
    <!-- Top Hero Banner -->
    <div class="relative bg-gradient-to-r from-slate-900 via-slate-850 to-slate-900 border-b border-slate-800 py-10 px-4 sm:px-6 lg:px-8">
      <div class="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <span class="text-amber-500 font-bold uppercase tracking-wider text-xs flex items-center gap-2">
            <i class="fa-solid fa-music"></i> Quản Trị Hệ Thống Harmonia
          </span>
          <h1 class="text-3xl font-black text-white font-display mt-1">Quản Lý Nhạc Nền Website</h1>
          <p class="text-sm text-slate-400 mt-1">Tải lên bài hát, chọn nhạc nền phát nhẹ nhàng trên thanh Navbar cho khách hàng thư giãn khi mua sắm.</p>
        </div>
        <div class="flex items-center gap-3">
          <a
            routerLink="/"
            class="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 flex items-center gap-2 transition-colors"
          >
            <i class="fa-solid fa-store"></i> Xem Cửa Hàng
          </a>
        </div>
      </div>
    </div>

    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div class="flex flex-col lg:flex-row gap-8 items-start">
        <!-- Thanh menu dọc bên trái -->
        <app-admin-sidebar></app-admin-sidebar>

        <!-- Nội dung chính bên phải -->
        <div class="flex-1 min-w-0 w-full space-y-8">

      <!-- Alerts -->
      @if (successMessage()) {
        <div class="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-sm flex items-center justify-between animate-fadeIn">
          <div class="flex items-center gap-2">
            <i class="fa-solid fa-circle-check text-base"></i>
            <span>{{ successMessage() }}</span>
          </div>
          <button (click)="successMessage.set('')" class="text-slate-400 hover:text-white text-xs"><i class="fa-solid fa-xmark"></i></button>
        </div>
      }

      @if (errorMessage()) {
        <div class="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-sm flex items-center justify-between animate-fadeIn">
          <div class="flex items-center gap-2">
            <i class="fa-solid fa-circle-exclamation text-base"></i>
            <span>{{ errorMessage() }}</span>
          </div>
          <button (click)="errorMessage.set('')" class="text-slate-400 hover:text-white text-xs"><i class="fa-solid fa-xmark"></i></button>
        </div>
      }

      <div class="grid grid-cols-1 xl:grid-cols-3 gap-8">

        <!-- CỘT TRÁI (2/3): BÀI HÁT HIỆN TẠI & THƯ VIỆN BÀI HÁT -->
        <div class="xl:col-span-2 space-y-8">

          <!-- Card: Bài Nhạc Nền Hiện Tại -->
          <div class="p-6 sm:p-8 rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl relative overflow-hidden">
            <div class="absolute -right-8 -bottom-8 opacity-5 text-amber-400 text-9xl pointer-events-none">
              <i class="fa-solid fa-compact-disc"></i>
            </div>

            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
              <div class="flex items-center gap-3">
                <div class="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-600 to-amber-400 text-slate-950 flex items-center justify-center text-2xl font-black shadow-lg shadow-amber-500/20">
                  <i class="fa-solid fa-music"></i>
                </div>
                <div>
                  <span class="text-[10px] font-bold uppercase tracking-wider text-amber-400">Nhạc Nền Đang Phát</span>
                  <h2 class="text-xl font-black text-white font-display">{{ music.currentMusic()?.title || 'Chưa chọn bài hát' }}</h2>
                  <p class="text-xs text-slate-400">{{ music.currentMusic()?.artist || 'Harmonia Music' }}</p>
                </div>
              </div>

              <!-- Switch Bật / Tắt Nhạc Nền Toàn Trang -->
              <div class="flex items-center gap-3 bg-slate-950 py-2 px-3.5 rounded-2xl border border-slate-800">
                <span class="text-xs font-semibold" [ngClass]="currentIsEnabled ? 'text-emerald-400' : 'text-slate-400'">
                  {{ currentIsEnabled ? 'Đang Bật' : 'Đang Tắt' }}
                </span>
                <label class="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    [(ngModel)]="currentIsEnabled"
                    (change)="onToggleEnabled()"
                    class="sr-only peer"
                  />
                  <div class="w-11 h-6 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-500"></div>
                </label>
              </div>
            </div>

            <!-- Player Controls -->
            <div class="pt-6 space-y-5">
              <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div class="flex items-center gap-3">
                  <button
                    type="button"
                    (click)="music.togglePlay()"
                    class="w-12 h-12 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-lg flex items-center justify-center font-black transition-transform hover:scale-105 shadow-lg shadow-amber-500/20 cursor-pointer"
                  >
                    @if (music.isPlaying()) {
                      <i class="fa-solid fa-pause"></i>
                    } @else {
                      <i class="fa-solid fa-play ml-0.5"></i>
                    }
                  </button>
                  <div>
                    <span class="text-xs text-slate-300 font-bold block">
                      {{ music.isPlaying() ? 'Đang phát âm thanh...' : 'Đang tạm dừng' }}
                    </span>
                    <span class="text-[11px] text-slate-500 font-mono">
                      {{ music.currentTime() }} / {{ music.duration() }}
                    </span>
                  </div>
                </div>

                <!-- Điều chỉnh âm lượng mặc định -->
                <div class="flex items-center gap-3 bg-slate-950 py-2 px-4 rounded-xl border border-slate-800">
                  <button type="button" (click)="music.toggleMute()" class="text-slate-400 hover:text-amber-400 text-xs">
                    <i class="fa-solid" [ngClass]="music.isMuted() ? 'fa-volume-xmark text-rose-400' : 'fa-volume-high'"></i>
                  </button>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    [ngModel]="currentVolume"
                    (ngModelChange)="onVolumeChange($event)"
                    class="w-24 h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
                  />
                  <span class="text-xs font-mono font-bold text-amber-400 min-w-[36px] text-right">
                    {{ Math.round(currentVolume * 100) }}%
                  </span>
                </div>
              </div>

              <!-- Thanh tiến độ bài hát (Seek bar) -->
              <div class="space-y-1">
                <div
                  class="w-full h-2 rounded-full bg-slate-800 overflow-hidden cursor-pointer relative group"
                  (click)="onSeek($event)"
                >
                  <div
                    class="h-full bg-gradient-to-r from-amber-600 to-amber-400 transition-all"
                    [style.width.%]="music.audioProgress()"
                  ></div>
                </div>
              </div>

              <!-- URL File âm thanh -->
              <div class="text-[11px] text-slate-500 break-all bg-slate-950/60 p-2.5 rounded-xl border border-slate-800/80 flex items-center justify-between gap-2">
                <span class="truncate"><i class="fa-solid fa-link text-amber-500 mr-1.5"></i> {{ music.currentMusic()?.url }}</span>
                <span class="text-[10px] uppercase font-bold text-slate-400 px-2 py-0.5 rounded bg-slate-800 flex-shrink-0">Tệp Nguồn</span>
              </div>
            </div>
          </div>

          <!-- Card: Danh Sách Thư Viện Bài Hát (Playlist) -->
          <div class="p-6 sm:p-8 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl space-y-6">
            <div class="flex items-center justify-between">
              <div>
                <h3 class="text-lg font-black text-white font-display flex items-center gap-2">
                  <i class="fa-solid fa-list-music text-amber-400"></i> Thư Viện Nhạc Nền ({{ music.playlist().length }} bài)
                </h3>
                <p class="text-xs text-slate-400 mt-0.5">Chọn một bài hát bất kỳ để làm nhạc nền chính cho website</p>
              </div>
            </div>

            <div class="space-y-3">
              @for (track of music.playlist(); track track.id) {
                <div
                  class="p-4 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 group"
                  [ngClass]="track.id === music.currentMusic()?.id ? 'bg-amber-500/10 border-amber-500/40' : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'"
                >
                  <div class="flex items-center gap-3">
                    <div
                      class="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm transition-colors flex-shrink-0"
                      [ngClass]="track.id === music.currentMusic()?.id ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-300'"
                    >
                      @if (track.id === music.currentMusic()?.id && music.isPlaying()) {
                        <i class="fa-solid fa-waveform animate-pulse"></i>
                      } @else {
                        <i class="fa-solid fa-music"></i>
                      }
                    </div>

                    <div class="overflow-hidden">
                      <div class="flex items-center gap-2">
                        <h4 class="text-sm font-bold text-white truncate">{{ track.title }}</h4>
                        @if (track.id === music.currentMusic()?.id) {
                          <span class="px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-amber-500 text-slate-950">
                            Đang dùng
                          </span>
                        }
                      </div>
                      <p class="text-xs text-slate-400 truncate">{{ track.artist || 'Harmonia Music' }}</p>
                    </div>
                  </div>

                  <div class="flex items-center gap-2 self-end sm:self-center">
                    @if (track.id !== music.currentMusic()?.id) {
                      <button
                        type="button"
                        (click)="onSelectTrack(track.id)"
                        class="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition-colors flex items-center gap-1.5 cursor-pointer shadow-sm"
                      >
                        <i class="fa-solid fa-circle-check"></i> Đặt làm nhạc nền
                      </button>
                    } @else {
                      <span class="text-xs text-amber-400 font-semibold px-2 py-1 bg-amber-500/10 rounded-lg">
                        <i class="fa-solid fa-volume-high mr-1"></i> Nhạc nền chính
                      </span>
                    }

                    @if (music.playlist().length > 1) {
                      <button
                        type="button"
                        (click)="onDeleteTrack(track.id)"
                        class="p-2 rounded-xl text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors text-xs"
                        title="Xóa bài hát"
                      >
                        <i class="fa-solid fa-trash-can"></i>
                      </button>
                    }
                  </div>
                </div>
              }
            </div>
          </div>

        </div>

        <!-- CỘT PHẢI (1/3): FORM TẢI LÊN NHẠC MỚI -->
        <div class="space-y-6">

          <!-- Card: Tải Lên File Nhạc Mới (Upload) -->
          <div class="p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl space-y-5">
            <div>
              <span class="text-amber-400 font-bold uppercase text-[10px] tracking-wider block">Admin Tool</span>
              <h3 class="text-lg font-black text-white font-display mt-0.5">Tải Lên Nhạc Mới</h3>
              <p class="text-xs text-slate-400 mt-1">Hỗ trợ file âm thanh: MP3, WAV, OGG, M4A, AAC</p>
            </div>

            <form (ngSubmit)="onUploadSubmit()" class="space-y-4">
              <!-- Chọn file máy tính -->
              <div>
                <label class="text-xs text-slate-300 font-semibold block mb-1.5">Chọn file nhạc từ máy tính *</label>
                <div
                  (click)="fileInput.click()"
                  class="border-2 border-dashed border-slate-700 hover:border-amber-500/60 rounded-2xl p-6 text-center cursor-pointer transition-colors bg-slate-950/60 space-y-2 group"
                >
                  <input
                    #fileInput
                    type="file"
                    accept="audio/*,.mp3,.wav,.ogg,.m4a,.aac"
                    (change)="onFileSelected($event)"
                    class="hidden"
                  />
                  <div class="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center text-lg mx-auto group-hover:scale-110 transition-transform">
                    <i class="fa-solid fa-cloud-arrow-up"></i>
                  </div>
                  @if (selectedFile) {
                    <p class="text-xs font-bold text-amber-400 truncate">{{ selectedFile.name }}</p>
                    <span class="text-[10px] text-slate-400">{{ (selectedFile.size / 1024 / 1024).toFixed(2) }} MB</span>
                  } @else {
                    <p class="text-xs text-slate-300 font-medium">Bấm vào đây để chọn tệp âm thanh</p>
                    <span class="text-[10px] text-slate-500 block">Dung lượng tối đa đề xuất: 15MB</span>
                  }
                </div>
              </div>

              <!-- Tên bài hát -->
              <div>
                <label class="text-xs text-slate-300 font-semibold block mb-1.5">Tên bài hát *</label>
                <input
                  type="text"
                  [(ngModel)]="uploadTitle"
                  name="uTitle"
                  required
                  placeholder="VD: Giai Điệu Guitar Hoàng Hôn"
                  class="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                />
              </div>

              <!-- Tên nghệ sĩ / Nguồn -->
              <div>
                <label class="text-xs text-slate-300 font-semibold block mb-1.5">Nghệ sĩ / Thể loại</label>
                <input
                  type="text"
                  [(ngModel)]="uploadArtist"
                  name="uArtist"
                  placeholder="VD: Harmonia Acoustic Solo"
                  class="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                />
              </div>

              <!-- Tuỳ chọn: Đặt làm nhạc nền ngay -->
              <label class="flex items-center gap-2.5 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  [(ngModel)]="uploadSetAsCurrent"
                  name="uCurrent"
                  class="w-4 h-4 rounded border-slate-700 bg-slate-800 text-amber-500 focus:ring-amber-500 accent-amber-500 cursor-pointer"
                />
                <span class="text-xs text-slate-300 select-none">
                  Đặt làm bài nhạc nền phát ngay sau khi tải
                </span>
              </label>

              <button
                type="submit"
                [disabled]="isUploading() || !selectedFile"
                class="w-full py-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm shadow-lg shadow-amber-500/20 transition-all disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
              >
                @if (isUploading()) {
                  <i class="fa-solid fa-spinner fa-spin"></i> Đang tải lên...
                } @else {
                  <i class="fa-solid fa-arrow-up-from-bracket"></i> Tải Lên Máy Chủ
                }
              </button>
            </form>
          </div>

          <!-- Hướng dẫn & Lưu ý -->
          <div class="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-3 text-xs text-slate-400">
            <h4 class="font-bold text-white flex items-center gap-2">
              <i class="fa-solid fa-circle-info text-amber-400"></i> Lưu Ý Về Nhạc Nền:
            </h4>
            <ul class="space-y-2 list-disc list-inside text-slate-400 leading-relaxed text-[11px]">
              <li>Nên chọn nhạc acoustic, piano không lời nhẹ nhàng để tạo cảm giác dễ chịu cho khách hàng.</li>
              <li>Trình duyệt hiện đại yêu cầu người dùng tương tác click lần đầu trước khi tự động phát âm thanh.</li>
              <li>Nhạc nền được phát liên tục không bị ngắt quãng khi khách hàng bấm xem các trang sản phẩm khác nhau.</li>
            </ul>
          </div>

        </div>

      </div>

        </div>
      </div>
    </div>
  `
})
export class AdminMusicComponent implements OnInit {
  music = inject(MusicService);
  Math = Math;

  currentIsEnabled = true;
  currentVolume = 0.35;

  // Upload Form State
  selectedFile: File | null = null;
  uploadTitle = '';
  uploadArtist = '';
  uploadSetAsCurrent = true;
  isUploading = signal(false);

  successMessage = signal('');
  errorMessage = signal('');

  ngOnInit(): void {
    const curr = this.music.currentMusic();
    if (curr) {
      this.currentIsEnabled = curr.isEnabled;
      this.currentVolume = curr.volume ?? 0.35;
    }
  }

  onToggleEnabled(): void {
    this.music.updateSettings({ isEnabled: this.currentIsEnabled }).subscribe({
      next: () => {
        this.successMessage.set(this.currentIsEnabled ? 'Đã bật nhạc nền trên toàn trang web' : 'Đã tắt nhạc nền website');
      },
      error: () => this.errorMessage.set('Không thể cập nhật trạng thái nhạc nền.')
    });
  }

  onVolumeChange(val: number): void {
    this.currentVolume = val;
    this.music.setVolume(val);
    this.music.updateSettings({ volume: val }).subscribe();
  }

  onSeek(event: MouseEvent): void {
    const target = event.currentTarget as HTMLElement;
    const rect = target.getBoundingClientRect();
    const clickX = event.clientX - rect.left;
    const percent = Math.max(0, Math.min(100, (clickX / rect.width) * 100));
    this.music.seek(percent);
  }

  onSelectTrack(trackId: string): void {
    this.music.selectTrackAsCurrent(trackId).subscribe({
      next: (res) => {
        this.successMessage.set(`Đã đổi nhạc nền sang bài "${res.current?.title}"`);
      },
      error: (err) => {
        this.errorMessage.set(err.error?.error || 'Không thể đổi bài hát.');
      }
    });
  }

  onDeleteTrack(trackId: string): void {
    if (!confirm('Bạn có chắc chắn muốn xóa bài hát này khỏi thư viện?')) return;

    this.music.deleteTrack(trackId).subscribe({
      next: () => {
        this.successMessage.set('Đã xóa bài hát thành công');
      },
      error: (err) => {
        this.errorMessage.set(err.error?.error || 'Không thể xóa bài hát.');
      }
    });
  }

  onFileSelected(event: any): void {
    const file = event.target.files?.[0];
    if (file) {
      this.selectedFile = file;
      if (!this.uploadTitle) {
        this.uploadTitle = file.name.replace(/\.[^/.]+$/, "");
      }
    }
  }

  onUploadSubmit(): void {
    if (!this.selectedFile) {
      this.errorMessage.set('Vui lòng chọn một file âm thanh từ máy tính.');
      return;
    }

    if (!this.uploadTitle.trim()) {
      this.errorMessage.set('Vui lòng nhập tên bài hát.');
      return;
    }

    this.isUploading.set(true);
    this.errorMessage.set('');
    this.successMessage.set('');

    const formData = new FormData();
    formData.append('file', this.selectedFile);
    formData.append('title', this.uploadTitle.trim());
    formData.append('artist', this.uploadArtist.trim() || 'Harmonia Music');
    formData.append('setAsCurrent', this.uploadSetAsCurrent ? 'true' : 'false');

    this.music.uploadMusicFile(formData).subscribe({
      next: (res) => {
        this.isUploading.set(false);
        this.successMessage.set('Tải lên bài nhạc nền mới thành công!');
        this.selectedFile = null;
        this.uploadTitle = '';
        this.uploadArtist = '';
      },
      error: (err) => {
        this.isUploading.set(false);
        this.errorMessage.set(err.error?.error || 'Lỗi khi tải lên file nhạc. Vui lòng thử lại.');
      }
    });
  }
}
