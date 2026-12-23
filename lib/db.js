import fs from 'fs';
import path from 'path';

const PRIMARY_DB = path.join(process.cwd(), 'db.json');
const SYNC_PATHS = [
  path.join(process.cwd(), 'db.json'),
  path.resolve(process.cwd(), '..', 'nhaccu', 'db.json'),
  path.resolve(process.cwd(), '..', 'nhaccu-fullstack', 'backend', 'db.json'),
];

export function readDb() {
  for (const p of [PRIMARY_DB, ...SYNC_PATHS]) {
    try {
      if (fs.existsSync(p)) {
        const raw = fs.readFileSync(p, 'utf-8');
        return JSON.parse(raw);
      }
    } catch (err) {
      // Continue to next path
    }
  }

  console.error('Error: Could not find db.json at any path');
  return {
    products: [],
    danh_muc: [],
    thuong_hieu: [],
    bai_viet: [],
    danh_muc_bai_viet: [],
    banner: [],
    users: [],
    don_hang: [],
    chi_tiet_don_hang: [],
    phieu_giam_gia: []
  };
}

export function writeDb(data) {
  let success = false;
  const jsonStr = JSON.stringify(data, null, 2);
  for (const p of SYNC_PATHS) {
    try {
      if (fs.existsSync(path.dirname(p))) {
        fs.writeFileSync(p, jsonStr, 'utf-8');
        success = true;
      }
    } catch (err) {
      console.error(`Error writing to ${p}:`, err);
    }
  }
  return success;
}

export function normalizeProduct(p) {
  if (!p) return null;
  const tonKho = p.ton_kho !== undefined ? Number(p.ton_kho) : (p.stock !== undefined ? Number(p.stock) : (p.con_hang === false ? 0 : 10));
  const conHang = p.con_hang !== undefined ? Boolean(p.con_hang) : (tonKho > 0);
  return {
    id: p.id,
    name: p.ten || p.name || '',
    slug: p.slug || '',
    category: p.danh_muc || p.category || '',
    categorySlug: p.slug_danh_muc || p.categorySlug || '',
    brand: p.thuong_hieu || p.brand || '',
    price: Number(p.gia ?? p.price ?? 0),
    oldPrice: p.gia_cu ?? p.oldPrice ?? null,
    discount: p.giam_gia || p.discount || null,
    badge: p.nhan || p.badge || null,
    rating: Number(p.danh_gia ?? p.rating ?? 5.0),
    reviews: Number(p.luot_danh_gia ?? p.reviews ?? 0),
    image: p.hinh_anh || p.image || '/images/products/yamaha-c40-classic.jpg',
    gallery: Array.isArray(p.gallery) && p.gallery.length > 0
      ? p.gallery
      : [p.hinh_anh || p.image || '/images/products/yamaha-c40-classic.jpg'],
    description: p.mo_ta || p.description || '',
    specs: p.thong_so_ky_thuat || p.specs || {},
    inStock: conHang,
    stock: tonKho,
    sold: p.da_ban || p.sold || Math.floor(((p.id || 1) * 19) % 180 + 32),
  };
}

export function normalizeCategory(c) {
  if (!c) return null;
  return {
    id: c.id,
    name: c.ten || c.name || '',
    icon: c.bieu_tuong || c.icon || 'fa-music',
    slug: c.slug || '',
  };
}

export function normalizeBrand(b) {
  if (!b) return null;
  if (typeof b === 'string') return { id: b, name: b };
  return {
    id: b.id,
    name: b.ten || b.name || '',
  };
}
