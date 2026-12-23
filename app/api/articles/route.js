import { readDb } from '@/lib/db';
import { jsonResponse, handleOptions } from '@/lib/cors';

export async function OPTIONS() {
  return handleOptions();
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const featured = searchParams.get('featured');

    const db = readDb();
    const rawArticles = db.bai_viet || [];
    const rawCats = db.danh_muc_bai_viet || [];
    const catMap = new Map(rawCats.map(c => [c.id, c.ten]));

    const authors = [
      'Nhạc Sĩ Minh Triết',
      'Chuyên Gia Guitar Hoàng Long',
      'Nghệ Sĩ Piano Đỗ Hải',
      'Giảng Viên Thanh Nhạc Mai Chi',
      'Kỹ Thuật Viên Tuấn Vũ',
    ];

    let articles = rawArticles.map((a, idx) => ({
      id: a.id,
      title: a.tieu_de || a.title || '',
      slug: a.slug || '',
      summary: a.mo_ta_ngan || a.summary || '',
      content: a.noi_dung || a.content || '',
      image: a.hinh || a.image || '/images/posts/chon-guitar.jpg',
      date: a.created_at ? new Date(a.created_at).toLocaleDateString('vi-VN') : 'Mới nhất',
      category: catMap.get(a.id_danh_muc) || 'Kiến Thức Nhạc Cụ',
      categoryId: a.id_danh_muc,
      author: authors[idx % authors.length],
      views: 1200 + ((Number(a.id || 1) * 147) % 3500),
      isFeatured: Boolean(a.is_featured),
    }));

    if (category) {
      articles = articles.filter(a => String(a.categoryId) === category || a.category.toLowerCase().includes(category.toLowerCase()));
    }

    if (featured === 'true') {
      articles = articles.filter(a => a.isFeatured);
    }

    return jsonResponse({
      success: true,
      articles,
      categories: rawCats
    });
  } catch (error) {
    return jsonResponse({ success: false, error: error.message }, 500);
  }
}
