import crypto from 'node:crypto';

export function verifyShopifyWebhookHmac(rawBody: Buffer, hmacHeader: string, secret: string): boolean {
  const digest = crypto.createHmac('sha256', secret).update(rawBody).digest('base64');
  const digestBuf = Buffer.from(digest, 'utf8');
  const headerBuf = Buffer.from(hmacHeader, 'utf8');
  if (digestBuf.length !== headerBuf.length) return false;
  return crypto.timingSafeEqual(digestBuf, headerBuf);
}
