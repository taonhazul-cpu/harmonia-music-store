import { readDb, writeDb } from '@/lib/db';
import { jsonResponse, handleOptions } from '@/lib/cors';

export async function OPTIONS() {
  return handleOptions();
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get('sessionId');
    const markAsRead = searchParams.get('markAsRead'); // 'user' | 'admin'

    const db = readDb();
    if (!Array.isArray(db.chat_sessions)) db.chat_sessions = [];
    if (!Array.isArray(db.chat_messages)) db.chat_messages = [];

    // Tính tổng số tin nhắn chưa đọc cho Admin
    const unreadAdminTotal = db.chat_sessions.reduce((sum, s) => sum + (Number(s.unreadAdminCount) || 0), 0);

    // 1. Nếu có sessionId cụ thể -> Lấy tin nhắn của phiên chat đó
    if (sessionId) {
      const session = db.chat_sessions.find(s => s.sessionId === sessionId || s.id === sessionId);
      const messages = db.chat_messages.filter(m => m.sessionId === sessionId);

      // Nếu cần đánh dấu đã đọc
      if (markAsRead && session) {
        let changed = false;
        if (markAsRead === 'admin') {
          if (session.unreadAdminCount > 0) {
            session.unreadAdminCount = 0;
            changed = true;
          }
          messages.forEach(m => {
            if (m.sender === 'user' && !m.isRead) {
              m.isRead = true;
              changed = true;
            }
          });
        } else if (markAsRead === 'user') {
          if (session.unreadUserCount > 0) {
            session.unreadUserCount = 0;
            changed = true;
          }
          messages.forEach(m => {
            if (m.sender === 'admin' && !m.isRead) {
              m.isRead = true;
              changed = true;
            }
          });
        }

        if (changed) {
          writeDb(db);
        }
      }

      return jsonResponse({
        success: true,
        session: session || null,
        messages,
        unreadAdminTotal
      });
    }

    // 2. Không có sessionId -> Trả về danh sách tất cả các sessions cho Admin
    // Sắp xếp các phiên chat mới nhất lên đầu
    const sortedSessions = [...db.chat_sessions].sort((a, b) => {
      const timeA = new Date(a.updatedAt || a.createdAt || 0).getTime();
      const timeB = new Date(b.updatedAt || b.createdAt || 0).getTime();
      return timeB - timeA;
    });

    return jsonResponse({
      success: true,
      sessions: sortedSessions,
      unreadAdminTotal
    });
  } catch (error) {
    return jsonResponse({ success: false, error: error.message }, 500);
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { sender, senderName, message, customerInfo } = body;
    let { sessionId } = body;

    if (!message || !message.trim()) {
      return jsonResponse({ success: false, error: 'Nội dung tin nhắn không được để trống' }, 400);
    }

    const db = readDb();
    if (!Array.isArray(db.chat_sessions)) db.chat_sessions = [];
    if (!Array.isArray(db.chat_messages)) db.chat_messages = [];

    const now = new Date().toISOString();

    // Nếu chưa có sessionId, tạo mới
    if (!sessionId) {
      sessionId = `sess_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    }

    const validSender = sender === 'admin' ? 'admin' : 'user';

    // Tìm session hiện tại
    let session = db.chat_sessions.find(s => s.sessionId === sessionId || s.id === sessionId);
    const isFirstUserMessage = !session && validSender === 'user';

    const newMessage = {
      id: Date.now(),
      sessionId,
      sender: validSender,
      senderName: senderName || (validSender === 'admin' ? 'Chuyên Viên Harmonia' : 'Khách Hàng'),
      message: message.trim(),
      timestamp: now,
      isRead: false
    };

    db.chat_messages.push(newMessage);

    // Cập nhật hoặc tạo session
    if (!session) {
      session = {
        id: sessionId,
        sessionId,
        customerName: customerInfo?.name || customerInfo?.fullName || 'Khách Vãng Lai',
        customerEmail: customerInfo?.email || '',
        customerPhone: customerInfo?.phone || '',
        userId: customerInfo?.userId || customerInfo?.id || null,
        avatar: customerInfo?.avatar || null,
        lastMessage: message.trim(),
        lastSender: validSender,
        lastMessageTime: now,
        unreadAdminCount: validSender === 'user' ? 1 : 0,
        unreadUserCount: validSender === 'admin' ? 1 : 0,
        status: 'open',
        createdAt: now,
        updatedAt: now
      };
      db.chat_sessions.unshift(session);
    } else {
      session.lastMessage = message.trim();
      session.lastSender = validSender;
      session.lastMessageTime = now;
      session.updatedAt = now;

      // Cập nhật thông tin khách nếu có
      if (customerInfo?.name && session.customerName === 'Khách Vãng Lai') {
        session.customerName = customerInfo.name;
      }
      if (customerInfo?.email && !session.customerEmail) {
        session.customerEmail = customerInfo.email;
      }
      if (customerInfo?.phone && !session.customerPhone) {
        session.customerPhone = customerInfo.phone;
      }

      if (validSender === 'user') {
        session.unreadAdminCount = (session.unreadAdminCount || 0) + 1;
      } else if (validSender === 'admin') {
        session.unreadUserCount = (session.unreadUserCount || 0) + 1;
      }
    }

    // Tự động gửi tin nhắn chào mừng từ nhân viên nếu đây là lần đầu khách nhắn
    let botGreeting = null;
    if (isFirstUserMessage) {
      botGreeting = {
        id: Date.now() + 10,
        sessionId,
        sender: 'admin',
        senderName: 'Chuyên Viên Tư Vấn Harmonia',
        message: 'Dạ Harmonia Music xin chào bạn! Rất vui được đón tiếp. Nhân viên tư vấn đang kết nối, bạn quan tâm đến dòng nhạc cụ nào (Guitar, Piano, Trống...) hay cần kiểm tra đơn hàng để Harmonia hỗ trợ ngay nhé!',
        timestamp: new Date(Date.now() + 500).toISOString(),
        isRead: false
      };
      db.chat_messages.push(botGreeting);
      session.lastMessage = botGreeting.message;
      session.lastSender = 'admin';
      session.unreadUserCount = 1;
    }

    writeDb(db);

    const unreadAdminTotal = db.chat_sessions.reduce((sum, s) => sum + (Number(s.unreadAdminCount) || 0), 0);

    return jsonResponse({
      success: true,
      sessionId,
      message: newMessage,
      botGreeting,
      session,
      unreadAdminTotal
    }, 201);
  } catch (error) {
    return jsonResponse({ success: false, error: error.message }, 500);
  }
}

export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get('sessionId');

    if (!sessionId) {
      return jsonResponse({ success: false, error: 'Thiếu sessionId' }, 400);
    }

    const db = readDb();
    if (!Array.isArray(db.chat_sessions)) db.chat_sessions = [];
    if (!Array.isArray(db.chat_messages)) db.chat_messages = [];

    db.chat_sessions = db.chat_sessions.filter(s => s.sessionId !== sessionId && s.id !== sessionId);
    db.chat_messages = db.chat_messages.filter(m => m.sessionId !== sessionId);

    writeDb(db);

    const unreadAdminTotal = db.chat_sessions.reduce((sum, s) => sum + (Number(s.unreadAdminCount) || 0), 0);

    return jsonResponse({
      success: true,
      message: 'Đã xóa phiên hội thoại thành công',
      unreadAdminTotal
    });
  } catch (error) {
    return jsonResponse({ success: false, error: error.message }, 500);
  }
}
