import type { IncomingMessage, ServerResponse } from 'node:http';

export type RequestWithBody = IncomingMessage & { body?: unknown };

/**
 * Membaca body JSON dari Vercel Serverless Request secara aman.
 */
export async function readJsonBody(
  req: RequestWithBody,
): Promise<Record<string, unknown>> {
  if (req.body !== undefined && req.body !== null) {
    if (typeof req.body === 'object' && !Array.isArray(req.body)) {
      return req.body as Record<string, unknown>;
    }
    if (typeof req.body === 'string') {
      const parsed = JSON.parse(req.body) as unknown;
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        throw new SyntaxError('Body JSON harus berupa objek.');
      }
      return parsed as Record<string, unknown>;
    }
    throw new SyntaxError('Format body JSON tidak valid.');
  }
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  if (!raw) return {};
  const parsed = JSON.parse(raw) as unknown;
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new SyntaxError('Body JSON harus berupa objek.');
  }
  return parsed as Record<string, unknown>;
}

/**
 * Mengirim respons JSON dengan status HTTP standar.
 */
export function sendJson(
  res: ServerResponse,
  status: number,
  payload: unknown,
): void {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

/**
 * Memverifikasi token Cloudflare Turnstile bila TURNSTILE_SECRET_KEY dikonfigurasi.
 */
export async function verifyTurnstileToken(token: string): Promise<{
  ok: boolean;
  skipped?: boolean;
  status?: number;
  error?: string;
}> {
  const secret = (process.env.TURNSTILE_SECRET_KEY || '').trim();
  if (!secret) return { ok: true, skipped: true };
  if (!token) {
    return {
      ok: false,
      status: 400,
      error: 'Mohon selesaikan verifikasi keamanan.',
    };
  }

  const form = new URLSearchParams();
  form.set('secret', secret);
  form.set('response', token);

  const resp = await fetch(
    'https://challenges.cloudflare.com/turnstile/v0/siteverify',
    { method: 'POST', body: form },
  );
  const result = (await resp.json().catch(() => ({}))) as {
    success?: boolean;
  };
  if (!resp.ok || !result.success) {
    return {
      ok: false,
      status: 403,
      error: 'Verifikasi keamanan Turnstile gagal.',
    };
  }
  return { ok: true };
}
