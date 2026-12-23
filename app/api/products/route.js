import { readDb, writeDb, normalizeProduct, normalizeCategory, normalizeBrand } from '@/lib/db';
import { jsonResponse, handleOptions } from '@/lib/cors';

export async function OPTIONS() {
  return handleOptions();
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const slug = searchParams.get('slug');
    const category = searchParams.get('category');
    const brand = searchParams.get('brand');
    const search = searchParams.get('search');
    const minPrice = searchParams.get('minPrice');
    const maxPrice = searchParams.get('maxPrice');
    const inStock = searchParams.get('inStock');
    const sort = searchParams.get('sort');
    const page = parseInt(searchParams.get('page') || '1', 10);
    const rawLimit = searchParams.get('limit');
    const limit = rawLimit === 'all' || rawLimit === '0' ? 1000 : parseInt(rawLimit || '50', 10);

    const db = readDb();
    let products = (db.products || []).map(normalizeProduct);
    const categories = (db.danh_muc || []).map(normalizeCategory);
    const brands = (db.thuong_hieu || []).map(normalizeBrand);

    // If query by slug
    if (slug) {
      const product = products.find(p => p.slug === slug || String(p.id) === slug);
      if (!product) {
        return jsonResponse({ success: false, error: 'Product not found' }, 404);
      }
      const related = products
        .filter(p => p.id !== product.id && (p.categorySlug === product.categorySlug || p.category === product.category))
        .slice(0, 4);
      return jsonResponse({ success: true, product, related });
    }

    // Filter by Category
    if (category && category !== 'all' && category !== '') {
      products = products.filter(p => p.categorySlug === category || p.category?.toLowerCase().includes(category.toLowerCase()));
    }

    // Filter by Brand
    if (brand && brand !== 'all' && brand !== '') {
      products = products.filter(p => p.brand?.toLowerCase() === brand.toLowerCase());
    }

    // Search keyword
    if (search && search.trim() !== '') {
      const q = search.trim().toLowerCase();
      products = products.filter(p =>
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
      );
    }

    // Min / Max Price
    if (minPrice && !isNaN(minPrice)) {
      products = products.filter(p => p.price >= Number(minPrice));
    }
    if (maxPrice && !isNaN(maxPrice)) {
      products = products.filter(p => p.price <= Number(maxPrice));
    }

    // In Stock
    if (inStock === 'true') {
      products = products.filter(p => p.inStock);
    }

    // Sorting
    if (sort === 'price-asc') {
      products.sort((a, b) => a.price - b.price);
    } else if (sort === 'price-desc') {
      products.sort((a, b) => b.price - a.price);
    } else if (sort === 'name-asc') {
      products.sort((a, b) => a.name.localeCompare(b.name, 'vi'));
    } else if (sort === 'rating') {
      products.sort((a, b) => b.rating - a.rating);
    } else if (sort === 'newest') {
      products.sort((a, b) => b.id - a.id);
    }

    const total = products.length;
    const startIndex = (page - 1) * limit;
    const paginatedProducts = products.slice(startIndex, startIndex + limit);

    return jsonResponse({
      success: true,
      products: paginatedProducts,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
      categories,
      brands
    });
  } catch (error) {
    return jsonResponse({ success: false, error: error.message }, 500);
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const db = readDb();

    // Auto-generate slug if not provided
    const slug = body.slug || body.name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[đĐ]/g, 'd')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');

    const newId = (db.products.length > 0 ? Math.max(...db.products.map(p => Number(p.id) || 0)) : 100) + 1;

    const newRawProduct = {
      id: newId,
      slug: slug || `san-pham-${newId}`,
      ten: body.name || body.ten,
      danh_muc: body.category || body.danh_muc || 'Nhạc Cụ Khác',
      slug_danh_muc: body.categorySlug || body.slug_danh_muc || 'khac',
      thuong_hieu: body.brand || body.thuong_hieu || 'Chính Hãng',
      gia: Number(body.price || body.gia || 0),
      gia_cu: body.oldPrice || body.gia_cu ? Number(body.oldPrice || body.gia_cu) : null,
      giam_gia: body.discount || body.giam_gia || null,
      nhan: body.badge || body.nhan || 'Mới',
      danh_gia: Number(body.rating || body.danh_gia || 5.0),
      luot_danh_gia: Number(body.reviews || body.luot_danh_gia || 0),
      hinh_anh: body.image || body.hinh_anh || '/images/products/yamaha-c40-classic.jpg',
      mo_ta: body.description || body.mo_ta || '',
      thong_so_ky_thuat: body.specs || body.thong_so_ky_thuat || {},
      con_hang: body.inStock !== undefined ? Boolean(body.inStock) : true,
      ton_kho: Number(body.stock || body.ton_kho || 10)
    };

    db.products.unshift(newRawProduct);
    writeDb(db);

    return jsonResponse({
      success: true,
      message: 'Thêm sản phẩm thành công',
      product: normalizeProduct(newRawProduct)
    }, 201);
  } catch (error) {
    return jsonResponse({ success: false, error: error.message }, 500);
  }
}
