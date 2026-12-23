import { readDb, writeDb } from '@/lib/db';
import { jsonResponse, handleOptions } from '@/lib/cors';

export async function OPTIONS() {
  return handleOptions();
}

function normalizeUser(u) {
  if (!u) return null;
  const isAdmin = u.vai_tro === 1 || u.role === 'admin';
  return {
    id: u.id,
    email: u.email || '',
    fullName: u.ho_ten || u.fullName || '',
    phone: u.dien_thoai || u.phone || '',
    address: u.dia_chi || u.address || '',
    gender: u.gioi_tinh || u.gender || 'nam',
    avatar: u.avatar || u.hinh_anh || '',
    status: u.trang_thai || u.status || 'active',
    role: isAdmin ? 'admin' : 'customer',
    isAdmin: isAdmin,
    createdAt: u.created_at || u.createdAt || '',
  };
}

export async function GET(request, { params }) {
  try {
    const { id } = await params;
    const db = readDb();
    const user = (db.users || []).find(u => String(u.id) === String(id));

    if (!user) {
      return jsonResponse({ success: false, error: 'Người dùng không tồn tại' }, 404);
    }

    return jsonResponse({
      success: true,
      user: normalizeUser(user)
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

    if (!Array.isArray(db.users)) db.users = [];
    const index = db.users.findIndex(u => String(u.id) === String(id));

    if (index === -1) {
      return jsonResponse({ success: false, error: 'Người dùng không tồn tại' }, 404);
    }

    const current = db.users[index];

    // Determine role / vai_tro
    let vaiTro = current.vai_tro;
    if (body.role !== undefined) {
      vaiTro = (body.role === 'admin' || body.role === 1 || body.isAdmin === true) ? 1 : 0;
    } else if (body.vai_tro !== undefined) {
      vaiTro = Number(body.vai_tro);
    }

    // Check email uniqueness if email changed
    if (body.email && body.email.trim().toLowerCase() !== current.email?.toLowerCase()) {
      const newEmail = body.email.trim().toLowerCase();
      const emailTaken = db.users.some(u => String(u.id) !== String(id) && u.email?.toLowerCase() === newEmail);
      if (emailTaken) {
        return jsonResponse({ success: false, error: 'Địa chỉ Email này đã được sử dụng bởi người dùng khác' }, 409);
      }
    }

    const updatedUser = {
      ...current,
      email: body.email ? body.email.trim().toLowerCase() : current.email,
      ho_ten: body.fullName ?? body.ho_ten ?? current.ho_ten,
      dien_thoai: body.phone ?? body.dien_thoai ?? current.dien_thoai,
      dia_chi: body.address ?? body.dia_chi ?? current.dia_chi,
      gioi_tinh: body.gender ?? body.gioi_tinh ?? current.gioi_tinh ?? 'nam',
      avatar: body.avatar ?? current.avatar ?? '',
      trang_thai: body.status ?? body.trang_thai ?? current.trang_thai ?? 'active',
      vai_tro: vaiTro,
      updated_at: new Date().toISOString()
    };

    // If password update requested
    if (body.password) {
      updatedUser.mat_khau = body.password;
    }

    db.users[index] = updatedUser;
    writeDb(db);

    return jsonResponse({
      success: true,
      message: 'Cập nhật thông tin thành công',
      user: normalizeUser(updatedUser)
    });
  } catch (error) {
    return jsonResponse({ success: false, error: error.message }, 500);
  }
}

export async function DELETE(request, { params }) {
  try {
    const { id } = await params;
    const db = readDb();

    if (!Array.isArray(db.users)) db.users = [];
    const index = db.users.findIndex(u => String(u.id) === String(id));

    if (index === -1) {
      return jsonResponse({ success: false, error: 'Người dùng không tồn tại' }, 404);
    }

    const removed = db.users.splice(index, 1)[0];
    writeDb(db);

    return jsonResponse({
      success: true,
      message: `Đã xóa người dùng: ${removed.ho_ten || removed.email}`
    });
  } catch (error) {
    return jsonResponse({ success: false, error: error.message }, 500);
  }
}
