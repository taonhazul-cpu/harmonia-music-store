import { readDb, writeDb } from '@/lib/db';
import { jsonResponse, handleOptions } from '@/lib/cors';

export async function OPTIONS() {
  return handleOptions();
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const token = searchParams.get('token');

    if (!token) {
      return jsonResponse({
        success: false,
        message: 'Thiếu mã xác thực (Token không hợp lệ)'
      }, 400);
    }

    const db = readDb();
    if (!Array.isArray(db.users)) db.users = [];

    const user = db.users.find(u => u.verificationToken === token);

    if (!user) {
      return jsonResponse({
        success: false,
        message: 'Mã xác thực không hợp lệ hoặc tài khoản đã được kích hoạt trước đó'
      }, 400);
    }

    // Kích hoạt tài khoản thành công
    user.isVerified = true;
    user.trang_thai = 'active';
    user.email_verified_at = new Date().toISOString();
    delete user.verificationToken;

    writeDb(db);

    const jwtToken = `jwt-harmonia-${user.id}-${Date.now()}`;
    const roleName = user.vai_tro === 1 ? 'admin' : 'customer';

    return jsonResponse({
      success: true,
      message: 'Tài khoản của bạn đã được kích hoạt thành công!',
      token: jwtToken,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.ho_ten,
        username: user.ho_ten,
        phone: user.dien_thoai || '',
        avatar: user.avatar || '',
        role: roleName,
        isAdmin: user.vai_tro === 1
      }
    }, 200);
  } catch (error) {
    console.error('[Verify Email API Error]', error);
    return jsonResponse({
      success: false,
      message: 'Lỗi máy chủ khi xác thực email: ' + error.message
    }, 500);
  }
}

export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}));
    const token = body.token;

    if (!token) {
      return jsonResponse({
        success: false,
        message: 'Thiếu mã xác thực token'
      }, 400);
    }

    const db = readDb();
    if (!Array.isArray(db.users)) db.users = [];

    const user = db.users.find(u => u.verificationToken === token);

    if (!user) {
      return jsonResponse({
        success: false,
        message: 'Mã xác thực không hợp lệ hoặc tài khoản đã được kích hoạt trước đó'
      }, 400);
    }

    user.isVerified = true;
    user.trang_thai = 'active';
    user.email_verified_at = new Date().toISOString();
    delete user.verificationToken;

    writeDb(db);

    const jwtToken = `jwt-harmonia-${user.id}-${Date.now()}`;
    const roleName = user.vai_tro === 1 ? 'admin' : 'customer';

    return jsonResponse({
      success: true,
      message: 'Tài khoản của bạn đã được kích hoạt thành công!',
      token: jwtToken,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.ho_ten,
        username: user.ho_ten,
        phone: user.dien_thoai || '',
        avatar: user.avatar || '',
        role: roleName,
        isAdmin: user.vai_tro === 1
      }
    }, 200);
  } catch (error) {
    console.error('[Verify Email API Error]', error);
    return jsonResponse({
      success: false,
      message: 'Lỗi máy chủ khi xác thực email: ' + error.message
    }, 500);
  }
}
