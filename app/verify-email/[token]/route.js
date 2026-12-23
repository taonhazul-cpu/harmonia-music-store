import { NextResponse } from 'next/server';

export async function GET(request, { params }) {
  const resolvedParams = await params;
  const token = resolvedParams?.token || '';
  return NextResponse.redirect(`http://localhost:4200/xac-thuc-email?token=${encodeURIComponent(token)}`);
}
