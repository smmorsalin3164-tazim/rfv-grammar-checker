import { json, sha256 } from './_utils.js';

export async function onRequestPost({ request, env }) {
  let body = {};
  try { body = await request.json(); } catch { return json({ error: 'Invalid request' }, 400); }

  const deviceId = String(body.deviceId || '').trim();
  if (!/^[a-zA-Z0-9-]{20,100}$/.test(deviceId)) {
    return json({ error: 'Invalid device ID' }, 400);
  }
  const deviceHash = await sha256(deviceId);
  const adminKey = request.headers.get('X-Admin-Key') || '';

  // Admin registers its own browser/device so its practice-page visits are excluded.
  if (env.ADMIN_KEY && adminKey && adminKey === env.ADMIN_KEY) {
    await env.DB.prepare(
      'INSERT INTO site_click_excluded_devices (device_hash, added_at) VALUES (?, ?) ON CONFLICT(device_hash) DO NOTHING'
    ).bind(deviceHash, Date.now()).run();
    await env.DB.prepare('DELETE FROM site_clicks WHERE device_hash=?').bind(deviceHash).run();
    return json({ ok: true, excluded: true });
  }

  // Count each public practice-page load as one click/visit, except registered admin devices.
  const excluded = await env.DB.prepare(
    'SELECT device_hash FROM site_click_excluded_devices WHERE device_hash=?'
  ).bind(deviceHash).first();
  if (excluded) return json({ ok: true, counted: false });

  await env.DB.prepare(
    'INSERT INTO site_clicks (id, device_hash, clicked_at) VALUES (?, ?, ?)'
  ).bind(crypto.randomUUID(), deviceHash, Date.now()).run();
  return json({ ok: true, counted: true });
}
