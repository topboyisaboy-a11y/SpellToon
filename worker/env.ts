import type { Account } from './account.ts';
import type { Register } from './register.ts';

export interface Env {
  ACCOUNTS: DurableObjectNamespace<Account>;
  REGISTER: DurableObjectNamespace<Register>;
  ASSETS: Fetcher;
  /** Opens /admin. Set it in Cloudflare as a secret; never write it in this repository. */
  ADMIN_PASSWORD?: string;
}
