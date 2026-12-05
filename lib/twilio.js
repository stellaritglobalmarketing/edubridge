// Twilio WhatsApp helper.
// REPLACE these env vars: TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_WHATSAPP_FROM
// Falls back to console.log when credentials are missing.

export async function sendWhatsApp(toPhone, body) {
  const sid = process.env.TWILIO_ACCOUNT_SID || '';
  const tok = process.env.TWILIO_AUTH_TOKEN || '';
  const from = process.env.TWILIO_WHATSAPP_FROM || 'whatsapp:+14155238886';
  const looksReal = sid && tok && !String(sid).startsWith('REPLACE_');
  const to = toPhone.startsWith('whatsapp:') ? toPhone : `whatsapp:${toPhone}`;

  if (!looksReal) {
    console.log('[twilio:mock] would send to', to, '→', body);
    return { mocked: true, to, body };
  }

  try {
    const auth = Buffer.from(`${sid}:${tok}`).toString('base64');
    const params = new URLSearchParams({ To: to, From: from, Body: body });
    const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
      method: 'POST',
      headers: { Authorization: `Basic ${auth}`, 'Content-Type': 'application/x-www-form-urlencoded' },
      body: params.toString(),
    });
    const text = await res.text();
    console.log('[twilio] status:', res.status, 'response:', text.substring(0, 300));
    if (!res.ok) return { error: text };
    return JSON.parse(text);
  } catch (e) {
    console.error('[twilio] send failed:', e?.message);
    return { error: e?.message };
  }
}