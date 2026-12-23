import fs from 'fs';
import path from 'path';
import { jsonResponse, handleOptions } from '@/lib/cors';

export async function OPTIONS() {
  return handleOptions();
}

export async function POST(request) {
  try {
    const contentType = request.headers.get('content-type') || '';

    const { searchParams } = new URL(request.url);
    const uploadType = searchParams.get('type') || 'avatar';
    const subDir = uploadType === 'product' ? 'products' : 'avatars';
    const prefix = uploadType === 'product' ? 'prod' : 'avatar';

    const targetDir = path.join(process.cwd(), 'public', 'images', subDir);
    if (!fs.existsSync(targetDir)) {
      fs.mkdirSync(targetDir, { recursive: true });
    }

    // 1. If JSON base64
    if (contentType.includes('application/json')) {
      const { image, filename } = await request.json();
      if (!image) {
        return jsonResponse({ success: false, error: 'Thiếu dữ liệu hình ảnh' }, 400);
      }

      // If already a URL or path, just return it
      if (image.startsWith('http') || image.startsWith('/images/')) {
        return jsonResponse({ success: true, url: image });
      }

      const matches = image.match(/^data:image\/([a-zA-Z0-9]+);base64,(.+)$/);
      if (matches) {
        const ext = matches[1] === 'jpeg' ? 'jpg' : matches[1];
        const base64Data = matches[2];
        const fileName = `${prefix}-${Date.now()}.${ext}`;
        const filePath = path.join(targetDir, fileName);

        fs.writeFileSync(filePath, Buffer.from(base64Data, 'base64'));

        // Also sync to nhaccu/public/images/subDir if exists
        const altDir = path.resolve(process.cwd(), '..', 'nhaccu', 'public', 'images', subDir);
        if (fs.existsSync(path.dirname(altDir))) {
          if (!fs.existsSync(altDir)) fs.mkdirSync(altDir, { recursive: true });
          fs.writeFileSync(path.join(altDir, fileName), Buffer.from(base64Data, 'base64'));
        }

        return jsonResponse({
          success: true,
          url: `/images/${subDir}/${fileName}`
        });
      }

      return jsonResponse({ success: true, url: image });
    }

    // 2. If FormData
    if (contentType.includes('multipart/form-data')) {
      const formData = await request.formData();
      const file = formData.get('file') || formData.get('image') || formData.get('avatar');

      if (!file) {
        return jsonResponse({ success: false, error: 'Không tìm thấy file tải lên' }, 400);
      }

      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);

      const ext = path.extname(file.name) || '.jpg';
      const fileName = `${prefix}-${Date.now()}${ext}`;
      const filePath = path.join(targetDir, fileName);

      fs.writeFileSync(filePath, buffer);

      // Also sync to nhaccu/public/images/subDir if exists
      const altDir = path.resolve(process.cwd(), '..', 'nhaccu', 'public', 'images', subDir);
      if (fs.existsSync(path.dirname(altDir))) {
        if (!fs.existsSync(altDir)) fs.mkdirSync(altDir, { recursive: true });
        fs.writeFileSync(path.join(altDir, fileName), buffer);
      }

      return jsonResponse({
        success: true,
        url: `/images/${subDir}/${fileName}`
      });
    }

    return jsonResponse({ success: false, error: 'Content-Type không được hỗ trợ' }, 400);
  } catch (error) {
    return jsonResponse({ success: false, error: error.message }, 500);
  }
}
