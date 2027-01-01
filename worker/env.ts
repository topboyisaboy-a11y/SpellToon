import type { Account } from './account.ts';
import type { Register } from './register.ts';

export interface Env {
  ACCOUNTS: DurableObjectNamespace<Account>;
  REGISTER: DurableObjectNamespace<Register>;
  ASSETS: Fetcher;
  /** Opens /admin. Set it in Cloudflare as a secret; never write it in this repository. */
  ADMIN_PASSWORD?: string;
  /** Lets parents pay. Also a secret: sk_test_… to try it without real money, sk_live_… for real. */
  PAYSTACK_SECRET_KEY?: string;
}
