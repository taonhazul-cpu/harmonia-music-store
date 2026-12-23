import { jsonResponse, handleOptions } from '@/lib/cors';
import { getSimulatedEmails } from '@/lib/emailOtp';

export async function OPTIONS() {
  return handleOptions();
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const email = searchParams.get('email');
    const emails = getSimulatedEmails(email);

    return jsonResponse({
      success: true,
      emails
    });
  } catch (error) {
    return jsonResponse({ success: false, error: error.message }, 500);
  }
}
