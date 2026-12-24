export type Reply<T> = ({ ok: true } & T) | { ok: false; status: number; error: string };

/** Asks our own server for something. Never throws: a phone without internet gets a sentence it can show. */
export async function send<T = object>(what: string, body: object = {}): Promise<Reply<T>> {
  try {
    const response = await fetch(`/api/${what}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(20000) });
    const answer = (await response.json()) as T & { error?: string };
    return response.ok ? { ...answer, ok: true } : { ok: false, status: response.status, error: answer.error ?? 'Something went wrong. Please try again.' };
  } catch {
    return { ok: false, status: 0, error: 'We could not reach Spelltune. Check your internet and try again.' };
  }
}

/** The password never leaves this device. What is sent is this long scramble of it, which takes a guesser far too long to undo. */
export async function keyFor(email: string, password: string): Promise<string> {
  const bytes = (text: string) => new TextEncoder().encode(text);
  const secret = await crypto.subtle.importKey('raw', bytes(password.normalize('NFKC')), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', iterations: 600_000, salt: bytes(`spelltune ${email.trim().toLowerCase()}`) }, secret, 256);
  return [...new Uint8Array(bits)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
