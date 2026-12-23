export const metadata = {
  title: 'Harmonia Music API - Next.js Backend',
  description: 'REST API Backend for Harmonia Music Store powered by Next.js',
};

export default function RootLayout({ children }) {
  return (
    <html lang="vi">
      <body style={{ margin: 0, fontFamily: 'system-ui, -apple-system, sans-serif', backgroundColor: '#0f172a', color: '#f8fafc' }}>
        {children}
      </body>
    </html>
  );
}
