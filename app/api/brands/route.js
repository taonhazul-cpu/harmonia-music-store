import { readDb, normalizeBrand } from '@/lib/db';
import { jsonResponse, handleOptions } from '@/lib/cors';

export async function OPTIONS() {
  return handleOptions();
}

export async function GET() {
  try {
    const db = readDb();
    const brands = (db.thuong_hieu || []).map(normalizeBrand);
    return jsonResponse({
      success: true,
      brands
    });
  } catch (error) {
    return jsonResponse({ success: false, error: error.message }, 500);
  }
}
