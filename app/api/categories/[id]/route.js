import { readDb, writeDb, normalizeCategory } from '@/lib/db';
import { jsonResponse, handleOptions } from '@/lib/cors';

export async function OPTIONS() {
  return handleOptions();
}

export async function DELETE(request, { params }) {
  try {
    const { id } = await params;
    const db = readDb();

    const index = db.danh_muc.findIndex(c => String(c.id) === id || c.slug === id);
    if (index === -1) {
      return jsonResponse({ success: false, error: 'Category not found' }, 404);
    }

    const deleted = db.danh_muc.splice(index, 1)[0];
    writeDb(db);

    return jsonResponse({
      success: true,
      message: 'Đã xóa danh mục thành công',
      category: normalizeCategory(deleted)
    });
  } catch (error) {
    return jsonResponse({ success: false, error: error.message }, 500);
  }
}
