import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

type Consent = typeof import('./consent');

/** A minimal browser: storage, a cookie jar that honours Max-Age=0, and a reload counter. */
function browser({ storageThrows = false } = {}) {
  const local = new Map<string, string>();
  const session = new Map<string, string>();
  const cookies = new Map<string, string>();
  const listeners = new Map<string, Set<(event: unknown) => void>>();
  const storage = (map: Map<string, string>) => ({
    getItem: (key: string) => { if (storageThrows) throw new Error('denied'); return map.get(key) ?? null; },
    setItem: (key: string, value: string) => { if (storageThrows) throw new Error('denied'); map.set(key, value); },
    removeItem: (key: string) => { if (storageThrows) throw new Error('denied'); map.delete(key); },
  });
  const reload = vi.fn();
  const win = {
    localStorage: storage(local),
    sessionStorage: storage(session),
    location: { hostname: 'www.renuir.com', href: 'https://www.renuir.com/', reload },
    fetch: vi.fn(async () => new Response(null)),
    addEventListener: (type: string, fn: (event: unknown) => void) => { (listeners.get(type) ?? listeners.set(type, new Set()).get(type)!).add(fn); },
    removeEventListener: (type: string, fn: (event: unknown) => void) => { listeners.get(type)?.delete(fn); },
    dispatchEvent: (event: { type: string }) => { listeners.get(event.type)?.forEach((fn) => fn(event)); return true; },
  };
  const doc = {
    get cookie() { return [...cookies].map(([k, v]) => `${k}=${v}`).join('; '); },
    set cookie(value: string) {
      const [pair, ...attrs] = value.split(';').map((part) => part.trim());
      const [name, val] = pair.split('=');
      if (attrs.some((attr) => /^max-age=0$/i.test(attr))) cookies.delete(name); else cookies.set(name, val);
    },
  };
  vi.stubGlobal('window', win);
  vi.stubGlobal('document', doc);
  vi.stubGlobal('navigator', { sendBeacon: vi.fn(() => true) });
  vi.stubGlobal('XMLHttpRequest', class { open() {} send() {} });
  vi.stubGlobal('HTMLImageElement', class {});
  return { local, session, cookies, reload, win, emit: (type: string, event: object) => win.dispatchEvent({ type, ...event }) };
}

const DAY = 24 * 60 * 60 * 1000;
const stored = (over: Record<string, unknown> = {}) => JSON.stringify({ version: 2, necessary: true, analytics: true, marketing: true, timestamp: new Date().toISOString(), ...over });
const seedTools = (b: ReturnType<typeof browser>) => {
  for (const name of ['_clck', '_clsk', '_gcl_au']) b.cookies.set(name, 'x');
  b.local.set('_gcl_ls', 'x');
  b.session.set('_cltk', 'x');
};

let consent: Consent;
beforeEach(async () => { vi.resetModules(); consent = await import('./consent'); });
afterEach(() => { vi.unstubAllGlobals(); });

describe('readConsent', () => {
  it('accepts only a current-version choice that is less than six months old', () => {
    const b = browser();
    const invalid: (string | null)[] = [
      null, 'true', 'null', '[2]', '{broken',
      JSON.stringify({ necessary: true, analytics: true, functional: true, timestamp: '2026-08-01T10:00:00.000Z' }),
      stored({ version: 1 }), stored({ version: '2' }), stored({ timestamp: undefined }), stored({ timestamp: 1764547200000 }),
      stored({ timestamp: new Date(Date.now() + 30 * DAY).toISOString() }),
      stored({ timestamp: new Date(Date.now() - 184 * DAY).toISOString() }),
    ];
    for (const raw of invalid) {
      if (raw === null) b.local.delete(consent.CONSENT_KEY); else b.local.set(consent.CONSENT_KEY, raw);
      expect(consent.readConsent(), String(raw)).toBeNull();
      expect(consent.hasConsent('analytics')).toBe(false);
      expect(consent.hasConsent('marketing')).toBe(false);
    }
    b.local.set(consent.CONSENT_KEY, stored({ timestamp: new Date(Date.now() - 182 * DAY).toISOString() }));
    expect(consent.readConsent()).toMatchObject({ analytics: true, marketing: true });
  });

  it('treats anything but a real true as off', () => {
    const b = browser();
    b.local.set(consent.CONSENT_KEY, stored({ analytics: 'true', marketing: 1 }));
    expect(consent.readConsent()).toMatchObject({ analytics: false, marketing: false });
  });
});

