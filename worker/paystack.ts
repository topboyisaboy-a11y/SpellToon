// Paystack takes the money; its page, not ours, asks for the card. We only believe a payment after asking Paystack
// about it ourselves with our secret key, so nothing a phone or a stranger sends us can open anything.
const API = 'https://api.paystack.co';

export type Mode = 'off' | 'test' | 'on';
export const modeOf = (key = ''): Mode => (!key.trim() || key.trim().startsWith('pk_') ? 'off' : key.includes('_test_') ? 'test' : 'on');

interface Reply<T> { status: boolean; message?: string; data?: T }
async function ask<T>(key: string, path: string, body?: object): Promise<T | null> {
  try {
    const response = await fetch(`${API}${path}`, {
      method: body ? 'POST' : 'GET', signal: AbortSignal.timeout(12_000), body: body && JSON.stringify(body),
      headers: { authorization: `Bearer ${key.trim()}`, 'content-type': 'application/json' },
    });
    const answer = await response.json<Reply<T>>();
    if (response.ok && answer.status && answer.data) return answer.data;
    console.warn('Paystack:', response.status, answer.message); // seen in the worker's logs
  } catch (error) {
    console.warn('Paystack:', String(error));
  }
  return null;
}

/** Opens a payment and gives the address of Paystack's page for it, or null. `naira` is in whole naira. */
export async function startPayment(key: string, { email, naira, reference, back, account }: { email: string; naira: number; reference: string; back: string; account: string }): Promise<string | null> {
  const data = await ask<{ authorization_url?: string }>(key, '/transaction/initialize', {
    email, amount: String(naira * 100), currency: 'NGN', reference, callback_url: back, metadata: JSON.stringify({ account, cancel_action: back }),
  });
  return data?.authorization_url ?? null;
}

export interface Seen { status: string; /** whole naira */ naira: number; /** ms */ at: number }
/** What became of a payment, or null when Paystack could not say. */
export async function lookUp(key: string, reference: string): Promise<Seen | null> {
  const data = await ask<{ status: string; reference: string; amount: number; currency: string; paid_at?: string | null }>(key, `/transaction/verify/${encodeURIComponent(reference)}`);
  if (!data || data.reference !== reference) return null;
  return { status: data.status, naira: data.currency === 'NGN' ? data.amount / 100 : 0, at: Date.parse(data.paid_at ?? '') || Date.now() };
}

/** Reads which payment a message from Paystack is about. It is only a hint to go and look. */
export function hintFrom(text: string): { account: string; reference: string } | null {
  try {
    const { data } = JSON.parse(text) as { data?: { reference?: unknown; metadata?: unknown } };
    const about = (typeof data?.metadata === 'string' ? JSON.parse(data.metadata) : data?.metadata) as { account?: unknown } | null | undefined;
    return typeof data?.reference === 'string' && typeof about?.account === 'string' && /^[0-9a-f]{64}$/.test(about.account) ? { account: about.account, reference: data.reference } : null;
  } catch {
    return null;
  }
}
