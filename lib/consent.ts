/**
 * The visitor's cookie choice, shared by the dialog and every consent-gated tool.
 *
 * A stored choice counts only if it was made under the current CONSENT_VERSION
 * and is less than six months old. Raise the version whenever what a category covers
 * changes (a new tool, a new recipient, a new purpose): every visitor is then
 * asked again, and nothing optional runs for them until they answer.
 *
 * Version history:
 *   1 (unversioned)  analytics = Vercel Web Analytics only
 *   2                analytics adds Microsoft Clarity recordings; marketing = Google Ads measurement
 */
export const CONSENT_KEY = 'renuir-cookie-consent';
export const CONSENT_VERSION = 2;
export const CONSENT_CHANGE_EVENT = 'renuir-consent-change';
// Asked again after six months, in line with regulator guidance and within Clarity's own nine-month limit.
const MAX_AGE_MS = 183 * 24 * 60 * 60 * 1000;

export interface ConsentState {
  version: number;
  necessary: true;
  analytics: boolean;
  marketing: boolean;
  timestamp: string;
}

export type ConsentChoice = Pick<ConsentState, 'analytics' | 'marketing'>;

/** The current, valid choice, or null when the visitor has to be asked (again). */
export function readConsent(): ConsentState | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(CONSENT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed?.version !== CONSENT_VERSION) return null;
    const age = Date.now() - Date.parse(parsed.timestamp);
    if (!Number.isFinite(age) || age < 0 || age > MAX_AGE_MS) return null;
    return {
      version: CONSENT_VERSION,
      necessary: true,
      analytics: parsed.analytics === true,
      marketing: parsed.marketing === true,
      timestamp: parsed.timestamp,
    };
  } catch {
    return null;
  }
}

export const hasConsent = (category: keyof ConsentChoice): boolean => readConsent()?.[category] === true;

const FIRST_PARTY_COOKIES = ['_gcl_au', '_gcl_aw', '_gcl_dc', '_gcl_gb', '_gcl_gs', '_gcl_ag', '_gcl_gf', '_gcl_ha', '_clck', '_clsk'];
const LOCAL_KEYS = ['_gcl_ls'];
const SESSION_KEYS = ['_cltk'];

/** Deletes what the optional tools stored in this browser for this site. */
function clearOptionalStorage(): void {
  const host = window.location.hostname;
  const parts = host.split('.');
  const domains = new Set<string>(['', host]);
  for (let i = 0; i < parts.length - 1; i += 1) domains.add(`.${parts.slice(i).join('.')}`);
  for (const name of FIRST_PARTY_COOKIES) {
    for (const domain of domains) {
      document.cookie = `${name}=; Max-Age=0; path=/${domain ? `; domain=${domain}` : ''}`;
    }
  }
  try {
    LOCAL_KEYS.forEach((key) => window.localStorage.removeItem(key));
    SESSION_KEYS.forEach((key) => window.sessionStorage.removeItem(key));
  } catch {
    // Storage can be unavailable (private mode); cookies were still cleared.
  }
}

/**
 * Saves the choice. If anything optional was on before and is off now, the tools
 * are stopped, their cookies deleted, and the page reloaded: a script that is
 * already running cannot be reliably unloaded, a fresh page simply never loads it.
 */
export function saveConsent(choice: ConsentChoice): void {
  const previous = readConsent();
  const next: ConsentState = { version: CONSENT_VERSION, necessary: true, ...choice, timestamp: new Date().toISOString() };
  window.localStorage.setItem(CONSENT_KEY, JSON.stringify(next));
  const withdrawn = previous !== null && (['analytics', 'marketing'] as const).some((key) => previous[key] && !next[key]);
  if (withdrawn) {
    stopOptionalTools();
    return;
  }
  window.dispatchEvent(new Event(CONSENT_CHANGE_EVENT));
}

/** Stops running tools, clears their storage and reloads. Also used when another tab withdraws. */
export function stopOptionalTools(): void {
  try {
    (window as unknown as { clarity?: (...args: unknown[]) => void }).clarity?.('stop');
  } catch {
    // Clarity not loaded or already stopped.
  }
  clearOptionalStorage();
  window.location.reload();
}

/**
 * Calls `onChange` when the choice changes in this tab, and reloads this tab when
 * another tab withdraws something that is running here. Returns the cleanup.
 */
export function watchConsent(onChange: () => void, isRunning: () => boolean, category: keyof ConsentChoice): () => void {
  const onStorage = (event: StorageEvent) => {
    if (event.key !== null && event.key !== CONSENT_KEY) return;
    if (isRunning() && !hasConsent(category)) stopOptionalTools();
    else onChange();
  };
  window.addEventListener(CONSENT_CHANGE_EVENT, onChange);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(CONSENT_CHANGE_EVENT, onChange);
    window.removeEventListener('storage', onStorage);
  };
}
