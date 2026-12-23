import { readDb, writeDb, normalizeProduct } from '@/lib/db';
import { jsonResponse, handleOptions } from '@/lib/cors';

export async function OPTIONS() {
  return handleOptions();
}

export async function GET(request, { params }) {
  try {
    const { slug } = await params;
    const db = readDb();
    const products = (db.products || []).map(normalizeProduct);

    const product = products.find(p => p.slug === slug || String(p.id) === slug);
    if (!product) {
      return jsonResponse({ success: false, error: 'Product not found' }, 404);
    }

    const related = products
      .filter(p => p.id !== product.id && (p.categorySlug === product.categorySlug || p.category === product.category))
      .slice(0, 4);

    return jsonResponse({
      success: true,
      product,
      related
    });
  } catch (error) {
    return jsonResponse({ success: false, error: error.message }, 500);
  }
}

export async function PUT(request, { params }) {
  try {
    const { slug } = await params;
    const body = await request.json();
    const db = readDb();

    const index = db.products.findIndex(p => p.slug === slug || String(p.id) === slug);
    if (index === -1) {
      return jsonResponse({ success: false, error: 'Product not found' }, 404);
    }

    const current = db.products[index];
    const tonKho = body.stock !== undefined ? Number(body.stock) : (body.ton_kho !== undefined ? Number(body.ton_kho) : (current.ton_kho ?? 10));
    const conHang = body.inStock !== undefined ? Boolean(body.inStock) : (body.con_hang !== undefined ? Boolean(body.con_hang) : (tonKho > 0));

    const updated = {
      ...current,
      ten: body.name ?? body.ten ?? current.ten,
      danh_muc: body.category ?? body.danh_muc ?? current.danh_muc,
      slug_danh_muc: body.categorySlug ?? body.slug_danh_muc ?? current.slug_danh_muc,
      thuong_hieu: body.brand ?? body.thuong_hieu ?? current.thuong_hieu,
      gia: body.price !== undefined ? Number(body.price) : current.gia,
      gia_cu: body.oldPrice !== undefined ? Number(body.oldPrice) : current.gia_cu,
      giam_gia: body.discount ?? current.giam_gia,
      nhan: body.badge ?? current.nhan,
      hinh_anh: body.image ?? body.hinh_anh ?? current.hinh_anh,
      mo_ta: body.description ?? body.mo_ta ?? current.mo_ta,
      thong_so_ky_thuat: body.specs ?? body.thong_so_ky_thuat ?? current.thong_so_ky_thuat,
      con_hang: conHang,
      ton_kho: tonKho,
    };

    db.products[index] = updated;
    writeDb(db);

    return jsonResponse({
      success: true,
      message: 'Cập nhật sản phẩm thành công',
      product: normalizeProduct(updated)
    });
  } catch (error) {
    return jsonResponse({ success: false, error: error.message }, 500);
  }
}

export async function DELETE(request, { params }) {
  try {
    const { slug } = await params;
    const db = readDb();

    const index = db.products.findIndex(p => p.slug === slug || String(p.id) === slug);
    if (index === -1) {
      return jsonResponse({ success: false, error: 'Product not found' }, 404);
    }

    const deleted = db.products.splice(index, 1)[0];
    writeDb(db);

    return jsonResponse({
      success: true,
      message: 'Đã xóa sản phẩm thành công',
      product: normalizeProduct(deleted)
    });
  } catch (error) {
    return jsonResponse({ success: false, error: error.message }, 500);
  }
}
