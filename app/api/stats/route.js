import { readDb } from '@/lib/db';
import { jsonResponse, handleOptions } from '@/lib/cors';

export async function OPTIONS() {
  return handleOptions();
}

export async function GET() {
  try {
    const db = readDb();
    const products = db.products || [];
    const orders = db.don_hang || [];
    const users = db.users || [];
    const categories = db.danh_muc || [];

    const totalRevenue = orders.reduce((sum, o) => {
      const amount = Number(o.tong_tien_cuoi_cung ?? o.so_tien_thanh_toan ?? o.tong_tien ?? 0);
      return sum + amount;
    }, 0);

    const recentOrders = orders.slice(0, 6).map(o => {
      const total = Number(o.tong_tien_cuoi_cung ?? o.so_tien_thanh_toan ?? o.tong_tien ?? 0);
      const phone = o.dien_thoai_nguoi_nhan || o.sdt || '';
      const name = o.ten_nguoi_nhan || 'Khách Hàng';
      const status = o.trang_thai === 'delivered' ? 'Đã giao hàng' : (o.trang_thai || 'Chờ xử lý');
      return {
        ...o,
        ma_don_hang: o.ma_don_hang || `ORD-${o.id}`,
        ten_nguoi_nhan: name,
        sdt: phone,
        dien_thoai_nguoi_nhan: phone,
        tong_tien: total,
        tong_tien_cuoi_cung: total,
        phuong_thuc_thanh_toan: (o.phuong_thuc_thanh_toan || 'COD').toUpperCase(),
        trang_thai: status
      };
    });

    return jsonResponse({
      success: true,
      stats: {
        totalProducts: products.length,
        totalOrders: orders.length,
        totalUsers: users.length,
        totalCategories: categories.length,
        totalRevenue: totalRevenue,
        recentOrders
      }
    });
  } catch (error) {
    return jsonResponse({ success: false, error: error.message }, 500);
  }
}
