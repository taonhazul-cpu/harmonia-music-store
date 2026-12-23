import { readDb, writeDb, normalizeCategory } from '@/lib/db';
import { jsonResponse, handleOptions } from '@/lib/cors';

export async function OPTIONS() {
  return handleOptions();
}

export async function GET() {
  try {
    const db = readDb();
    const categories = (db.danh_muc || []).map(normalizeCategory);

    // Calculate product counts per category
    const products = db.products || [];
    const categoriesWithCount = categories.map(cat => {
      const count = cat.id === 'all' || !cat.slug
        ? products.length
        : products.filter(p => p.slug_danh_muc === cat.slug || p.danh_muc?.toLowerCase().includes(cat.name.toLowerCase())).length;
      return {
        ...cat,
        productCount: count
      };
    });

    return jsonResponse({
      success: true,
      categories: categoriesWithCount
    });
  } catch (error) {
    return jsonResponse({ success: false, error: error.message }, 500);
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const db = readDb();

    const slug = body.slug || body.name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[đĐ]/g, 'd')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');

    const newId = (db.danh_muc.length > 0 ? Math.max(...db.danh_muc.filter(c => typeof c.id === 'number').map(c => c.id), 0) : 0) + 1;

    const newCat = {
      id: newId,
      ten: body.name || body.ten,
      bieu_tuong: body.icon || body.bieu_tuong || 'fa-guitar',
      slug: slug
    };

    db.danh_muc.push(newCat);
    writeDb(db);

    return jsonResponse({
      success: true,
      message: 'Thêm danh mục thành công',
      category: normalizeCategory(newCat)
    }, 201);
  } catch (error) {
    return jsonResponse({ success: false, error: error.message }, 500);
  }
}
