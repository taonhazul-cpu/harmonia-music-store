import { readDb } from '@/lib/db';
import { jsonResponse, handleOptions } from '@/lib/cors';
import { generateAndSaveOtp } from '@/lib/emailOtp';

export async function OPTIONS() {
  return handleOptions();
}

export async function POST(request) {
  try {
    const { email } = await request.json();

    if (!email || !email.includes('@')) {
      return jsonResponse({ success: false, error: 'Vui lòng nhập địa chỉ email hợp lệ' }, 400);
    }

    const db = readDb();
    const users = Array.isArray(db.users) ? db.users : [];
    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = users.find(u => u.email?.toLowerCase() === normalizedEmail);
    if (!existingUser) {
      return jsonResponse({
        success: false,
        error: 'Địa chỉ email này chưa được đăng ký trong hệ thống Harmonia.'
      }, 404);
    }

    const otpData = generateAndSaveOtp(normalizedEmail, 'forgot-password', {
      userId: existingUser.id,
      fullName: existingUser.ho_ten
    });

    return jsonResponse({
      success: true,
      message: `Mã xác thực đặt lại mật khẩu đã được gửi tới email ${normalizedEmail}`,
      email: normalizedEmail,
      code: otpData.code,
      preview: otpData.preview,
      expiresAt: otpData.expiresAt
    });
  } catch (error) {
    return jsonResponse({ success: false, error: error.message }, 500);
  }
}
