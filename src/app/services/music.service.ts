import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router, NavigationEnd } from '@angular/router';
import { Observable, tap, filter } from 'rxjs';

export interface BgMusicTrack {
  id: string;
  title: string;
  artist?: string;
  url: string;
  isCurrent?: boolean;
  addedAt?: string;
}

export interface BgMusicConfig {
  id: string;
  title: string;
  artist?: string;
  url: string;
  isEnabled: boolean;
  volume: number;
  updatedAt?: string;
}

@Injectable({
  providedIn: 'root'
})
export class MusicService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private apiUrl = 'http://localhost:3000/api/bg-music';

  // State Signals
  readonly currentMusic = signal<BgMusicConfig | null>(null);
  readonly playlist = signal<BgMusicTrack[]>([]);
  readonly isPlaying = signal<boolean>(false);
  readonly isMuted = signal<boolean>(false);
  readonly volume = signal<number>(0.35);
  readonly isReady = signal<boolean>(false);
  readonly audioProgress = signal<number>(0);
  readonly currentTime = signal<string>('00:00');
  readonly duration = signal<string>('00:00');

  private audio: HTMLAudioElement | null = null;
  private readonly VOLUME_STORAGE_KEY = 'harmonia_bgm_volume';
  private readonly MUTED_STORAGE_KEY = 'harmonia_bgm_muted';
  private readonly USER_PLAY_KEY = 'harmonia_bgm_user_play';

  constructor() {
    this.initAudioElement();
    this.loadSettingsFromStorage();
    this.fetchConfig();
    this.setupGlobalUserInteractionListener();
    this.setupRouterNavigationListener();
  }

  private setupRouterNavigationListener(): void {
    if (typeof window === 'undefined') return;

    // Lắng nghe sự kiện chuyển trang để đảm bảo nhạc tiếp tục chạy liền mạch
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe(() => {
      const userWantedPlay = localStorage.getItem(this.USER_PLAY_KEY);
      const isEnabled = this.currentMusic()?.isEnabled;
      if (userWantedPlay === 'true' && isEnabled && this.audio && this.audio.src && !this.isPlaying()) {
        this.play();
      }
    });
  }

  resolveAudioUrl(url?: string): string {
    if (!url) return '';
    if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:audio')) {
      return url;
    }
    if (url.startsWith('/audio/')) {
      return `http://localhost:3000${url}`;
    }
    return url;
  }

  private initAudioElement(): void {
    if (typeof window === 'undefined') return;

    this.audio = new Audio();
    this.audio.loop = true;
    this.audio.preload = 'auto';

    this.audio.onplay = () => this.isPlaying.set(true);
    this.audio.onpause = () => this.isPlaying.set(false);
    this.audio.onended = () => this.isPlaying.set(false);

    this.audio.ontimeupdate = () => {
      if (this.audio && this.audio.duration) {
        const progress = (this.audio.currentTime / this.audio.duration) * 100;
        this.audioProgress.set(progress);
        this.currentTime.set(this.formatSeconds(this.audio.currentTime));
        this.duration.set(this.formatSeconds(this.audio.duration));
      }
    };

    this.audio.onloadedmetadata = () => {
      if (this.audio && this.audio.duration) {
        this.duration.set(this.formatSeconds(this.audio.duration));
      }
      this.isReady.set(true);
    };

    this.audio.onerror = (e) => {
      console.warn('Audio playback error (handled):', e);
      this.isPlaying.set(false);
    };
  }

  private loadSettingsFromStorage(): void {
    if (typeof window === 'undefined') return;
    try {
      const savedVol = localStorage.getItem(this.VOLUME_STORAGE_KEY);
      if (savedVol !== null) {
        const parsed = parseFloat(savedVol);
        if (!isNaN(parsed)) this.volume.set(Math.max(0, Math.min(1, parsed)));
      }

      const savedMute = localStorage.getItem(this.MUTED_STORAGE_KEY);
      if (savedMute !== null) {
        this.isMuted.set(savedMute === 'true');
      }
    } catch (e) {}
  }

  fetchConfig(): void {
    this.http.get<{ success: boolean; current: BgMusicConfig; playlist: BgMusicTrack[] }>(this.apiUrl).subscribe({
      next: (res) => {
        if (res.success) {
          this.playlist.set(res.playlist || []);
          this.applyCurrentMusic(res.current);
        }
      },
      error: (err) => console.warn('Could not load background music config:', err)
    });
  }

  private applyCurrentMusic(music: BgMusicConfig): void {
    const prevMusic = this.currentMusic();
    this.currentMusic.set(music);
    if (!this.audio) return;

    const fullUrl = this.resolveAudioUrl(music.url);
    if (!fullUrl) return;

    // So sánh chặt chẽ xem có phải cùng bài hát không
    const currentSrc = this.audio.src || '';
    const isSameSong = (prevMusic?.id === music.id && prevMusic?.url === music.url) || 
                       (currentSrc === fullUrl) ||
                       (music.url && currentSrc.endsWith(music.url));

    if (!isSameSong) {
      const wasPlaying = this.isPlaying();
      this.audio.src = fullUrl;
      this.applyVolumeToAudio();
      this.audio.load();

      const userWantedPlay = typeof window !== 'undefined' ? localStorage.getItem(this.USER_PLAY_KEY) : null;
      if ((wasPlaying || userWantedPlay === 'true') && music.isEnabled) {
        this.play();
      }
    } else {
      // Cùng bài hát: Giữ nguyên luồng âm thanh đang chạy, không làm gián đoạn
      this.applyVolumeToAudio();
      const userWantedPlay = typeof window !== 'undefined' ? localStorage.getItem(this.USER_PLAY_KEY) : null;
      if (userWantedPlay === 'true' && music.isEnabled && !this.isPlaying()) {
        this.play();
      }
    }
  }

  play(): Promise<void> {
    if (!this.audio || !this.audio.src) return Promise.resolve();
    this.applyVolumeToAudio();
    return this.audio.play().then(() => {
      this.isPlaying.set(true);
      try {
        localStorage.setItem(this.USER_PLAY_KEY, 'true');
      } catch (e) {}
    }).catch(err => {
      // Browser autoplay policy might block if no interaction yet
      this.isPlaying.set(false);
      console.log('Autoplay deferred until user interaction');
    });
  }

  pause(): void {
    if (!this.audio) return;
    this.audio.pause();
    this.isPlaying.set(false);
    try {
      localStorage.setItem(this.USER_PLAY_KEY, 'false');
    } catch (e) {}
  }

  togglePlay(): void {
    if (this.isPlaying()) {
      this.pause();
    } else {
      this.play();
    }
  }

  setVolume(val: number): void {
    const clamped = Math.max(0, Math.min(1, val));
    this.volume.set(clamped);
    this.applyVolumeToAudio();
    try {
      localStorage.setItem(this.VOLUME_STORAGE_KEY, clamped.toString());
    } catch (e) {}
  }

  toggleMute(): void {
    const nextMuted = !this.isMuted();
    this.isMuted.set(nextMuted);
    if (this.audio) {
      this.audio.muted = nextMuted;
    }
    try {
      localStorage.setItem(this.MUTED_STORAGE_KEY, nextMuted ? 'true' : 'false');
    } catch (e) {}
  }

  private applyVolumeToAudio(): void {
    if (!this.audio) return;
    this.audio.volume = this.volume();
    this.audio.muted = this.isMuted();
  }

  seek(progressPercent: number): void {
    if (this.audio && this.audio.duration) {
      this.audio.currentTime = (progressPercent / 100) * this.audio.duration;
    }
  }

  private formatSeconds(sec: number): string {
    if (isNaN(sec)) return '00:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m < 10 ? '0' + m : m}:${s < 10 ? '0' + s : s}`;
  }

  private setupGlobalUserInteractionListener(): void {
    if (typeof window === 'undefined') return;

    // Nếu người dùng trước đó đã bật nghe nhạc, khi click vào trang lần đầu sẽ tự động play
    const onFirstClick = () => {
      try {
        const userWantedPlay = localStorage.getItem(this.USER_PLAY_KEY);
        const config = this.currentMusic();
        if (userWantedPlay === 'true' && config && config.isEnabled && !this.isPlaying()) {
          this.play();
        }
      } catch (e) {}
      window.removeEventListener('click', onFirstClick);
      window.removeEventListener('keydown', onFirstClick);
    };

    window.addEventListener('click', onFirstClick, { once: true });
    window.addEventListener('keydown', onFirstClick, { once: true });
  }

  // --- Admin API Methods ---

  selectTrackAsCurrent(trackId: string): Observable<any> {
    return this.http.put(this.apiUrl, { currentTrackId: trackId }).pipe(
      tap((res: any) => {
        if (res.success) {
          this.playlist.set(res.playlist);
          this.applyCurrentMusic(res.current);
          this.play();
        }
      })
    );
  }

  updateSettings(data: { isEnabled?: boolean; volume?: number; title?: string; artist?: string }): Observable<any> {
    return this.http.put(this.apiUrl, data).pipe(
      tap((res: any) => {
        if (res.success) {
          this.applyCurrentMusic(res.current);
          if (data.volume !== undefined) this.setVolume(data.volume);
          if (data.isEnabled === false) this.pause();
        }
      })
    );
  }

  uploadMusicFile(formData: FormData): Observable<any> {
    return this.http.post(`${this.apiUrl}/upload`, formData).pipe(
      tap((res: any) => {
        if (res.success) {
          if (res.playlist) this.playlist.set(res.playlist);
          if (res.current) {
            this.applyCurrentMusic(res.current);
            this.play();
          }
        }
      })
    );
  }

  deleteTrack(trackId: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}?id=${trackId}`).pipe(
      tap((res: any) => {
        if (res.success) {
          this.playlist.set(res.playlist);
          if (res.current) this.applyCurrentMusic(res.current);
        }
      })
    );
  }
}
