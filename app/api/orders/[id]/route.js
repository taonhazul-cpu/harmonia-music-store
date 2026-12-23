import { readDb, writeDb } from '@/lib/db';
import { jsonResponse, handleOptions } from '@/lib/cors';

export async function OPTIONS() {
  return handleOptions();
}

export async function GET(request, { params }) {
  try {
    const { id } = await params;
    const db = readDb();
    const orders = db.don_hang || [];
    const details = db.chi_tiet_don_hang || [];

    const order = orders.find(o => String(o.id) === String(id) || o.ma_don_hang === id);
    if (!order) {
      return jsonResponse({ success: false, error: 'Không tìm thấy đơn hàng' }, 404);
    }

    const items = details.filter(d => String(d.id_don_hang) === String(order.id));

    return jsonResponse({
      success: true,
      order: {
        ...order,
        items
      }
    });
  } catch (error) {
    return jsonResponse({ success: false, error: error.message }, 500);
  }
}

export async function PUT(request, { params }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const db = readDb();

    if (!Array.isArray(db.don_hang)) db.don_hang = [];
    const index = db.don_hang.findIndex(o => String(o.id) === String(id) || o.ma_don_hang === id);

    if (index === -1) {
      return jsonResponse({ success: false, error: 'Không tìm thấy đơn hàng' }, 404);
    }

    const current = db.don_hang[index];
    const isConfirming = body.confirmPayment || body.action === 'confirm_payment';

    const updated = {
      ...current,
      trang_thai: isConfirming 
        ? (current.trang_thai === 'Chờ xử lý' ? 'Đang chuẩn bị' : current.trang_thai)
        : (body.status ?? body.trang_thai ?? current.trang_thai),
      trang_thai_thanh_toan: isConfirming
        ? 'Đã xác nhận chuyển tiền (Chờ đối soát)'
        : (body.paymentStatus ?? body.trang_thai_thanh_toan ?? current.trang_thai_thanh_toan),
      ghi_chu: body.notes ?? body.ghi_chu ?? current.ghi_chu,
      dia_chi: body.address ?? body.dia_chi ?? current.dia_chi,
      sdt: body.phone ?? body.sdt ?? current.sdt,
      ten_nguoi_nhan: body.fullName ?? body.ten_nguoi_nhan ?? current.ten_nguoi_nhan,
      ma_giao_dich: body.transactionCode ?? current.ma_giao_dich,
      thoi_gian_xac_nhan_chuyen_tien: isConfirming ? new Date().toISOString() : current.thoi_gian_xac_nhan_chuyen_tien,
      updated_at: new Date().toISOString()
    };

    db.don_hang[index] = updated;
    writeDb(db);

    return jsonResponse({
      success: true,
      message: isConfirming 
        ? 'Xác nhận chuyển tiền thành công! Harmonia Store đã tiếp nhận và đang tiến hành xử lý đóng gói.'
        : 'Cập nhật trạng thái đơn hàng thành công',
      order: updated
    });
  } catch (error) {
    return jsonResponse({ success: false, error: error.message }, 500);
  }
}

export async function POST(request, context) {
  return PUT(request, context);
}

export async function DELETE(request, { params }) {
  try {
    const { id } = await params;
    const db = readDb();

    if (!Array.isArray(db.don_hang)) db.don_hang = [];
    const index = db.don_hang.findIndex(o => String(o.id) === String(id) || o.ma_don_hang === id);

    if (index === -1) {
      return jsonResponse({ success: false, error: 'Không tìm thấy đơn hàng' }, 404);
    }

    const targetOrder = db.don_hang[index];
    db.don_hang.splice(index, 1);

    // Also remove order items
    if (Array.isArray(db.chi_tiet_don_hang)) {
      db.chi_tiet_don_hang = db.chi_tiet_don_hang.filter(d => String(d.id_don_hang) !== String(targetOrder.id));
    }

    writeDb(db);

    return jsonResponse({
      success: true,
      message: `Đã xóa đơn hàng ${targetOrder.ma_don_hang || targetOrder.id} thành công`
    });
  } catch (error) {
    return jsonResponse({ success: false, error: error.message }, 500);
  }
}
