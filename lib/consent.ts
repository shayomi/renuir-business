/**
 * The visitor's cookie choice, shared by the dialog and every consent-gated tool.
 *
 * A stored choice counts only if it was made under the current CONSENT_VERSION
 * and is less than six months old. Raise the version whenever what a category
 * covers changes (a new tool, a new recipient, a new purpose): every visitor is
 * then asked again, and nothing optional runs for them until they answer.
 *
 * Version history:
 *   1 (unversioned)  analytics = Vercel Web Analytics only
 *   2                analytics adds Microsoft Clarity recordings; marketing = Google Ads measurement
 */
export const CONSENT_KEY = 'renuir-cookie-consent';
export const CONSENT_VERSION = 2;
export const CONSENT_CHANGE_EVENT = 'renuir-consent-change';
// Asked again after six months, in line with regulator guidance.
export const CONSENT_MAX_AGE_MS = 183 * 24 * 60 * 60 * 1000;

export interface ConsentState {
  version: number;
  necessary: true;
  analytics: boolean;
  marketing: boolean;
  timestamp: string;
}

export type ConsentChoice = Pick<ConsentState, 'analytics' | 'marketing'>;
export type ConsentCategory = keyof ConsentChoice;
const CATEGORIES: readonly ConsentCategory[] = ['analytics', 'marketing'];

/** What each optional category stores in this browser for this site. */
const STORED: Record<ConsentCategory, { cookies: string[]; local: string[]; session: string[] }> = {
  analytics: { cookies: ['_clck', '_clsk'], local: [], session: ['_cltk'] },
  marketing: {
    cookies: ['_gcl_au', '_gcl_aw', '_gcl_dc', '_gcl_gb', '_gcl_gs', '_gcl_ag', '_gcl_gf', '_gcl_ha'],
    local: ['_gcl_ls'],
    session: [],
  },
};
/** Hosts the optional tools send data to. */
const TOOL_HOSTS = /(^|\.)(clarity\.ms|bing\.com|google\.[a-z.]+|googleadservices\.com|doubleclick\.net|googlesyndication\.com|googletagmanager\.com)$/;

// Used when the browser refuses storage (some private modes): the choice then
// lasts for this page only, and the dialog can still be answered and closed.
let memoryConsent: ConsentState | null = null;

function parse(raw: string | null): ConsentState | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (parsed?.version !== CONSENT_VERSION || typeof parsed.timestamp !== 'string') return null;
    const age = Date.now() - Date.parse(parsed.timestamp);
    if (!Number.isFinite(age) || age < 0 || age > CONSENT_MAX_AGE_MS) return null;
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

/** The current, valid choice, or null when the visitor has to be asked (again). */
export function readConsent(): ConsentState | null {
  if (typeof window === 'undefined') return null;
  // An answer that could not be written to storage wins over whatever storage still holds.
  if (memoryConsent) return memoryConsent;
  try {
    const raw = window.localStorage.getItem(CONSENT_KEY);
    const consent = parse(raw);
    // A record that no longer counts (older version, or expired) is not kept.
    if (raw !== null && consent === null) window.localStorage.removeItem(CONSENT_KEY);
    return consent;
  } catch {
    return null;
  }
}

export const hasConsent = (category: ConsentCategory): boolean => readConsent()?.[category] === true;

/** Deletes what one optional category stored in this browser for this site. */
function clearStored(category: ConsentCategory): void {
  const host = window.location.hostname;
  const parts = host.split('.');
  const domains = new Set<string>(['', host]);
  for (let i = 0; i < parts.length - 1; i += 1) domains.add(`.${parts.slice(i).join('.')}`);
  for (const name of STORED[category].cookies) {
    for (const domain of domains) {
      document.cookie = `${name}=; Max-Age=0; path=/${domain ? `; domain=${domain}` : ''}`;
    }
  }
  try {
    STORED[category].local.forEach((key) => window.localStorage.removeItem(key));
    STORED[category].session.forEach((key) => window.sessionStorage.removeItem(key));
  } catch {
    // Storage can be unavailable (private mode); cookies were still cleared.
  }
}