describe('saveConsent', () => {
  it('stores a versioned choice and tells the tools, without a reload, when nothing is withdrawn', () => {
    const b = browser();
    const changed = vi.fn();
    b.win.addEventListener(consent.CONSENT_CHANGE_EVENT, changed);
    consent.saveConsent({ analytics: true, marketing: false });
    expect(JSON.parse(b.local.get(consent.CONSENT_KEY)!)).toMatchObject({ version: 2, analytics: true, marketing: false });
    expect(changed).toHaveBeenCalledTimes(1);
    expect(b.reload).not.toHaveBeenCalled();
    consent.saveConsent({ analytics: true, marketing: false });
    expect(b.reload).not.toHaveBeenCalled();
  });

  it('deletes cookies left by an old consent when the visitor declines', () => {
    const b = browser();
    b.local.set(consent.CONSENT_KEY, JSON.stringify({ necessary: true, analytics: true, timestamp: '2026-08-01T10:00:00.000Z' }));
    seedTools(b);
    consent.saveConsent({ analytics: false, marketing: false });
    expect([...b.cookies.keys()]).toEqual([]);
    expect(b.local.has('_gcl_ls')).toBe(false);
    expect(b.session.has('_cltk')).toBe(false);
    expect(b.reload).not.toHaveBeenCalled();
  });

  it('on withdrawal silences the tools, deletes only the withdrawn category and reloads', async () => {
    const b = browser();
    b.local.set(consent.CONSENT_KEY, stored());
    seedTools(b);
    const beacon = (navigator as unknown as { sendBeacon: ReturnType<typeof vi.fn> }).sendBeacon;
    const fetchBefore = b.win.fetch;
    consent.saveConsent({ analytics: true, marketing: false });
    expect(b.reload).toHaveBeenCalledTimes(1);
    expect([...b.cookies.keys()].sort()).toEqual(['_clck', '_clsk']);
    expect(b.local.has('_gcl_ls')).toBe(false);
    expect(b.session.has('_cltk')).toBe(true);
    // Nothing more may leave for the tools between the click and the reload.
    expect(navigator.sendBeacon('https://o.clarity.ms/collect', 'x')).toBe(true);
    expect(beacon).not.toHaveBeenCalled();
    await window.fetch('https://www.google.com/ccm/collect');
    await window.fetch('https://pagead2.googlesyndication.com/ccm/collect');
    expect(fetchBefore).not.toHaveBeenCalled();
    await window.fetch('https://www.renuir.com/api/leads');
    expect(fetchBefore).toHaveBeenCalledTimes(1);
  });

  it('withdrawing everything deletes everything', () => {
    const b = browser();
    b.local.set(consent.CONSENT_KEY, stored());
    seedTools(b);
    consent.saveConsent({ analytics: false, marketing: false });
    expect([...b.cookies.keys()]).toEqual([]);
    expect(b.session.has('_cltk')).toBe(false);
    expect(b.reload).toHaveBeenCalledTimes(1);
  });

  it('honours a withdrawal even when the browser refuses to write it', () => {
    const b = browser();
    b.local.set(consent.CONSENT_KEY, stored());
    seedTools(b);
    b.win.localStorage.setItem = () => { throw new Error('quota'); };
    consent.saveConsent({ analytics: false, marketing: false });
    expect(consent.readConsent()).toMatchObject({ analytics: false, marketing: false });
    expect(consent.hasConsent('analytics')).toBe(false);
    // The old stored yes is gone, so it cannot come back after the reload.
    expect(b.local.has(consent.CONSENT_KEY)).toBe(false);
    expect([...b.cookies.keys()]).toEqual([]);
    expect(b.reload).toHaveBeenCalledTimes(1);
  });

  it('reloads once when several tools react to the same withdrawal', () => {
    const b = browser();
    b.local.set(consent.CONSENT_KEY, stored());
    consent.stopOptionalTools();
    consent.stopOptionalTools();
    consent.stopOptionalTools();
    expect(b.reload).toHaveBeenCalledTimes(1);
  });

  it('removes a stored record that no longer counts', () => {
    const b = browser();
    b.local.set(consent.CONSENT_KEY, stored({ version: 1 }));
    expect(consent.readConsent()).toBeNull();
    expect(b.local.has(consent.CONSENT_KEY)).toBe(false);
  });

  it('still records the answer for this page when the browser refuses storage', () => {
    const b = browser({ storageThrows: true });
    expect(consent.readConsent()).toBeNull();
    expect(() => consent.saveConsent({ analytics: false, marketing: false })).not.toThrow();
    expect(consent.readConsent()).toMatchObject({ analytics: false, marketing: false });
    expect(() => consent.saveConsent({ analytics: true, marketing: false })).not.toThrow();
    expect(consent.hasConsent('analytics')).toBe(true);
    expect(b.reload).not.toHaveBeenCalled();
  });
});

describe('clearUnconsentedStorage', () => {
  it('removes leftovers when there is no valid consent and keeps what is agreed to', () => {
    const b = browser();
    seedTools(b);
    consent.clearUnconsentedStorage();
    expect([...b.cookies.keys()]).toEqual([]);
    b.local.set(consent.CONSENT_KEY, stored({ marketing: false }));
    seedTools(b);
    consent.clearUnconsentedStorage();
    expect([...b.cookies.keys()].sort()).toEqual(['_clck', '_clsk']);
  });
});

describe('watchConsent', () => {
  it('reloads a tab whose running tool was withdrawn in another tab, and only then', () => {
    const b = browser();
    b.local.set(consent.CONSENT_KEY, stored());
    const onChange = vi.fn();
    const stop = consent.watchConsent(onChange, () => true, 'analytics');
    b.emit('storage', { key: 'something-else' });
    expect(onChange).not.toHaveBeenCalled();
    b.emit('storage', { key: consent.CONSENT_KEY });
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(b.reload).not.toHaveBeenCalled();
    b.local.set(consent.CONSENT_KEY, stored({ analytics: false }));
    b.emit('storage', { key: consent.CONSENT_KEY });
    expect(b.reload).toHaveBeenCalledTimes(1);
    stop();
    b.emit('storage', { key: consent.CONSENT_KEY });
    expect(b.reload).toHaveBeenCalledTimes(1);
  });
});
