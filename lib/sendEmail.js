import nodemailer from 'nodemailer';

/**
 * Khởi tạo bộ vận chuyển Email (Transporter)
 * Tự động chuyển đổi thông minh giữa Gmail SMTP thật và Ethereal Sandbox Test
 * Giống hệt cơ chế của dự án UserManageApp
 */
let cachedTransporter = null;

const getTransporter = async () => {
  if (cachedTransporter) return cachedTransporter;

  if (process.env.SMTP_USER && process.env.SMTP_PASS) {
    cachedTransporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: Number(process.env.SMTP_PORT) || 587,
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
    return cachedTransporter;
  }

  // Chế độ Sandbox Test: Sử dụng Ethereal Email để test cục bộ không cần tài khoản thật
  try {
    console.log('[Email] Đang khởi tạo tài khoản test Ethereal Email...');
    const testAccount = await nodemailer.createTestAccount();
    cachedTransporter = nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass,
      },
    });
    return cachedTransporter;
  } catch (error) {
    console.warn('[Email Warning] Không thể kết nối Ethereal Email:', error.message);
    return null;
  }
};

/**
 * Gửi email với giao diện HTML chuẩn đẹp
 */
export const sendEmail = async ({ to, subject, html, text }) => {
  try {
    const transporter = await getTransporter();

    if (!transporter) {
      console.log(`[Email Simulation] To: ${to} | Subject: ${subject}`);
      return {
        success: true,
        messageId: `simulated-${Date.now()}`,
        previewUrl: null,
      };
    }

    const info = await transporter.sendMail({
      from: process.env.EMAIL_FROM || '"Harmonia Music Store" <no-reply@harmoniamusic.vn>',
      to,
      subject,
      text: text || '',
      html,
    });

    console.log(`[Email] Thư điện tử đã được gửi tới: ${to} (Message ID: ${info.messageId})`);

    // Nếu dùng Ethereal, in URL xem trước email ra Terminal
    const previewUrl = nodemailer.getTestMessageUrl(info);
    if (previewUrl) {
      console.log(`\n======================================================`);
      console.log(`[EMAIL TEST PREVIEW URL] Vui lòng click hoặc copy link bên dưới để xem email vừa gửi:`);
      console.log(`${previewUrl}`);
      console.log(`======================================================\n`);
    }

    return { success: true, messageId: info.messageId, previewUrl };
  } catch (error) {
    console.error(`[Email Error] Không thể gửi email tới ${to}:`, error.message);
    return { success: false, error: error.message, previewUrl: null };
  }
};

/**
 * Mẫu email xác thực kích hoạt tài khoản chuẩn UserManageApp
 */
export const sendVerificationEmail = async (email, username, verificationToken, req) => {
  // Đường dẫn xác thực trên Web Frontend (Angular chạy cổng 4200 hoặc cùng host)
  const origin = req ? (req.headers.get ? req.headers.get('origin') : '') : '';
  const frontendHost = origin || 'http://localhost:4200';
  const verifyUrl = `${frontendHost}/xac-thuc-email?token=${verificationToken}`;

  const html = `
    <div style="max-width: 600px; margin: 0 auto; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #ffffff; border: 1px solid #e0e0e0; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.08);">
      <div style="background: linear-gradient(135deg, #0f172a, #1e293b); padding: 35px 30px; text-align: center; color: #ffffff;">
        <h1 style="margin: 0; font-size: 24px; font-weight: 700; color: #f59e0b; letter-spacing: 0.5px;">Harmonia Music Store</h1>
        <p style="margin-top: 8px; opacity: 0.9; font-size: 15px; color: #e2e8f0;">Xác Thực Tài Khoản Của Bạn</p>
      </div>
      <div style="padding: 35px 30px; color: #334155; line-height: 1.7;">
        <p style="font-size: 16px;">Xin chào <strong>${username}</strong>,</p>
        <p>Cảm ơn bạn đã đăng ký tài khoản trên hệ thống <strong>Harmonia Music Store</strong>. Để hoàn tất quy trình và bắt đầu trải nghiệm mua sắm nhạc cụ chính hãng, vui lòng nhấn vào nút kích hoạt bên dưới:</p>
        <div style="text-align: center; margin: 35px 0;">
          <a href="${verifyUrl}" style="background: linear-gradient(135deg, #f59e0b, #d97706); color: #0f172a; padding: 14px 34px; text-decoration: none; font-weight: 700; font-size: 15px; border-radius: 8px; display: inline-block; box-shadow: 0 4px 12px rgba(245,158,11,0.35); text-transform: uppercase; letter-spacing: 0.5px;">
            Kích Hoạt Tài Khoản Ngay
          </a>
        </div>
        <p style="font-size: 13px; color: #64748b;">Nếu nút bấm trên không hoạt động, bạn có thể sao chép và dán liên kết sau vào trình duyệt web:</p>
        <p style="word-break: break-all; font-size: 12px; background: #f8fafc; border: 1px solid #e2e8f0; padding: 12px; border-radius: 6px; color: #2563eb; font-family: monospace;">${verifyUrl}</p>
        <hr style="border: none; border-top: 1px solid #f1f5f9; margin: 30px 0;">
        <p style="font-size: 12px; color: #94a3b8; margin: 0;">Nếu bạn không thực hiện yêu cầu đăng ký này, xin vui lòng bỏ qua thư điện tử này. Mọi thông tin của bạn vẫn được bảo mật an toàn.</p>
      </div>
      <div style="background-color: #f8fafc; padding: 18px; text-align: center; font-size: 12px; color: #64748b; border-top: 1px solid #e2e8f0;">
        &copy; 2026 Harmonia Music Store - Hệ thống phân phối nhạc cụ chính hãng. All rights reserved.
      </div>
    </div>
  `;

  return await sendEmail({
    to: email,
    subject: '[Harmonia Music] Kích hoạt tài khoản người dùng của bạn',
    html,
    text: `Xin chào ${username}, vui lòng truy cập đường dẫn sau để kích hoạt tài khoản Harmonia của bạn: ${verifyUrl}`,
  });
};