/**
 * Removes leftovers of every category the visitor has not agreed to. This also
 * covers cookies set under an earlier consent that no longer counts (an older
 * version, or one that has expired). Safe to call at any time.
 */
export function clearUnconsentedStorage(): void {
  if (typeof window === 'undefined') return;
  const consent = readConsent();
  for (const category of CATEGORIES) {
    if (consent?.[category] !== true) clearStored(category);
  }
}

/**
 * Makes this page unable to send anything more to the optional tools. A running
 * recorder flushes its buffer when told to stop, and may send a last beacon as the
 * page unloads; after a withdrawal neither may leave the browser.
 */
function silenceTools(): void {
  const toTool = (input: unknown): boolean => {
    try {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.href : (input as Request)?.url;
      return TOOL_HOSTS.test(new URL(String(url), window.location.href).hostname);
    } catch {
      return false;
    }
  };
  try {
    const beacon = navigator.sendBeacon?.bind(navigator);
    if (beacon) navigator.sendBeacon = (url, data) => (toTool(url) ? true : beacon(url, data));
    const originalFetch = window.fetch.bind(window);
    window.fetch = (input, init) => (toTool(input) ? Promise.resolve(new Response(null, { status: 204 })) : originalFetch(input, init));
    const open = XMLHttpRequest.prototype.open;
    const send = XMLHttpRequest.prototype.send;
    const blocked = new WeakSet<XMLHttpRequest>();
    XMLHttpRequest.prototype.open = function patchedOpen(this: XMLHttpRequest, method: string, url: string | URL, ...rest: unknown[]) {
      if (toTool(url)) blocked.add(this);
      return (open as (...args: unknown[]) => void).call(this, method, url, ...rest);
    };
    XMLHttpRequest.prototype.send = function patchedSend(this: XMLHttpRequest, body?: Document | XMLHttpRequestBodyInit | null) {
      if (blocked.has(this)) return;
      return send.call(this, body);
    };
    const image = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src');
    if (image?.set && image.get) {
      const set = image.set;
      Object.defineProperty(HTMLImageElement.prototype, 'src', {
        ...image,
        set(this: HTMLImageElement, value: string) {
          if (!toTool(value)) set.call(this, value);
        },
      });
    }
  } catch {
    // If the page cannot be silenced, the reload that follows still ends the tools.
  }
}

/**
 * Saves the choice. If something that was on is now off, the tools are silenced,
 * the withdrawn category's cookies deleted, and the page reloaded: a script that
 * is already running cannot be reliably unloaded, a fresh page never loads it.
 */
export function saveConsent(choice: ConsentChoice): void {
  const previous = readConsent();
  const next: ConsentState = { version: CONSENT_VERSION, necessary: true, ...choice, timestamp: new Date().toISOString() };
  try {
    window.localStorage.setItem(CONSENT_KEY, JSON.stringify(next));
    memoryConsent = null;
  } catch {
    // The browser refused the write. The answer holds for this page, and an older stored
    // record is removed if possible so it cannot come back after a reload.
    memoryConsent = next;
    try {
      window.localStorage.removeItem(CONSENT_KEY);
    } catch {
      // Nothing more can be done; the next page will ask again or read the old record.
    }
  }
  const withdrawn = previous !== null && CATEGORIES.some((category) => previous[category] && !next[category]);
  if (withdrawn) {
    stopOptionalTools();
    return;
  }
  clearUnconsentedStorage();
  window.dispatchEvent(new Event(CONSENT_CHANGE_EVENT));
}

/** Silences running tools, clears what the visitor no longer agrees to and reloads. Also used when another tab withdraws. */
let stopping = false;

export function stopOptionalTools(): void {
  // Several tools watch the same change; one reload is enough.
  if (stopping) return;
  stopping = true;
  silenceTools();
  clearUnconsentedStorage();
  window.location.reload();
}

/**
 * Calls `onChange` when the choice changes in this tab or another one, and reloads
 * this tab when another tab withdraws something that is running here. Returns the cleanup.
 */
export function watchConsent(onChange: () => void, isRunning: () => boolean, category: ConsentCategory): () => void {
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
