import { readDb, writeDb } from '@/lib/db';
import { jsonResponse, handleOptions } from '@/lib/cors';

export async function OPTIONS() {
  return handleOptions();
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const email = searchParams.get('email');
    const phone = searchParams.get('phone');

    const db = readDb();
    let orders = (db.don_hang || []).map(order => {
      const details = (db.chi_tiet_don_hang || []).filter(d => String(d.id_don_hang) === String(order.id));
      const total = Number(order.tong_tien_cuoi_cung ?? order.so_tien_thanh_toan ?? order.tong_tien ?? 0);
      const orderPhone = order.dien_thoai_nguoi_nhan || order.sdt || '';
      const name = order.ten_nguoi_nhan || 'Khách Hàng';
      const status = order.trang_thai === 'delivered' ? 'Đã giao hàng' : (order.trang_thai || 'Chờ xử lý');
      return {
        ...order,
        ma_don_hang: order.ma_don_hang || `ORD-${order.id}`,
        ten_nguoi_nhan: name,
        sdt: orderPhone,
        dien_thoai_nguoi_nhan: orderPhone,
        tong_tien: total,
        tong_tien_cuoi_cung: total,
        phuong_thuc_thanh_toan: (order.phuong_thuc_thanh_toan || 'COD').toUpperCase(),
        trang_thai: status,
        items: details
      };
    });

    if (userId || email || phone) {
      orders = orders.filter(o => {
        if (userId && String(o.id_user) === String(userId)) return true;
        if (email && o.email && o.email.toLowerCase().trim() === email.toLowerCase().trim()) return true;
        if (phone && (o.sdt === phone || o.dien_thoai_nguoi_nhan === phone)) return true;
        return false;
      });
    }

    return jsonResponse({
      success: true,
      orders
    });
  } catch (error) {
    return jsonResponse({ success: false, error: error.message }, 500);
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const db = readDb();

    if (!body.customer || !body.items || body.items.length === 0) {
      return jsonResponse({ success: false, error: 'Thiếu thông tin người nhận hoặc sản phẩm' }, 400);
    }

    const orderId = (db.don_hang.length > 0 ? Math.max(...db.don_hang.map(o => Number(o.id) || 0)) : 1000) + 1;
    const orderCode = `ORD-${Date.now().toString().slice(-6)}`;

    const newOrder = {
      id: orderId,
      id_user: body.userId || body.user_id || body.customer.id || body.customer.userId || null,
      ma_don_hang: orderCode,
      ten_nguoi_nhan: body.customer.fullName || body.customer.name,
      sdt: body.customer.phone,
      email: body.customer.email,
      dia_chi: body.customer.address,
      ghi_chu: body.customer.notes || '',
      phuong_thuc_thanh_toan: body.paymentMethod || 'COD',
      trang_thai: 'Chờ xử lý',
      trang_thai_thanh_toan: body.paymentMethod === 'COD' 
        ? 'Thanh toán tiền mặt khi nhận' 
        : (body.paymentMethod === 'Visa' 
            ? 'Đã thanh toán qua thẻ' 
            : (body.paymentMethod === 'Installment' 
                ? 'Đã duyệt hồ sơ trả góp' 
                : 'Chờ chuyển khoản')),
      tong_tien: Number(body.total || 0),
      tam_tinh: Number(body.subtotal || 0),
      phi_van_chuyen: Number(body.shippingFee || 0),
      giam_gia: Number(body.discount || 0),
      ma_giam_gia: body.couponCode || null,
      ngay_tao: new Date().toISOString(),
      item_count: body.items.length
    };

    if (!Array.isArray(db.don_hang)) db.don_hang = [];
    if (!Array.isArray(db.chi_tiet_don_hang)) db.chi_tiet_don_hang = [];

    db.don_hang.unshift(newOrder);

    // Save details
    body.items.forEach((item, idx) => {
      db.chi_tiet_don_hang.push({
        id: (db.chi_tiet_don_hang.length + idx + 1),
        id_don_hang: orderId,
        id_san_pham: item.id,
        ten_san_pham: item.name,
        hinh_anh: item.image,
        gia: Number(item.price),
        so_luong: Number(item.quantity || 1),
        thanh_tien: Number(item.price) * Number(item.quantity || 1)
      });
    });

    writeDb(db);

    return jsonResponse({
      success: true,
      message: 'Đặt hàng thành công!',
      order: {
        ...newOrder,
        items: body.items
      }
    }, 201);
  } catch (error) {
    return jsonResponse({ success: false, error: error.message }, 500);
  }
}
