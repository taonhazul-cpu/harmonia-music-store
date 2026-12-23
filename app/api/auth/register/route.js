import crypto from 'crypto';
import { readDb, writeDb } from '@/lib/db';
import { jsonResponse, handleOptions } from '@/lib/cors';
import { sendVerificationEmail } from '@/lib/sendEmail';

export async function OPTIONS() {
  return handleOptions();
}

export async function POST(request) {
  try {
    const body = await request.json();
    const fullName = body.fullName || body.username || body.ho_ten || '';
    const email = body.email ? body.email.trim().toLowerCase() : '';
    const password = body.password || body.mat_khau || '';
    const confirmPassword = body.confirmPassword || '';
    const phone = body.phone || body.dien_thoai || '';

    // 1. Kiểm tra dữ liệu đầu vào bắt buộc
    if (!fullName || !email || !password) {
      return jsonResponse({
        success: false,
        error: 'Vui lòng cung cấp đầy đủ họ tên, email và mật khẩu (Mã lỗi 400)'
      }, 400);
    }

    if (confirmPassword && password !== confirmPassword) {
      return jsonResponse({
        success: false,
        error: 'Mật khẩu xác nhận không trùng khớp (Mã lỗi 400)'
      }, 400);
    }

    if (password.length < 6) {
      return jsonResponse({
        success: false,
        error: 'Mật khẩu phải chứa ít nhất 6 ký tự'
      }, 400);
    }

    const db = readDb();
    if (!Array.isArray(db.users)) db.users = [];

    // 2. Kiểm tra trùng lặp email
    const existing = db.users.find(u => u.email?.toLowerCase() === email);
    if (existing) {
      return jsonResponse({
        success: false,
        error: 'Địa chỉ Email này đã được đăng ký trên hệ thống'
      }, 409);
    }

    // 3. Tạo verificationToken bảo mật ngẫu nhiên (Chuẩn UserManageApp)
    const verificationToken = crypto.randomBytes(32).toString('hex');

    const newId = (db.users.length > 0 ? Math.max(...db.users.map(u => Number(u.id) || 0)) : 0) + 1;
    const newUser = {
      id: newId,
      email: email,
      dien_thoai: phone,
      mat_khau: password,
      ho_ten: fullName,
      trang_thai: 'pending_verification',
      isVerified: false,
      verificationToken: verificationToken,
      vai_tro: 0,
      gioi_tinh: 'nam',
      dia_chi: '',
      avatar: '',
      created_at: new Date().toISOString()
    };

    db.users.push(newUser);
    writeDb(db);

    // 4. Gửi email xác thực kích hoạt qua Transporter (Ethereal test hoặc SMTP)
    const origin = request.headers.get('origin') || request.headers.get('referer') || '';
    const frontendHost = origin.replace(/\/$/, '') || 'http://localhost:4200';
    const verifyUrl = `${frontendHost}/xac-thuc-email?token=${verificationToken}`;

    let previewUrl = null;
    try {
      const mailRes = await sendVerificationEmail(newUser.email, newUser.ho_ten, verificationToken, request);
      previewUrl = mailRes?.previewUrl || null;
    } catch (mailErr) {
      console.error('[Register] Gặp lỗi khi gửi email xác thực:', mailErr.message);
    }

    return jsonResponse({
      success: true,
      message: 'Đăng ký tài khoản thành công! Vui lòng kích hoạt tài khoản để tiếp tục.',
      data: {
        id: newUser.id,
        fullName: newUser.ho_ten,
        username: newUser.ho_ten,
        email: newUser.email,
        role: 'customer',
        verificationToken,
        verifyUrl,
        previewUrl
      }
    }, 201);
  } catch (error) {
    console.error('[Register Error]', error);
    return jsonResponse({
      success: false,
      error: 'Lỗi máy chủ nội bộ trong quá trình đăng ký: ' + error.message
    }, 500);
  }
}
