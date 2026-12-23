import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [RouterLink],
  template: `
    <!-- Header -->
    <div class="bg-slate-950 border-b border-slate-800 py-12">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-3">
        <span class="text-xs font-bold text-amber-500 uppercase tracking-widest">Câu Chuyện Của Chúng Tôi</span>
        <h1 class="text-3xl sm:text-4xl lg:text-5xl font-black text-white font-display">Về Harmonia Music Store</h1>
        <p class="text-sm sm:text-base text-slate-400 max-w-2xl mx-auto">
          Hành trình 10 năm đồng hành cùng tình yêu âm nhạc và khát khao nâng tầm tiêu chuẩn trải nghiệm nhạc cụ tại Việt Nam
        </p>
      </div>
    </div>

    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-20">

      <!-- Section 1: Intro Story -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div class="lg:col-span-6 space-y-6">
          <span class="text-xs font-bold text-amber-500 uppercase tracking-wider">Khởi Nguồn Đam Mê</span>
          <h2 class="text-2xl sm:text-3xl font-black text-white font-display">
            Âm Nhạc Không Chỉ Là Âm Thanh, Đó Là Cảm Xúc & Linh Hồn
          </h2>
          <p class="text-sm text-slate-300 leading-relaxed">
            Được thành lập từ năm 2016 bởi những người nghệ sĩ và kỹ thuật viên chế tác nhạc cụ tâm huyết, Harmonia bắt đầu từ một xưởng đàn nhỏ với ước mơ đem những cây đàn guitar Fender, piano Yamaha và kèn saxophone chính hãng tốt nhất đến tay người Việt.
          </p>
          <p class="text-sm text-slate-300 leading-relaxed">
            Hôm nay, Harmonia tự hào là nhà phân phối ủy quyền chính thức của hơn 20 thương hiệu nhạc cụ danh tiếng hàng đầu thế giới, sở hữu 2 showroom trải nghiệm âm học hiện đại bậc nhất tại TP.HCM.
          </p>
          <div class="grid grid-cols-2 gap-4 pt-2">
            <div class="p-4 rounded-2xl bg-slate-900 border border-slate-800">
              <div class="text-2xl font-black text-amber-400 font-display">15,000+</div>
              <div class="text-xs text-slate-400 mt-1">Khách Hàng & Nghệ Sĩ Tin Chọn</div>
            </div>
            <div class="p-4 rounded-2xl bg-slate-900 border border-slate-800">
              <div class="text-2xl font-black text-amber-400 font-display">100%</div>
              <div class="text-xs text-slate-400 mt-1">Chính Sách Cam Kết Đổi Mới</div>
            </div>
          </div>
        </div>
        <div class="lg:col-span-6">
          <div class="rounded-3xl overflow-hidden bg-slate-900 border border-slate-800 shadow-2xl">
            <img src="/images/about/about-hero.jpg" alt="Showroom Harmonia" class="w-full h-[400px] object-cover" (error)="onImgError($event)" />
          </div>
        </div>
      </div>

      <!-- Section 2: Core Values -->
      <div class="bg-slate-900 border border-slate-800 rounded-3xl p-8 sm:p-12 shadow-xl space-y-8">
        <div class="text-center max-w-xl mx-auto space-y-2">
          <span class="text-xs font-bold text-amber-500 uppercase tracking-widest">Giá Trị Cốt Lõi</span>
          <h2 class="text-2xl sm:text-3xl font-black text-white font-display">Cam Kết Của Harmonia</h2>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div class="p-6 rounded-2xl bg-slate-950 border border-slate-850 space-y-3">
            <div class="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center text-xl">
              <i class="fa-solid fa-gem"></i>
            </div>
            <h3 class="text-base font-bold text-white">Chất Lượng Thật</h3>
            <p class="text-xs text-slate-400 leading-relaxed">Nói không với hàng giả, hàng nhái, hàng trôi nổi. Toàn bộ nhạc cụ đều được nhập khẩu nguyên chiếc và có chứng thư xuất xứ rõ ràng.</p>
          </div>

          <div class="p-6 rounded-2xl bg-slate-950 border border-slate-850 space-y-3">
            <div class="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center text-xl">
              <i class="fa-solid fa-ear-listen"></i>
            </div>
            <h3 class="text-base font-bold text-white">Không Gian Thử Âm Chuẩn Mực</h3>
            <p class="text-xs text-slate-400 leading-relaxed">Phòng test âm thanh cách âm chuẩn studio chuyên nghiệp, cho phép khách hàng trải nghiệm thực tế độ ngân và âm sắc trước khi quyết định.</p>
          </div>

          <div class="p-6 rounded-2xl bg-slate-950 border border-slate-850 space-y-3">
            <div class="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center text-xl">
              <i class="fa-solid fa-heart-pulse"></i>
            </div>
            <h3 class="text-base font-bold text-white">Chăm Sóc Tận Tâm Trọn Đời</h3>
            <p class="text-xs text-slate-400 leading-relaxed">Dịch vụ cân chỉnh action đàn, bảo dưỡng định kỳ, thay dây và tư vấn kỹ thuật miễn phí trọn đời cho toàn bộ khách hàng của Harmonia.</p>
          </div>
        </div>
      </div>

      <!-- Section 3: Call to Action -->
      <div class="text-center py-8 space-y-4">
        <h2 class="text-2xl sm:text-3xl font-black text-white font-display">Ghé Thăm Showroom Của Chúng Tôi Ngay Hôm Nay</h2>
        <p class="text-sm text-slate-400 max-w-md mx-auto">Trực tiếp cầm trên tay những mẫu nhạc cụ bạn hằng mơ ước và thưởng thức ly cà phê ấm cúng cùng chúng tôi.</p>
        <div class="pt-2">
          <a routerLink="/lien-he" class="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm shadow-lg shadow-amber-500/20 transition-all">
            Xem Địa Chỉ Showroom & Bản Đồ <i class="fa-solid fa-arrow-right"></i>
          </a>
        </div>
      </div>

    </div>
  `
})
export class AboutComponent {
  onImgError(event: any): void {
    event.target.src = '/images/products/yamaha-c40-classic.jpg';
  }
}
