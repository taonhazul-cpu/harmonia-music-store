import { readDb, writeDb } from '@/lib/db';
import { jsonResponse, handleOptions } from '@/lib/cors';
import { verifyOtpCode } from '@/lib/emailOtp';

export async function OPTIONS() {
  return handleOptions();
}

export async function POST(request) {
  try {
    const { email, code, newPassword } = await request.json();

    if (!email || !email.includes('@')) {
      return jsonResponse({ success: false, error: 'Địa chỉ email không hợp lệ' }, 400);
    }

    if (!code || !String(code).trim()) {
      return jsonResponse({ success: false, error: 'Vui lòng cung cấp mã xác nhận 6 số' }, 400);
    }

    if (!newPassword || newPassword.length < 6) {
      return jsonResponse({ success: false, error: 'Mật khẩu mới phải có ít nhất 6 ký tự' }, 400);
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Xác thực OTP
    const verifyResult = verifyOtpCode(normalizedEmail, code, 'forgot-password');
    if (!verifyResult.valid) {
      return jsonResponse({
        success: false,
        error: verifyResult.error || 'Mã xác nhận không chính xác hoặc đã hết hạn.'
      }, 400);
    }

    const db = readDb();
    if (!Array.isArray(db.users)) db.users = [];

    const userIndex = db.users.findIndex(u => u.email?.toLowerCase() === normalizedEmail);
    if (userIndex === -1) {
      return jsonResponse({ success: false, error: 'Không tìm thấy tài khoản người dùng.' }, 404);
    }

    // Cập nhật mật khẩu mới
    db.users[userIndex].mat_khau = newPassword;
    db.users[userIndex].updated_at = new Date().toISOString();
    writeDb(db);

    return jsonResponse({
      success: true,
      message: 'Đặt lại mật khẩu thành công! Bạn có thể đăng nhập ngay bằng mật khẩu mới.'
    });
  } catch (error) {
    return jsonResponse({ success: false, error: error.message }, 500);
  }
}
