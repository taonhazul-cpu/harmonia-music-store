import { readDb } from '@/lib/db';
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

export async function GET() {
  try {
    const db = readDb();
    const users = (db.users || []).map(normalizeUser);

    return jsonResponse({
      success: true,
      users
    });
  } catch (error) {
    return jsonResponse({ success: false, error: error.message }, 500);
  }
}
