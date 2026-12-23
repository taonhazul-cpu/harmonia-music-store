# 🎵 NHACCU1 - HARMONIA MUSIC STORE (ANGULAR FRONTEND + NEXT.JS BACKEND & DATA API)

> Dự án thương mại điện tử chuyên cung cấp nhạc cụ chính hãng cao cấp (Guitar, Piano, Kèn/Saxophone, Trống, Violin, Âm thanh & Phụ kiện), được xây dựng theo kiến trúc hiện đại tách biệt rõ ràng giữa **Frontend (Angular)** và **Backend (Next.js REST API & Data)**, kế thừa và nâng cấp toàn bộ tính năng cùng dữ liệu từ dự án gốc `nhaccu`.

---

## 📑 Mục Lục
1. [Kiến Trúc & Phân Hệ Công Nghệ](#-kiến-trúc--phân-hệ-công-nghệ)
2. [Cấu Trúc Thư Mục Dự Án](#-cấu-trúc-thư-mục-dự-án)
3. [Hướng Dẫn Cài Đặt & Chạy Ứng Dụng](#-hướng-dẫn-cài-đặt--chạy-ứng-dụng)
4. [Tài Liệu Chi Tiết Next.js REST API](#-tài-liệu-chi-tiết-nextjs-rest-api)
5. [Các Tính Năng Frontend Angular](#-các-tính-năng-frontend-angular)
6. [Tài Khoản Thử Nghiệm (Demo Accounts)](#-tài-khoản-thử-nghiệm-demo-accounts)
7. [Mã Ưu Đãi Voucher Hỗ Trợ](#-mã-ưu-đãi-voucher-hỗ-trợ)

---

## 🛠 Kiến Trúc & Phân Hệ Công Nghệ

```
                               ┌────────────────────────────────────────┐
                               │       ANGULAR FRONTEND (Port 4200)      │
                               │  - Standalone Components & Signals     │
                               │  - Lazy-loaded Routes & RouterOutlet   │
                               │  - Tailwind CSS & Font Awesome 6       │
                               │  - Reactive Cart & Auth State          │
                               └──────────────────┬─────────────────────┘
                                                  │
                                          HTTP REST API (CORS)
                                                  │
                               ┌──────────────────▼─────────────────────┐
                               │       NEXT.JS BACKEND (Port 3000)      │
                               │  - Next.js 16 App Router API Routes    │
                               │  - CORS Middleware Handlers            │
                               │  - Filtering, Sorting, Pagination      │
                               │  - Static Asset Delivery (/images)     │
                               └──────────────────┬─────────────────────┘
                                                  │
                                        Direct File Sync / Read
                                                  │
                               ┌──────────────────▼─────────────────────┐
                               │            CƠ SỞ DỮ LIỆU               │
                               │  - db.json: 48+ sản phẩm, danh mục,    │
                               │    thương hiệu, bài viết, đơn hàng     │
                               └────────────────────────────────────────┘
```

| Phân hệ | Công nghệ | Vai trò & Đặc điểm nổi bật |
| :--- | :--- | :--- |
| **Frontend** | **Angular 22 (Standalone)** | Giao diện Single Page Application (SPA), sử dụng Angular Signals (`signal`, `computed`, `effect`), Lazy Loading routes, Form validation |
| **Styling** | **Tailwind CSS + Font Awesome 6** | Tông màu sang trọng (Slate-900 / Amber Gold), tương thích mọi kích thước màn hình (Mobile, Tablet, Desktop) |
| **Backend API** | **Next.js 16 (App Router)** | Cung cấp toàn bộ REST API endpoints, xử lý CORS headers, bộ lọc nâng cao, phân trang dữ liệu |
| **Database** | **db.json (JSON Store)** | Tự động đọc/ghi dữ liệu thời gian thực từ Next.js mà không cần phụ thuộc json-server rời rạc |

---

## 📁 Cấu Trúc Thư Mục Dự Án (Gộp Chung 1 Thư Mục Duy Nhất)

```plaintext
nhaccu1/
├── package.json                   # Script gốc & Dependencies dùng chung (Angular + Next.js)
├── README.md                      # Tài liệu hướng dẫn toàn diện
├── angular.json                   # Cấu hình Angular Build & Dev Server
├── next.config.mjs                # Cấu hình Next.js App Router & CORS
├── tsconfig.json                  # Cấu hình TypeScript gốc & path alias @/
├── tsconfig.app.json              # Cấu hình TypeScript cho Angular
├── db.json                        # Cơ sở dữ liệu 48+ sản phẩm, danh mục, bài viết, đơn hàng
├── public/                        # Tài nguyên tĩnh dùng chung (images, favicon, icons)
│   └── images/                    # Ảnh sản phẩm, banner, bài viết, showroom
│
├── app/                           # 🟢 NEXT.JS APP ROUTER (Data & REST API - Port 3000)
│   ├── api/
│   │   ├── products/              # GET (lọc, tìm kiếm, phân trang), POST thêm mới
│   │   │   └── [slug]/            # GET chi tiết + liên quan, PUT cập nhật, DELETE xóa
│   │   ├── categories/            # GET danh mục kèm số lượng, POST tạo danh mục
│   │   │   └── [id]/              # DELETE xóa danh mục
│   │   ├── brands/                # GET danh sách thương hiệu đối tác
│   │   ├── articles/              # GET danh sách bài viết blog
│   │   │   └── [slug]/            # GET bài viết chi tiết + liên quan
│   │   ├── banners/               # GET banner quảng cáo slider
│   │   ├── orders/                # GET đơn hàng (Admin), POST đặt hàng mới
│   │   ├── auth/
│   │   │   ├── login/             # POST xác thực đăng nhập
│   │   │   └── register/          # POST đăng ký tài khoản khách hàng
│   │   └── stats/                 # GET thống kê báo cáo Dashboard Quản trị
│   ├── layout.js                  # Layout máy chủ API
│   └── page.js                    # Trang tài liệu API trực quan tại http://localhost:3000
│
├── lib/                           # MODULES TIỆN ÍCH CHO NEXT.JS
│   ├── db.js                      # Đọc/ghi dữ liệu thời gian thực từ db.json
│   └── cors.js                    # Cấu hình CORS header cho Angular
│
└── src/                           # 🔴 ANGULAR 22 FRONTEND (Port 4200)
    ├── app/
    │   ├── components/
    │   │   ├── header/            # Thanh điều hướng, tìm kiếm, giỏ hàng, menu tài khoản
    │   │   └── footer/            # Chân trang, liên kết showroom, bảo hành
    │   ├── pages/
    │   │   ├── home/              # Trang chủ: Banner, Danh mục, Tab sản phẩm, Ưu đãi
    │   │   ├── products/          # Cửa hàng: Bộ lọc đa năng (danh mục, giá, hãng), Grid/List
    │   │   ├── product-detail/    # Chi tiết nhạc cụ: Gallery ảnh, Thông số specs, Đặt hàng
    │   │   ├── cart/              # Giỏ hàng: Tăng/giảm số lượng, Xóa món, Mã voucher
    │   │   ├── checkout/          # Thanh toán: Form giao hàng, COD / VietQR / MoMo
    │   │   ├── articles/          # Blog tin tức cẩm nang
    │   │   ├── article-detail/    # Chi tiết bài viết cẩm nang
    │   │   ├── about/             # Giới thiệu câu chuyện thương hiệu Harmonia
    │   │   ├── contact/           # Liên hệ showroom & gửi phản hồi
    │   │   ├── auth/              # Đăng nhập, Đăng ký, Quên mật khẩu, Đổi mật khẩu
    │   │   └── admin/             # Phân hệ quản trị (Dashboard, Quản lý sản phẩm, Danh mục)
    │   ├── models/                # TypeScript interfaces & types (Product, Category, Order, User,...)
    │   ├── services/              # Angular Services kết nối Next.js API qua HttpClient
    │   ├── app.routes.ts          # Định tuyến Lazy Loading
    │   ├── app.config.ts          # Cấu hình HttpClient withFetch & Scrolling
    │   └── app.ts                 # Root Component
    ├── index.html                 # Font Awesome 6, Google Fonts & Tailwind CSS
    ├── main.ts                    # Bootstrap Angular Standalone
    └── styles.css                 # Base styles & Custom Scrollbar
```

---

## 🚀 Hướng Dẫn Cài Đặt & Chạy Ứng Dụng

### 1. Khởi chạy cả Hệ thống cùng lúc (Khuyên dùng)
Tại thư mục `nhaccu1/`, mở terminal và chạy:
```bash
npm run dev
```
> Lệnh này sử dụng `concurrently` để đồng thời khởi chạy:
> - **Next.js Data API** trên cổng `http://localhost:3000`
> - **Angular Web App** trên cổng `http://localhost:4200`

### 2. Khởi chạy riêng từng phân hệ
- **Chỉ chạy Next.js Data API (Port 3000):**
  ```bash
  npm run api
  ```
  *Truy cập `http://localhost:3000` trên trình duyệt để xem tài liệu API và test endpoints.*

- **Chỉ chạy Angular Frontend (Port 4200):**
  ```bash
  npm run web
  ```
  *Truy cập `http://localhost:4200` trên trình duyệt để trải nghiệm website.*

### 3. Build Production
```bash
npm run build
```
Lệnh sẽ tự động biên dịch tối ưu cả **Next.js API** (`.next`) và **Angular** (`dist/frontend`). Hoặc chạy riêng:
- `npm run build:api`: Build Next.js
- `npm run build:web`: Build Angular Frontend

---

## 🔌 Tài Liệu Chi Tiết Next.js REST API

Tất cả các API đều hỗ trợ CORS đầy đủ cho các client gọi từ cổng khác.

### 1. Sản Phẩm (Products)
- **`GET /api/products`**: Lấy danh sách sản phẩm.
  - Các tham số query hỗ trợ:
    - `category`: Lọc theo slug danh mục (`guitar`, `piano`, `trong`, `ken-flute`, `violin`).
    - `brand`: Lọc theo tên thương hiệu (`Fender`, `Yamaha`, `Gibson`, `Roland`, `Steinway & Sons`,...).
    - `search`: Tìm kiếm từ khóa theo tên hoặc mô tả sản phẩm.
    - `minPrice` & `maxPrice`: Lọc theo khoảng giá VNĐ.
    - `inStock`: `true` để chỉ lấy sản phẩm còn hàng.
    - `sort`: `price-asc`, `price-desc`, `name-asc`, `rating`, `newest`.
    - `page`: Số trang (mặc định 1).
    - `limit`: Số sản phẩm trên mỗi trang (mặc định 12).
- **`GET /api/products/[slug]`**: Chi tiết sản phẩm theo `slug` hoặc `id`, trả về thông tin chi tiết kèm danh sách sản phẩm tương tự.
- **`POST /api/products`**: Thêm sản phẩm mới vào `db.json` (phục vụ chức năng Admin).
- **`PUT /api/products/[slug]`**: Cập nhật thông tin sản phẩm.
- **`DELETE /api/products/[slug]`**: Xóa sản phẩm khỏi cơ sở dữ liệu.

### 2. Danh Mục (Categories)
- **`GET /api/categories`**: Danh sách danh mục nhạc cụ kèm số lượng sản phẩm thực tế của từng mục.
- **`POST /api/categories`**: Tạo thêm danh mục mới.
- **`DELETE /api/categories/[id]`**: Xóa danh mục.

### 3. Thương Hiệu (Brands)
- **`GET /api/brands`**: Danh sách thương hiệu nhạc cụ đối tác (Fender, Gibson, Yamaha, Roland, Steinway,...).

### 4. Bài Viết (Articles)
- **`GET /api/articles`**: Danh sách bài viết kiến thức và cẩm nang nhạc cụ.
- **`GET /api/articles/[slug]`**: Nội dung bài viết chi tiết và các bài viết liên quan.

### 5. Đơn Hàng (Orders)
- **`GET /api/orders`**: Danh sách đơn hàng phục vụ phân hệ quản trị.
- **`POST /api/orders`**: Đặt hàng mới (tạo mã vận đơn tự động dạng `ORD-XXXXXX`, tính phí vận chuyển và lưu thông tin vào `db.json`).

### 6. Xác Thực (Authentication)
- **`POST /api/auth/login`**: Đăng nhập với email và mật khẩu.
- **`POST /api/auth/register`**: Đăng ký tài khoản người dùng mới.

### 7. Thống Kê (Dashboard Stats)
- **`GET /api/stats`**: Báo cáo tổng doanh thu, tổng số đơn hàng, số sản phẩm trong kho và danh sách đơn hàng gần đây.

---

## 🎨 Các Tính Năng Frontend Angular

### 1. Phân hệ Cửa Hàng (Storefront)
- **Trang chủ (`/`)**:
  - Banner Hero nổi bật kèm hiệu ứng ánh sáng ambient cao cấp.
  - Bộ 6 danh mục nhạc cụ trực quan.
  - Tabs phân loại sản phẩm nhanh (Tất cả, Guitar, Piano, Kèn/Flute, Trống, Violin).
  - Khối ưu đãi giảm giá và chính sách cam kết tiêu chuẩn vàng.
  - Cẩm nang bài viết mới nhất.
- **Trang sản phẩm (`/san-pham`)**:
  - Bộ lọc đa tiêu chí: Danh mục, Thương hiệu, Khoảng giá (có các nút chọn nhanh), Checkbox chỉ hiện hàng có sẵn.
  - Tìm kiếm sản phẩm theo tên theo thời gian thực.
  - Sắp xếp linh hoạt (Giá tăng/giảm, tên A-Z, đánh giá cao nhất).
  - Chuyển đổi hiển thị dạng Lưới (Grid) hoặc Danh sách (List).
  - Phân trang đầy đủ.
- **Trang chi tiết (`/san-pham/:slug`)**:
  - Trình xem ảnh chính kèm danh sách thumbnail ảnh gallery.
  - Bảng thông số kỹ thuật (Specs) chi tiết.
  - Tùy chỉnh số lượng đặt mua, nút "Thêm Vào Giỏ Hàng" và "Mua Ngay".
  - Danh sách nhạc cụ liên quan cùng loại.
- **Giỏ hàng (`/gio-hang`)**:
  - Quản lý sản phẩm bằng Angular Signals, tự động đồng bộ `localStorage`.
  - Tăng/giảm số lượng hoặc xóa từng món.
  - Áp dụng mã ưu đãi voucher và tự động cập nhật số tiền chiết khấu.
- **Thanh toán (`/thanh-toan`)**:
  - Form nhập thông tin giao hàng đầy đủ.
  - Chọn phương thức thanh toán: COD, Chuyển khoản ngân hàng VietQR hoặc Ví MoMo/ZaloPay.
  - Thông báo đặt hàng thành công kèm mã vận đơn.
- **Cẩm nang (`/bai-viet`, `/bai-viet/:slug`)**:
  - Xem danh sách bài viết kiến thức, hướng dẫn chọn đàn và bảo quản nhạc cụ.
- **Trang thông tin**:
  - Giới thiệu Harmonia (`/gioi-thieu`).
  - Liên hệ & Hệ thống Showroom (`/lien-he`).

### 2. Phân hệ Quản Trị (Admin Panel)
- **Dashboard (`/admin`)**:
  - Báo cáo KPI: Doanh thu, Đơn hàng, Sản phẩm trong kho, Khách hàng thành viên.
  - Bảng danh sách đơn hàng gần đây nhất.
- **Quản lý sản phẩm (`/admin/san-pham`)**:
  - Bảng danh sách toàn bộ sản phẩm trong kho, tìm kiếm nhanh và xóa sản phẩm.
- **Thêm sản phẩm mới (`/admin/san-pham/them`)**:
  - Form thêm nhạc cụ mới với đầy đủ tên, hãng, danh mục, giá, ảnh và mô tả.
- **Quản lý danh mục (`/admin/danh-muc`)**:
  - Danh sách các phân loại nhạc cụ hiện có và form tạo danh mục mới.

---

## 👥 Tài Khoản Thử Nghiệm (Demo Accounts)

Trên trang Đăng Nhập (`/dang-nhap`), đã tích hợp sẵn 2 nút bấm tự động điền thông tin tài khoản demo:

1. **Tài Khoản Quản Trị Viên (Admin)**:
   - **Email:** `admin@musicstore.vn`
   - **Mật khẩu:** `admin123`
   - *Quyền hạn: Có menu truy cập vào trang Quản trị `/admin`.*

2. **Tài Khoản Khách Hàng (Customer)**:
   - **Email:** `minhtriet@gmail.com`
   - **Mật khẩu:** `123456`
   - *Quyền hạn: Khách hàng mua sắm thông thường.*

---

## 🎟️ Mã Ưu Đãi Voucher Hỗ Trợ

Khi vào trang **Giỏ hàng (`/gio-hang`)**, bạn có thể nhập các mã sau để kiểm tra tính năng giảm giá:
- `HARMONIA10`: Giảm ngay 10% trên tổng giá trị đơn hàng.
- `FREESHIP`: Miễn phí 100% cước vận chuyển toàn quốc.
- `VIP500`: Giảm trực tiếp 500.000 ₫ vào đơn hàng.
