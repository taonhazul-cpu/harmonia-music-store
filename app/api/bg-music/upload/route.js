import fs from 'fs';
import path from 'path';
import { readDb, writeDb } from '@/lib/db';
import { jsonResponse, handleOptions } from '@/lib/cors';

export async function OPTIONS() {
  return handleOptions();
}

export async function POST(request) {
  try {
    const contentType = request.headers.get('content-type') || '';
    const audioDir = path.join(process.cwd(), 'public', 'audio');
    if (!fs.existsSync(audioDir)) {
      fs.mkdirSync(audioDir, { recursive: true });
    }

    let fileName = '';
    let trackTitle = '';
    let trackArtist = '';
    let setAsCurrent = false;

    // 1. Trường hợp gửi Multipart FormData
    if (contentType.includes('multipart/form-data')) {
      const formData = await request.formData();
      const file = formData.get('file') || formData.get('audio');
      trackTitle = formData.get('title') || '';
      trackArtist = formData.get('artist') || 'Harmonia Music';
      setAsCurrent = formData.get('setAsCurrent') === 'true' || formData.get('setAsCurrent') === true;

      if (!file) {
        return jsonResponse({ success: false, error: 'Không tìm thấy file nhạc tải lên' }, 400);
      }

      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);

      const ext = path.extname(file.name) || '.mp3';
      fileName = `bgm-${Date.now()}${ext}`;
      const filePath = path.join(audioDir, fileName);

      fs.writeFileSync(filePath, buffer);

      // Đồng bộ sang nhaccu/public/audio
      const altDir = path.resolve(process.cwd(), '..', 'nhaccu', 'public', 'audio');
      if (fs.existsSync(path.dirname(altDir))) {
        if (!fs.existsSync(altDir)) fs.mkdirSync(altDir, { recursive: true });
        fs.writeFileSync(path.join(altDir, fileName), buffer);
      }

      if (!trackTitle) {
        trackTitle = file.name.replace(/\.[^/.]+$/, "");
      }
    } 
    // 2. Trường hợp gửi JSON (base64 hoặc URL trực tiếp)
    else if (contentType.includes('application/json')) {
      const body = await request.json();
      const { audioData, title, artist, url, setCurrent } = body;
      trackTitle = title || 'Bài Nhạc Tải Lên';
      trackArtist = artist || 'Harmonia Music';
      setAsCurrent = Boolean(setCurrent);

      if (url && (url.startsWith('http') || url.startsWith('/audio/'))) {
        fileName = ''; // Dùng URL trực tiếp
      } else if (audioData) {
        const matches = audioData.match(/^data:audio\/([a-zA-Z0-9]+);base64,(.+)$/);
        const ext = matches ? `.${matches[1]}` : '.mp3';
        const base64Str = matches ? matches[2] : audioData;
        fileName = `bgm-${Date.now()}${ext}`;
        const filePath = path.join(audioDir, fileName);
        fs.writeFileSync(filePath, Buffer.from(base64Str, 'base64'));

        // Đồng bộ sang nhaccu/public/audio
        const altDir = path.resolve(process.cwd(), '..', 'nhaccu', 'public', 'audio');
        if (fs.existsSync(path.dirname(altDir))) {
          if (!fs.existsSync(altDir)) fs.mkdirSync(altDir, { recursive: true });
          fs.writeFileSync(path.join(altDir, fileName), Buffer.from(base64Str, 'base64'));
        }
      } else {
        return jsonResponse({ success: false, error: 'Vui lòng cung cấp file hoặc URL âm thanh hợp lệ' }, 400);
      }
    } else {
      return jsonResponse({ success: false, error: 'Định dạng request không hợp lệ' }, 400);
    }

    const musicUrl = fileName ? `/audio/${fileName}` : (request.body?.url || '');
    const newTrack = {
      id: `bgm-${Date.now()}`,
      title: trackTitle,
      artist: trackArtist,
      url: musicUrl,
      isCurrent: setAsCurrent,
      addedAt: new Date().toISOString()
    };

    const db = readDb();
    if (!Array.isArray(db.playlist_music)) db.playlist_music = [];

    if (setAsCurrent) {
      db.playlist_music.forEach(t => t.isCurrent = false);
      db.bg_music = {
        ...db.bg_music,
        id: newTrack.id,
        title: newTrack.title,
        artist: newTrack.artist,
        url: newTrack.url,
        isEnabled: true,
        updatedAt: new Date().toISOString()
      };
    }

    db.playlist_music.unshift(newTrack);
    writeDb(db);

    return jsonResponse({
      success: true,
      message: 'Tải lên bài nhạc nền thành công!',
      track: newTrack,
      current: db.bg_music,
      playlist: db.playlist_music
    }, 201);
  } catch (error) {
    return jsonResponse({ success: false, error: error.message }, 500);
  }
}
