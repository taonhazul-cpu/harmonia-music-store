import fs from 'fs';
import path from 'path';
import { readDb, writeDb } from '@/lib/db';
import { jsonResponse, handleOptions } from '@/lib/cors';

export async function OPTIONS() {
  return handleOptions();
}

function initDefaultMusic(db) {
  let changed = false;
  if (!db.bg_music) {
    db.bg_music = {
      id: 'track-1',
      title: 'Giai Điệu Acoustic Harmonia',
      artist: 'Harmonia Music Store',
      url: '/audio/harmonia-acoustic.mp3',
      isEnabled: true,
      volume: 0.35,
      updatedAt: new Date().toISOString()
    };
    changed = true;
  }

  if (!Array.isArray(db.playlist_music) || db.playlist_music.length === 0) {
    db.playlist_music = [
      {
        id: 'track-1',
        title: 'Giai Điệu Acoustic Harmonia',
        artist: 'Harmonia Music Store',
        url: '/audio/harmonia-acoustic.mp3',
        isCurrent: true,
        addedAt: new Date().toISOString()
      },
      {
        id: 'track-2',
        title: 'Classical Piano Romance',
        artist: 'Harmonia Classic',
        url: 'https://cdn.freesound.org/previews/612/612648_5674468-lq.mp3',
        isCurrent: false,
        addedAt: new Date().toISOString()
      },
      {
        id: 'track-3',
        title: 'Spanish Flamenco Guitar',
        artist: 'Flamenco Vibes',
        url: 'https://cdn.freesound.org/previews/416/416632_5121236-lq.mp3',
        isCurrent: false,
        addedAt: new Date().toISOString()
      }
    ];
    changed = true;
  }

  if (changed) {
    writeDb(db);
  }
}

export async function GET() {
  try {
    const db = readDb();
    initDefaultMusic(db);

    // Đảm bảo URL đầy đủ nếu là đường dẫn local
    return jsonResponse({
      success: true,
      current: db.bg_music,
      playlist: db.playlist_music || []
    });
  } catch (error) {
    return jsonResponse({ success: false, error: error.message }, 500);
  }
}

export async function PUT(request) {
  try {
    const body = await request.json();
    const { currentTrackId, isEnabled, volume, title, artist, url } = body;

    const db = readDb();
    initDefaultMusic(db);

    if (currentTrackId) {
      const selected = db.playlist_music.find(t => t.id === currentTrackId);
      if (selected) {
        db.bg_music = {
          ...db.bg_music,
          id: selected.id,
          title: selected.title,
          artist: selected.artist,
          url: selected.url,
          updatedAt: new Date().toISOString()
        };
        db.playlist_music.forEach(t => {
          t.isCurrent = (t.id === selected.id);
        });
      }
    }

    if (isEnabled !== undefined) {
      db.bg_music.isEnabled = Boolean(isEnabled);
    }

    if (volume !== undefined) {
      db.bg_music.volume = Math.max(0, Math.min(1, Number(volume)));
    }

    if (title) db.bg_music.title = title;
    if (artist) db.bg_music.artist = artist;
    if (url) db.bg_music.url = url;

    db.bg_music.updatedAt = new Date().toISOString();
    writeDb(db);

    return jsonResponse({
      success: true,
      message: 'Cập nhật cấu hình nhạc nền thành công',
      current: db.bg_music,
      playlist: db.playlist_music
    });
  } catch (error) {
    return jsonResponse({ success: false, error: error.message }, 500);
  }
}

export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return jsonResponse({ success: false, error: 'Thiếu ID bài nhạc cần xóa' }, 400);
    }

    const db = readDb();
    initDefaultMusic(db);

    if (db.playlist_music.length <= 1) {
      return jsonResponse({ success: false, error: 'Không thể xóa bài nhạc duy nhất còn lại trong thư viện' }, 400);
    }

    db.playlist_music = db.playlist_music.filter(t => t.id !== id);

    // Nếu bài bị xóa đang là nhạc nền chính, chuyển sang bài đầu tiên
    if (db.bg_music && db.bg_music.id === id && db.playlist_music.length > 0) {
      const nextTrack = db.playlist_music[0];
      nextTrack.isCurrent = true;
      db.bg_music = {
        ...db.bg_music,
        id: nextTrack.id,
        title: nextTrack.title,
        artist: nextTrack.artist,
        url: nextTrack.url,
        updatedAt: new Date().toISOString()
      };
    }

    writeDb(db);

    return jsonResponse({
      success: true,
      message: 'Đã xóa bài nhạc khỏi thư viện',
      current: db.bg_music,
      playlist: db.playlist_music
    });
  } catch (error) {
    return jsonResponse({ success: false, error: error.message }, 500);
  }
}
