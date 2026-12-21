import type { ServerResponse } from 'node:http';
import { createClient } from '@supabase/supabase-js';
import {
  readJsonBody,
  sendJson,
  verifyTurnstileToken,
  type RequestWithBody,
} from './_http';

export default async function handler(
  req: RequestWithBody,
  res: ServerResponse,
): Promise<void> {
  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Gunakan metode POST.' });
    return;
  }

  const supabaseUrl = (
    process.env.SUPABASE_URL ||
    process.env.VITE_SUPABASE_URL ||
    ''
  ).trim();
  const serviceRoleKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();

  if (!supabaseUrl || !serviceRoleKey) {
    sendJson(res, 500, {
      error:
        'SUPABASE_URL atau SUPABASE_SERVICE_ROLE_KEY belum diatur di server Vercel.',
    });
    return;
  }

  try {
    const body = await readJsonBody(req);
    const honeypot = String(body.honeypot || '').trim();
    if (honeypot.length > 0) {
      sendJson(res, 400, { error: 'Permintaan ditolak.' });
      return;
    }

    const turnstileToken = String(body.turnstileToken || '').trim();
    const turnstile = await verifyTurnstileToken(turnstileToken);
    if (!turnstile.ok) {
      sendJson(res, turnstile.status ?? 403, {
        error: turnstile.error || 'Verifikasi anti-bot Turnstile gagal.',
      });
      return;
    }

    const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const randomTag = Math.random().toString(36).slice(2, 8);
    const objectPath = `orders/${Date.now()}-${randomTag}.jpg`;

    const { data, error } = await supabaseAdmin.storage
      .from('payment-proofs')
      .createSignedUploadUrl(objectPath);

    if (error || !data) {
      sendJson(res, 500, {
        error: error?.message || 'Gagal membuat signed upload URL.',
      });
      return;
    }

    sendJson(res, 200, {
      path: data.path,
      token: data.token,
      signedUrl: data.signedUrl,
    });
  } catch (err) {
    sendJson(res, 500, {
      error: err instanceof Error ? err.message : 'Kesalahan server.',
    });
  }
}
