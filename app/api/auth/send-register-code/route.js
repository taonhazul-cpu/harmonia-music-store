import { readDb } from '@/lib/db';
import { jsonResponse, handleOptions } from '@/lib/cors';
import { generateAndSaveOtp } from '@/lib/emailOtp';

export async function OPTIONS() {
  return handleOptions();
}

export async function POST(request) {
  try {
    const { email, fullName } = await request.json();

    if (!email || !email.includes('@')) {
      return jsonResponse({ success: false, error: 'Địa chỉ email không hợp lệ' }, 400);
    }

    if (!fullName || !fullName.trim()) {
      return jsonResponse({ success: false, error: 'Vui lòng nhập họ và tên' }, 400);
    }

    const db = readDb();
    if (Array.isArray(db.users)) {
      const existing = db.users.find(u => u.email?.toLowerCase() === email.trim().toLowerCase());
      if (existing) {
        return jsonResponse({ success: false, error: 'Email này đã được đăng ký tài khoản trước đó. Vui lòng đăng nhập hoặc dùng email khác.' }, 409);
      }
    }

    const otpData = generateAndSaveOtp(email, 'register', { fullName });

    return jsonResponse({
      success: true,
      message: `Mã xác nhận đăng ký đã được gửi đến email ${email}`,
      email: email.trim().toLowerCase(),
      code: otpData.code,
      preview: otpData.preview,
      expiresAt: otpData.expiresAt
    });
  } catch (error) {
    return jsonResponse({ success: false, error: error.message }, 500);
  }
}
