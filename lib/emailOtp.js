import fs from 'fs';
import path from 'path';

const OTP_FILE = path.join(process.cwd(), '.otp_store.json');

function readOtpStore() {
  try {
    if (fs.existsSync(OTP_FILE)) {
      return JSON.parse(fs.readFileSync(OTP_FILE, 'utf-8'));
    }
  } catch (e) {}
  return { otps: {}, emailLogs: [] };
}

function writeOtpStore(data) {
  try {
    fs.writeFileSync(OTP_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (e) {}
}

export function generateAndSaveOtp(email, type = 'register', extraData = {}) {
  const normalizedEmail = email.trim().toLowerCase();
  const code = Math.floor(100000 + Math.random() * 900000).toString();
  const expiresAt = Date.now() + 10 * 60 * 1000; // 10 phút

  const store = readOtpStore();
  if (!store.otps) store.otps = {};
  const key = `${type}:${normalizedEmail}`;
  store.otps[key] = {
    code,
    type,
    email: normalizedEmail,
    expiresAt,
    extraData,
    createdAt: new Date().toISOString()
  };

  const subject = type === 'register' 
    ? 'Harmonia Music - Xác nhận đăng ký tài khoản mới'
    : 'Harmonia Music - Mã xác nhận đặt lại mật khẩu';

  const preview = type === 'register'
    ? `Xin chào! Mã xác nhận đăng ký tài khoản Harmonia của bạn là: ${code}. Mã có hiệu lực trong 10 phút.`
    : `Xin chào! Bạn vừa yêu cầu đặt lại mật khẩu Harmonia. Mã xác nhận của bạn là: ${code}. Mã có hiệu lực trong 10 phút.`;

  if (!Array.isArray(store.emailLogs)) store.emailLogs = [];
  store.emailLogs.unshift({
    id: `mail-${Date.now()}`,
    to: normalizedEmail,
    subject,
    code,
    type,
    preview,
    sentAt: new Date().toISOString()
  });
  if (store.emailLogs.length > 30) {
    store.emailLogs = store.emailLogs.slice(0, 30);
  }

  writeOtpStore(store);

  console.log(`[SIMULATED EMAIL SENT] To: ${normalizedEmail} | Type: ${type} | Code: ${code}`);

  return {
    code,
    expiresAt,
    subject,
    preview
  };
}

export function verifyOtpCode(email, code, type = 'register') {
  const normalizedEmail = email.trim().toLowerCase();
  const key = `${type}:${normalizedEmail}`;
  const store = readOtpStore();
  if (!store.otps) return { valid: false, error: 'Mã xác nhận không tồn tại hoặc đã hết hạn.' };

  const record = store.otps[key];

  if (!record) {
    return { valid: false, error: 'Mã xác nhận không tồn tại hoặc đã hết hạn.' };
  }

  if (Date.now() > record.expiresAt) {
    delete store.otps[key];
    writeOtpStore(store);
    return { valid: false, error: 'Mã xác nhận đã hết hạn (quá 10 phút). Vui lòng gửi lại mã mới.' };
  }

  if (record.code !== String(code).trim()) {
    return { valid: false, error: 'Mã xác nhận 6 số không chính xác.' };
  }

  delete store.otps[key];
  writeOtpStore(store);

  return { valid: true, extraData: record.extraData };
}

export function getSimulatedEmails(email = null) {
  const store = readOtpStore();
  const logs = Array.isArray(store.emailLogs) ? store.emailLogs : [];
  if (email) {
    const target = email.trim().toLowerCase();
    return logs.filter(l => l.to === target);
  }
  return logs;
}
