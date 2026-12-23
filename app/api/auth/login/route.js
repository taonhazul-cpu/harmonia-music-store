import { readDb } from '@/lib/db';
import { jsonResponse, handleOptions } from '@/lib/cors';

export async function OPTIONS() {
  return handleOptions();
}

export async function POST(request) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return jsonResponse({ success: false, error: 'Vui lòng nhập email và mật khẩu' }, 400);
    }

    const db = readDb();
    const users = db.users || [];

    // Find user by email
    const user = users.find(u => u.email?.toLowerCase() === email.trim().toLowerCase());

    if (!user) {
      return jsonResponse({ success: false, error: 'Tài khoản không tồn tại trên hệ thống' }, 401);
    }

    // Demo password check: allow password '123456' or 'admin123' or matching
    // In demo environment we accept password if it matches demo credentials
    const isPasswordValid =
      password === '123456' ||
      password === 'admin123' ||
      password === user.mat_khau;

    if (!isPasswordValid) {
      return jsonResponse({ success: false, error: 'Mật khẩu không chính xác (Thử: 123456 hoặc admin123)' }, 401);
    }

    // Kiểm tra trạng thái kích hoạt tài khoản chuẩn UserManageApp
    if (user.isVerified === false || user.trang_thai === 'pending_verification') {
      return jsonResponse({
        success: false,
        error: 'Tài khoản chưa hoàn tất kích hoạt qua email. Vui lòng kiểm tra hộp thư điện tử của bạn!'
      }, 401);
    }

    const roleName = user.vai_tro === 1 ? 'admin' : 'customer';

    return jsonResponse({
      success: true,
      message: 'Đăng nhập thành công',
      user: {
        id: user.id,
        email: user.email,
        fullName: user.ho_ten,
        phone: user.dien_thoai,
        address: user.dia_chi,
        gender: user.gioi_tinh || user.gender || 'nam',
        avatar: user.avatar || user.hinh_anh || '',
        role: roleName,
        isAdmin: user.vai_tro === 1,
      },
      token: `demo-token-${user.id}-${Date.now()}`
    });
  } catch (error) {
    return jsonResponse({ success: false, error: error.message }, 500);
  }
}
