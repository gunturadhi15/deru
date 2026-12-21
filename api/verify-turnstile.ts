import type { ServerResponse } from 'node:http';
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

  try {
    const body = await readJsonBody(req);
    const honeypot = String(body.honeypot || '').trim();
    if (honeypot.length > 0) {
      sendJson(res, 400, { error: 'Permintaan ditolak.' });
      return;
    }

    const token = String(body.token || '').trim();
    const turnstile = await verifyTurnstileToken(token);
    if (!turnstile.ok) {
      sendJson(res, turnstile.status ?? 403, { error: turnstile.error });
      return;
    }

    sendJson(
      res,
      200,
      turnstile.skipped ? { ok: true, skipped: true } : { ok: true },
    );
  } catch (err) {
    const status = err instanceof SyntaxError ? 400 : 500;
    sendJson(res, status, {
      error:
        err instanceof SyntaxError
          ? 'Format permintaan JSON tidak valid.'
          : err instanceof Error
            ? err.message
            : 'Kesalahan server.',
    });
  }
}
