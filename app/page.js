export default function BackendStatusPage() {
  const endpoints = [
    { method: 'GET', path: '/api/products', desc: 'Danh sách sản phẩm (hỗ trợ lọc: category, brand, search, minPrice, maxPrice, sort, page, limit)' },
    { method: 'GET', path: '/api/products/[slug]', desc: 'Chi tiết sản phẩm theo slug hoặc ID kèm sản phẩm tương tự' },
    { method: 'POST', path: '/api/products', desc: 'Thêm sản phẩm mới (dành cho Admin)' },
    { method: 'PUT', path: '/api/products/[slug]', desc: 'Cập nhật thông tin sản phẩm' },
    { method: 'DELETE', path: '/api/products/[slug]', desc: 'Xóa sản phẩm theo ID/slug' },
    { method: 'GET', path: '/api/categories', desc: 'Danh mục nhạc cụ kèm số lượng sản phẩm' },
    { method: 'POST', path: '/api/categories', desc: 'Tạo danh mục mới' },
    { method: 'DELETE', path: '/api/categories/[id]', desc: 'Xóa danh mục' },
    { method: 'GET', path: '/api/brands', desc: 'Danh sách thương hiệu đối tác' },
    { method: 'GET', path: '/api/articles', desc: 'Danh sách bài viết tin tức & cẩm nang' },
    { method: 'GET', path: '/api/articles/[slug]', desc: 'Chi tiết bài viết và bài liên quan' },
    { method: 'GET', path: '/api/banners', desc: 'Danh sách banner slider khuyến mãi' },
    { method: 'GET', path: '/api/orders', desc: 'Danh sách đơn hàng (Admin)' },
    { method: 'POST', path: '/api/orders', desc: 'Đặt hàng mới (Checkout)' },
    { method: 'POST', path: '/api/auth/login', desc: 'Xác thực đăng nhập (Admin & Khách hàng)' },
    { method: 'POST', path: '/api/auth/register', desc: 'Đăng ký tài khoản người dùng mới' },
    { method: 'GET', path: '/api/stats', desc: 'Báo cáo số liệu thống kê Dashboard Admin' },
  ];

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '40px 20px' }}>
      <header style={{ borderBottom: '1px solid #334155', paddingBottom: '24px', marginBottom: '32px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span style={{ fontSize: '32px' }}>🎵</span>
          <div>
            <h1 style={{ margin: 0, fontSize: '26px', color: '#f59e0b', fontWeight: 'bold' }}>
              Harmonia Music Store - Next.js Backend API
            </h1>
            <p style={{ margin: '6px 0 0', color: '#94a3b8', fontSize: '15px' }}>
              Máy chủ API cung cấp dữ liệu cho ứng dụng Frontend Angular (chạy song song tại cổng 4200)
            </p>
          </div>
        </div>
      </header>

      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px', marginBottom: '36px' }}>
        <div style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '12px', padding: '20px' }}>
          <div style={{ fontSize: '13px', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Trạng Thái Máy Chủ</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '8px' }}>
            <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#10b981', display: 'inline-block' }}></span>
            <span style={{ fontSize: '18px', fontWeight: '600', color: '#10b981' }}>Đang Hoạt Động (Online)</span>
          </div>
          <p style={{ margin: '8px 0 0', fontSize: '13px', color: '#cbd5e1' }}>Cổng dịch vụ: <code>http://localhost:3000</code></p>
        </div>

        <div style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '12px', padding: '20px' }}>
          <div style={{ fontSize: '13px', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Frontend Angular</div>
          <div style={{ fontSize: '18px', fontWeight: '600', color: '#38bdf8', marginTop: '8px' }}>
            <a href="http://localhost:4200" target="_blank" rel="noreferrer" style={{ color: '#38bdf8', textDecoration: 'none' }}>
              http://localhost:4200 ↗
            </a>
          </div>
          <p style={{ margin: '8px 0 0', fontSize: '13px', color: '#cbd5e1' }}>CORS tự động mở cho các cổng local</p>
        </div>

        <div style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '12px', padding: '20px' }}>
          <div style={{ fontSize: '13px', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Cơ sở dữ liệu</div>
          <div style={{ fontSize: '18px', fontWeight: '600', color: '#fbbf24', marginTop: '8px' }}>db.json (Tự Động Đồng Bộ)</div>
          <p style={{ margin: '8px 0 0', fontSize: '13px', color: '#cbd5e1' }}>Lưu trữ 48+ sản phẩm, danh mục, bài viết & đơn hàng</p>
        </div>
      </section>

      <section>
        <h2 style={{ fontSize: '20px', marginBottom: '16px', color: '#e2e8f0' }}>Danh Sách Các Endpoint API:</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {endpoints.map((ep, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '14px', background: '#1e293b', border: '1px solid #334155', borderRadius: '8px', padding: '12px 16px' }}>
              <span style={{
                background: ep.method === 'GET' ? '#0284c7' : ep.method === 'POST' ? '#059669' : ep.method === 'PUT' ? '#d97706' : '#dc2626',
                color: '#fff',
                fontSize: '11px',
                fontWeight: 'bold',
                padding: '3px 8px',
                borderRadius: '4px',
                minWidth: '55px',
                textAlign: 'center'
              }}>
                {ep.method}
              </span>
              <a href={ep.method === 'GET' && !ep.path.includes('[') ? ep.path : '#'} target="_blank" rel="noreferrer" style={{ fontFamily: 'monospace', color: '#fbbf24', fontSize: '14px', textDecoration: 'none', minWidth: '220px' }}>
                {ep.path}
              </a>
              <span style={{ color: '#94a3b8', fontSize: '13px' }}>{ep.desc}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
