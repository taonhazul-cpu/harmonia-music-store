import { readDb, writeDb } from '@/lib/db';
import { jsonResponse, handleOptions } from '@/lib/cors';

export async function OPTIONS() {
  return handleOptions();
}

export async function POST(request, { params }) {
  try {
    const { id } = await params;
    const body = await request.json().catch(() => ({}));
    const db = readDb();

    if (!Array.isArray(db.don_hang)) db.don_hang = [];
    const index = db.don_hang.findIndex(o => String(o.id) === String(id) || o.ma_don_hang === id);

    if (index === -1) {
      return jsonResponse({ success: false, error: 'Không tìm thấy đơn hàng' }, 404);
    }

    const current = db.don_hang[index];
    const txnCode = body.transactionCode || body.txnId || `TXN-${Date.now().toString().slice(-6)}`;
    
    const updated = {
      ...current,
      trang_thai_thanh_toan: 'Đã xác nhận chuyển tiền (Chờ đối soát)',
      trang_thai: current.trang_thai === 'Chờ xử lý' ? 'Đang chuẩn bị' : current.trang_thai,
      ma_giao_dich: txnCode,
      thoi_gian_xac_nhan_chuyen_tien: new Date().toISOString(),
      ghi_chu_thanh_toan: body.notes || 'Khách hàng đã quét mã QR và bấm xác nhận chuyển tiền qua ứng dụng.',
      updated_at: new Date().toISOString()
    };

    db.don_hang[index] = updated;
    writeDb(db);

    return jsonResponse({
      success: true,
      message: 'Xác nhận chuyển tiền thành công! Harmonia Store đã tiếp nhận và đang tiến hành kiểm tra để giao hàng sớm nhất.',
      order: updated
    });
  } catch (error) {
    return jsonResponse({ success: false, error: error.message }, 500);
  }
}
