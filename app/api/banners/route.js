import { readDb } from '@/lib/db';
import { jsonResponse, handleOptions } from '@/lib/cors';

export async function OPTIONS() {
  return handleOptions();
}

export async function GET() {
  try {
    const db = readDb();
    const banners = (db.banner || []).map(b => ({
      id: b.id,
      title: b.tieu_de || b.title || '',
      subtitle: b.phu_de || b.subtitle || '',
      image: b.hinh_anh || b.image || '/images/banner/hero-guitar.jpg',
      link: b.duong_dan || b.link || '/san-pham',
      active: b.trang_thai ?? true
    }));

    return jsonResponse({
      success: true,
      banners
    });
  } catch (error) {
    return jsonResponse({ success: false, error: error.message }, 500);
  }
}
