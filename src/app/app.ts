import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { HeaderComponent } from './components/header/header';
import { FooterComponent } from './components/footer/footer';
import { ChatWidgetComponent } from './components/chat-widget/chat-widget';
import { MusicService } from './services/music.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, HeaderComponent, FooterComponent, ChatWidgetComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  // Đảm bảo MusicService được khởi tạo và chạy liên tục ở cấp độ Root của ứng dụng SPA
  music = inject(MusicService);
}
