import { describe, expect, it, vi } from 'vitest';
import { SAVE_DELAY_MS } from '../../src/gallery/cache-writer';
import {
  FAILED_TTL_MS,
  FOUND_TTL_MS,
  MAX_PAGE_BYTES,
  MAX_REQUESTS,
  MISSING_TTL_MS,
  WebPreviews,
  findPreviewImage,
  isPublicWebUrl,
  type LocalArea,
} from '../../src/gallery/web-previews';

const PAGE = 'https://site.example/articles/1';

describe('findPreviewImage', () => {
  it('takes og:image:secure_url, og:image, og:image:url, twitter:image, twitter:image:src, then image_src, in that order', () => {
    const tags = [
      '<link rel="image_src" href="/link.png">',
      '<meta name="twitter:image:src" content="/tsrc.png">',
      '<meta name="twitter:image" content="/twitter.png">',
      '<meta property="og:image:url" content="/ogurl.png">',
      '<meta property="og:image" content="/og.png">',
      '<meta property="og:image:secure_url" content="/secure.png">',
    ];
    const expected = ['/secure.png', '/og.png', '/ogurl.png', '/twitter.png', '/tsrc.png', '/link.png'];
    for (let count = tags.length; count >= 1; count -= 1) {
      const html = `<html><head>${tags.slice(0, count).join('')}</head></html>`;
      expect(findPreviewImage(html, PAGE)).toBe(new URL(expected[tags.length - count]!, PAGE).href);
    }
  });

  it('reads attributes in any order, quoting or case, decodes entities, and resolves against the page', () => {
    expect(findPreviewImage(`<META CONTENT='a.png?x=1&amp;y=2' PROPERTY=og:image>`, PAGE)).toBe('https://site.example/articles/a.png?x=1&y=2');
    expect(findPreviewImage('<meta content=//cdn.example/b.jpg name="twitter:image"/>', PAGE)).toBe('https://cdn.example/b.jpg');
    expect(findPreviewImage('<link href="c.png" rel="Shortcut image_src">', PAGE)).toBe('https://site.example/articles/c.png');
    expect(findPreviewImage('<meta property="og:image" content="  https://x.example/&#x61;.png ">', PAGE)).toBe('https://x.example/a.png');
  });

  it('takes the first of repeated tags and skips ones that are not http(s) images', () => {
    expect(findPreviewImage('<meta property="og:image" content="/1.png"><meta property="og:image" content="/2.png">', PAGE)).toBe(
      'https://site.example/1.png',
    );
    expect(findPreviewImage('<meta property="og:image" content="javascript:alert(1)"><meta name="twitter:image" content="/t.png">', PAGE)).toBe(
      'https://site.example/t.png',
    );
    expect(findPreviewImage('<meta property="og:image" content="data:image/png;base64,AAAA">', PAGE)).toBeUndefined();
    expect(findPreviewImage('<meta property="og:image" content="">', PAGE)).toBeUndefined();
  });

  it('keeps ">" inside a quoted value as part of it', () => {
    expect(findPreviewImage('<meta property="og:image" content="https://a.example/x.png?a>b">', PAGE)).toBe('https://a.example/x.png?a%3Eb');
    expect(findPreviewImage("<meta content='/y.png?q=>' property='og:image'>", PAGE)).toBe('https://site.example/y.png?q=%3E');
  });

  it('skips text that is not markup: titles, text areas, and comments or scripts left open to the end', () => {
    expect(findPreviewImage('<title><meta property="og:image" content="/t.png"></title>', PAGE)).toBeUndefined();
    expect(findPreviewImage('<textarea><meta property="og:image" content="/ta.png"></textarea>', PAGE)).toBeUndefined();
    expect(findPreviewImage('<!-- open <meta property="og:image" content="/c.png">', PAGE)).toBeUndefined();
    expect(findPreviewImage('<script>let a = 1; <meta property="og:image" content="/s.png">', PAGE)).toBeUndefined();
    expect(findPreviewImage('<title>x</title><meta property="og:image" content="/after.png">', PAGE)).toBe('https://site.example/after.png');
  });

  it('reads "<" inside attribute values as text, and tells custom elements from text elements', () => {
    for (const text of ['How to use <title> well', 'a <script> b', 'x <!-- y', '<textarea>']) {
      expect(findPreviewImage(`<meta property="og:description" content="${text}"><meta property="og:image" content="/img.png">`, PAGE)).toBe(
        'https://site.example/img.png',
      );
    }
    expect(findPreviewImage('<title-x>a</title-x><meta property="og:image" content="/td.png">', PAGE)).toBe('https://site.example/td.png');
    expect(findPreviewImage('<TITLE>x</Title ><meta property="og:image" content="/u.png">', PAGE)).toBe('https://site.example/u.png');
    expect(findPreviewImage('<script>let s = "</scr" + "ipt>";</script><meta property="og:image" content="/ok.png">', PAGE)).toBe(
      'https://site.example/ok.png',
    );
  });

  it('ends the empty comments "<!-->" and "<!--->" right there', () => {
    for (const comment of ['<!-->', '<!--->']) {
      expect(findPreviewImage(`${comment}<meta property="og:image" content="/img.png">`, PAGE)).toBe('https://site.example/img.png');
    }
    expect(findPreviewImage('<!---- x --><meta property="og:image" content="/after.png">', PAGE)).toBe('https://site.example/after.png');
    expect(findPreviewImage('<!-- -> <meta property="og:image" content="/in.png"> -->', PAGE)).toBeUndefined();
  });

  it('ends a comment at "--!>" too, whichever end comes first', () => {
    expect(findPreviewImage('<!-- x --!><meta property="og:image" content="/img.png">', PAGE)).toBe('https://site.example/img.png');
    expect(findPreviewImage('<!-- --!> <meta property="og:image" content="/a.png"> -->', PAGE)).toBe('https://site.example/a.png');
    expect(findPreviewImage('<!-- --> <meta property="og:image" content="/b.png"> --!>', PAGE)).toBe('https://site.example/b.png');
    expect(findPreviewImage('<!-- -!> <meta property="og:image" content="/in.png"> -->', PAGE)).toBeUndefined();
  });

  it('keeps quotes inside an unquoted value as part of it', () => {
    expect(findPreviewImage("<meta property=og:image content=/it's.png><meta name=x content='y'>", PAGE)).toBe("https://site.example/it's.png");
  });

  it('reads a broken page of a megabyte quickly', () => {
    const pages = [
      '<meta '.repeat(180_000),
      '<meta content="'.repeat(70_000),
      '<title>'.repeat(150_000),
      '<!--'.repeat(250_000),
      '<a b=c '.repeat(150_000),
      // Many comments closed one way only: the other end is never there.
      '<!-- c -->'.repeat(100_000),
      '<!-- c --!>'.repeat(90_000),
      '<a b="c">'.repeat(110_000) + '<a d="',
    ];
    for (const html of pages) {
      const started = performance.now();
      expect(findPreviewImage(html, PAGE)).toBeUndefined();
      expect(performance.now() - started).toBeLessThan(1000);
    }
  });

  it('ignores tags in comments, scripts and styles, and pages without one', () => {
    expect(findPreviewImage('<!-- <meta property="og:image" content="/c.png"> -->', PAGE)).toBeUndefined();
    expect(findPreviewImage('<script>document.write(\'<meta property="og:image" content="/s.png">\')</script>', PAGE)).toBeUndefined();
    expect(findPreviewImage('<style>/* <meta property="og:image" content="/y.png"> */</style>', PAGE)).toBeUndefined();
    expect(findPreviewImage('<html><head><title>x</title></head></html>', PAGE)).toBeUndefined();
    expect(findPreviewImage('', PAGE)).toBeUndefined();
  });
});

describe('isPublicWebUrl', () => {
  it('accepts http and https addresses only', () => {
    expect(isPublicWebUrl('https://a.example/a.png')).toBe(true);
    expect(isPublicWebUrl('http://a.example/a.png')).toBe(true);
    for (const value of ['data:image/png;base64,AA', 'javascript:x', 'ftp://a.example/a.png', '/a.png', '', null, 3]) {
      expect(isPublicWebUrl(value)).toBe(false);
    }
  });

  it('refuses hosts on the local network: single names and local name endings', () => {
    for (const host of ['localhost', 'LOCALHOST.', 'localhost..', 'printer.local..', 'intranet', 'a.localhost', 'printer.local', 'db.internal', 'nas.lan', 'r.home.arpa', 'wiki.intranet']) {
      expect(isPublicWebUrl(`http://${host}/`)).toBe(false);
    }
    for (const host of ['example.com', 'example.com.', 'local.example', 'my-lan.example', 'a.localhost.example']) {
      expect(isPublicWebUrl(`http://${host}/`)).toBe(true);
    }
  });

  it('refuses private, loopback, link-local and reserved IPv4, in any notation, at the edges of each range', () => {
    const local = [
      '0.0.0.0', '10.0.0.0', '10.255.255.255', '100.64.0.0', '100.127.255.255', '127.0.0.1', '169.254.169.254',
      '172.16.0.0', '172.31.255.255', '192.0.0.1', '192.168.0.1', '198.18.0.0', '198.19.255.255', '224.0.0.1',
      '240.0.0.1', '255.255.255.255', '0x7f.1', '2130706433', '0177.0.0.1',
    ];
    for (const host of local) expect(isPublicWebUrl(`http://${host}/`)).toBe(false);
    const open = ['1.1.1.1', '9.255.255.255', '11.0.0.0', '100.63.255.255', '100.128.0.0', '172.15.255.255', '172.32.0.0',
      '192.0.1.0', '192.167.255.255', '192.169.0.0', '198.17.255.255', '198.20.0.0', '223.255.255.255'];
    for (const host of open) expect(isPublicWebUrl(`http://${host}/`)).toBe(true);
  });

  it('takes global unicast IPv6 (2000::/3) only', () => {
    for (const host of ['[::1]', '[::]', '[fc00::1]', '[fd12::1]', '[fe80::1]', '[::ffff:127.0.0.1]', '[::ffff:8.8.8.8]', '[ff02::1]', '[4000::1]', '[20::1]', '[2::1]', '[3ff::1]', '[1fff::1]']) {
      expect(isPublicWebUrl(`http://${host}/`)).toBe(false);
    }
    for (const host of ['[2001:db8::1]', '[2606:4700::1111]', '[3fff::1]', '[2000::]']) expect(isPublicWebUrl(`http://${host}/`)).toBe(true);
  });
});

function fakeArea(initial: Record<string, unknown> = {}): LocalArea & { data: Record<string, unknown> } {
  const data = { ...initial };
  return { data, get: async () => ({ ...data }), set: async (items) => void Object.assign(data, items), remove: async (keys) => keys.forEach((key) => delete data[key]) };
}

function page(html: string, init: ResponseInit & { url?: string } = {}): Response {
  const response = new Response(html, { status: 200, headers: { 'content-type': 'text/html; charset=utf-8' }, ...init });
  if (init.url) Object.defineProperty(response, 'url', { value: init.url });
  return response;
}

/**
 * A page whose body comes in `parts`, each given only when the page asks to read on (no part read
 * ahead), and how many parts were asked for (the one after the last closes it).
 */
function pagedPage(parts: readonly (string | Uint8Array)[]): { response: Response; pulled: () => number } {
  let pulled = 0;
  const body = new ReadableStream<Uint8Array>(
    {
      pull(controller) {
        const part = parts[pulled];
        pulled += 1;
        if (part === undefined) controller.close();
        else controller.enqueue(typeof part === 'string' ? new TextEncoder().encode(part) : part);
      },
    },
    { highWaterMark: 0 },
  );
  return { response: new Response(body, { headers: { 'content-type': 'text/html; charset=utf-8' } }), pulled: () => pulled };
}

/** A fetch that answers only once it is cut off (its signal aborted), with the error fetch gives then. */
function untilAborted(_url: string, init: RequestInit): Promise<Response> {
  return new Promise((_resolve, reject) => init.signal!.addEventListener('abort', () => reject(new DOMException('aborted', 'AbortError'))));
}

/** Lets everything waiting on promises settled so far run on. */
const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

describe('WebPreviews', () => {
  it('fetches the page without cookies, finds its image against the final address, and caches it', async () => {
    const area = fakeArea();
    const asked: [string, RequestInit][] = [];
    const previews = new WebPreviews(
      area,
      async (url, init) => {
        asked.push([url, init]);
        return page('<meta property="og:image" content="img.png">', { url: 'https://moved.example/dir/page' });
      },
      () => 1000,
    );
    expect(await previews.request('KEY00001', PAGE)).toBe('https://moved.example/dir/img.png');
    expect(asked).toHaveLength(1);
    expect(asked[0]![0]).toBe(PAGE);
    expect(asked[0]![1]).toMatchObject({ credentials: 'omit', redirect: 'follow', referrerPolicy: 'no-referrer' });
    await previews.flush();
    expect(area.data).toEqual({ 'og:KEY00001': { u: 'https://moved.example/dir/img.png', t: 1000 } });

    const again = new WebPreviews(area, async () => {
      throw new Error('not asked');
    }, () => 2000);
    await again.load();
    expect(again.get('KEY00001')).toBe('https://moved.example/dir/img.png');
  });

  it('counts pages that are not HTML, HTTP errors and pages without an image as none, for 7 days', async () => {
    let now = 0;
    const answers: Record<string, () => Response> = {
      json: () => page('{"og:image":"x"}', { headers: { 'content-type': 'application/json' } }),
      error: () => page('<meta property="og:image" content="/a.png">', { status: 404 }),
      plain: () => page('<html></html>'),
      xhtml: () => page('<meta property="og:image" content="/x.png"/>', { headers: { 'content-type': 'application/xhtml+xml' } }),
    };
    const area = fakeArea();
    const previews = new WebPreviews(area, async (url) => answers[new URL(url).pathname.slice(1)]!(), () => now);
    expect(await previews.request('K-json00', 'https://s.example/json')).toBeNull();
    expect(await previews.request('K-error0', 'https://s.example/error')).toBeNull();
    expect(await previews.request('K-plain0', 'https://s.example/plain')).toBeNull();
    expect(await previews.request('K-xhtml0', 'https://s.example/xhtml')).toBe('https://s.example/x.png');
    await previews.flush();
    expect(area.data['og:K-json00']).toEqual({ u: null, t: 0 });
    now = MISSING_TTL_MS - 1;
    expect(previews.get('K-error0')).toBeNull();
    now = MISSING_TTL_MS;
    expect(previews.get('K-error0')).toBeUndefined();
    expect(previews.get('K-xhtml0')).toBe('https://s.example/x.png');
    now = FOUND_TTL_MS;
    expect(previews.get('K-xhtml0')).toBeUndefined();
  });

  it('counts a failed request as none for a day', async () => {
    let now = 0;
    const area = fakeArea();
    const previews = new WebPreviews(area, async () => Promise.reject(new TypeError('Failed to fetch')), () => now);
    expect(await previews.request('KEY00001', PAGE)).toBeNull();
    await previews.flush();
    expect(area.data['og:KEY00001']).toEqual({ u: null, t: 0, e: 1 });
    now = FAILED_TTL_MS - 1;
    expect(previews.get('KEY00001')).toBeNull();
    now = FAILED_TTL_MS;
    expect(previews.get('KEY00001')).toBeUndefined();
  });

  it('gives up after 10 seconds', async () => {
    const realSetTimeout = globalThis.setTimeout;
    // Time out at once.
    globalThis.setTimeout = ((callback: () => void) => realSetTimeout(callback, 0)) as typeof setTimeout;
    try {
      const previews = new WebPreviews(fakeArea(), (_url, init) =>
        new Promise((_resolve, reject) => init.signal!.addEventListener('abort', () => reject(new DOMException('aborted', 'AbortError')))),
      );
      expect(await previews.request('KEY00001', PAGE)).toBeNull();
    } finally {
      globalThis.setTimeout = realSetTimeout;
    }
  });

  it('reads only the first megabyte of a page', async () => {
    let pulled = 0;
    const filler = new Uint8Array(64 * 1024).fill(0x20);
    const body = new ReadableStream<Uint8Array>({
      pull(controller) {
        pulled += filler.length;
        if (pulled > MAX_PAGE_BYTES * 4) controller.close();
        else controller.enqueue(pulled > MAX_PAGE_BYTES ? new TextEncoder().encode('<meta property="og:image" content="/late.png">') : filler);
      },
    });
    const previews = new WebPreviews(fakeArea(), async () => new Response(body, { headers: { 'content-type': 'text/html' } }));
    expect(await previews.request('KEY00001', PAGE)).toBeNull();
    expect(pulled).toBeLessThanOrEqual(MAX_PAGE_BYTES + filler.length * 2);
  });

  it('decodes the page in the charset its type names', async () => {
    const latin1 = new Uint8Array([...new TextEncoder().encode('<meta property="og:image" content="/caf'), 0xe9, ...new TextEncoder().encode('.png">')]);
    const previews = new WebPreviews(fakeArea(), async () => new Response(latin1, { headers: { 'content-type': 'text/html; charset=ISO-8859-1' } }));
    expect(await previews.request('KEY00001', PAGE)).toBe('https://site.example/caf%C3%A9.png');
  });

  it('reads a page no further than the part holding the end of its head, in any letter case, split between two parts or not (076)', async () => {
    const head = '<html><head><meta property="og:image" content="/a.png">';
    // Named first, it would be taken if it were read.
    const late = '<meta property="og:image:secure_url" content="/late.png">';
    const pages: [string[], number][] = [
      [[`${head}</head><body>`, late], 1],
      [[`${head}</HEAD >`, late], 1],
      [[`${head}</he`, 'aD>', late], 2],
      [[`${head}</head`, '\n><body>', late], 2],
      [[head, '</head>', late], 2],
    ];
    for (const [parts, read] of pages) {
      const { response, pulled } = pagedPage(parts);
      const previews = new WebPreviews(fakeArea(), async () => response);
      expect(await previews.request('KEY00001', PAGE)).toBe('https://site.example/a.png');
      expect(pulled()).toBe(read);
    }
  });

  it('reads on past an end tag that only starts like the head\'s, to the end of the page', async () => {
    const { response, pulled } = pagedPage(['<html><head><header></header>', '<meta property="og:image" content="/a.png">']);
    const previews = new WebPreviews(fakeArea(), async () => response);
    expect(await previews.request('KEY00001', PAGE)).toBe('https://site.example/a.png');
    expect(pulled()).toBe(3);
  });

  it('reads on past the text "</head>" in a script, a comment or an attribute value, to the end tag of the head (076)', async () => {
    const image = '<meta property="og:image" content="/a.png">';
    // Named first, it would be taken if it were read.
    const late = '<meta property="og:image:secure_url" content="/late.png">';
    const pages: [string[], number][] = [
      [['<html><head><script>document.write("</head>")</script>', image, '</head><body>', late], 3],
      [['<html><head><!-- </head> -->', image, '</head><body>', late], 3],
      [['<html><head><meta name="note" content="</head>">', image, '</head><body>', late], 3],
      // The end tag after it in the same part.
      [[`<html><head><script>let end = "</head>";</script>${image}</head><body>`, late], 1],
    ];
    for (const [parts, read] of pages) {
      const { response, pulled } = pagedPage(parts);
      const previews = new WebPreviews(fakeArea(), async () => response);
      expect(await previews.request('KEY00001', PAGE)).toBe('https://site.example/a.png');
      expect(pulled()).toBe(read);
    }
  });

  it('decodes a character split between two parts of the page', async () => {
    const start = new TextEncoder().encode('<meta property="og:image" content="/caf');
    const end = new TextEncoder().encode('.png"></head>');
    const { response } = pagedPage([new Uint8Array([...start, 0xc3]), new Uint8Array([0xa9, ...end])]);
    const previews = new WebPreviews(fakeArea(), async () => response);
    expect(await previews.request('KEY00001', PAGE)).toBe('https://site.example/caf%C3%A9.png');
  });

  it('shares one request per key and runs at most four at once', async () => {
    let running = 0;
    let most = 0;
    let calls = 0;
    const previews = new WebPreviews(fakeArea(), async () => {
      calls += 1;
      running += 1;
      most = Math.max(most, running);
      await new Promise((resolve) => setTimeout(resolve, 5));
      running -= 1;
      return page('<meta property="og:image" content="/a.png">');
    });
    await Promise.all([previews.request('SAMEKEY0', PAGE), previews.request('SAMEKEY0', PAGE)]);
    expect(calls).toBe(1);
    await Promise.all(Array.from({ length: 10 }, (_, i) => previews.request(`KEY0000${i}`, PAGE)));
    expect(calls).toBe(11);
    expect(most).toBe(MAX_REQUESTS);
  });

  it('does not fetch pages on the local network', async () => {
    let calls = 0;
    const area = fakeArea();
    const previews = new WebPreviews(area, async () => {
      calls += 1;
      return page('<meta property="og:image" content="/a.png">');
    }, () => 0);
    expect(await previews.request('KEY00001', 'http://192.168.0.1/admin')).toBeNull();
    expect(await previews.request('KEY00002', 'http://localhost:8080/')).toBeNull();
    expect(calls).toBe(0);
    await previews.flush();
    expect(area.data['og:KEY00001']).toEqual({ u: null, t: 0 });
  });

  it('does not read a page that redirected onto the local network, counting it as none', async () => {
    const area = fakeArea();
    const previews = new WebPreviews(
      area,
      async () => page('<meta property="og:image" content="https://img.example/a.png">', { url: 'http://192.168.0.1/' }),
      () => 0,
    );
    expect(await previews.request('KEY00001', PAGE)).toBeNull();
    await previews.flush();
    expect(area.data['og:KEY00001']).toEqual({ u: null, t: 0 });
  });

  it('skips images on the local network for the next one named', async () => {
    expect(findPreviewImage('<meta property="og:image" content="http://10.0.0.1/a.png"><meta name="twitter:image" content="/t.png">', PAGE)).toBe(
      'https://site.example/t.png',
    );
    expect(findPreviewImage('<meta property="og:image" content="http://router/reboot">', PAGE)).toBeUndefined();
  });

  it('ignores stored entries that are malformed, not web images, or stored in the future', async () => {
    const previews = new WebPreviews(
      fakeArea({
        'og:BAD00001': 'x',
        'og:BAD00002': { u: 'javascript:alert(1)', t: 0 },
        'og:BAD00003': { u: 'https://a.example/a.png', t: 0, e: 1 },
        'og:FUTURE01': { u: 'https://a.example/a.png', t: 5000 },
        'og:LOCAL001': { u: 'http://192.168.0.1/a.png', t: 0 },
        'og:GOOD0001': { u: 'https://a.example/a.png', t: 0 },
      }),
      async () => page(''),
      () => 1000,
    );
    await previews.load();
    for (const key of ['BAD00001', 'BAD00002', 'BAD00003', 'FUTURE01', 'LOCAL001']) expect(previews.get(key)).toBeUndefined();
    expect(previews.get('GOOD0001')).toBe('https://a.example/a.png');
  });

  it('takes expired entries, and those it cannot read, out of storage as it loads; the rest stays (080)', async () => {
    const image = 'https://a.example/a.png';
    const area = fakeArea({
      'og:FOUNDOLD': { u: image, t: 0 },
      'og:FOUNDNEW': { u: image, t: 1 },
      'og:NONEOLD1': { u: null, t: FOUND_TTL_MS - MISSING_TTL_MS },
      'og:NONENEW1': { u: null, t: FOUND_TTL_MS - MISSING_TTL_MS + 1 },
      'og:FAILOLD1': { u: null, t: FOUND_TTL_MS - FAILED_TTL_MS, e: 1 },
      'og:DAMAGED1': 'x',
      'ytpl:PLa': { u: null, t: 0 },
      other: 1,
    });
    const previews = new WebPreviews(area, async () => page(''), () => FOUND_TTL_MS);
    await previews.load();
    expect(Object.keys(area.data).sort()).toEqual(['og:FOUNDNEW', 'og:NONENEW1', 'other', 'ytpl:PLa']);
    expect(previews.get('FOUNDNEW')).toBe(image);
    // Refused, nothing is said, and what is fresh is read all the same.
    const stuck: LocalArea = { ...fakeArea({ 'og:FOUNDOLD': { u: image, t: 0 }, 'og:FOUNDNEW': { u: image, t: 1 } }), remove: async () => Promise.reject(new Error('no')) };
    const others = new WebPreviews(stuck, async () => page(''), () => FOUND_TTL_MS);
    await others.load();
    expect(others.get('FOUNDNEW')).toBe(image);
  });

  it('stops every request at cancelAll: the waiting ones are not sent, the ones under way are cut off, and none is cached (076)', async () => {
    const area = fakeArea();
    const signals: AbortSignal[] = [];
    const previews = new WebPreviews(
      area,
      (url, init) => {
        signals.push(init.signal!);
        return untilAborted(url, init);
      },
      () => 0,
    );
    const keys = Array.from({ length: MAX_REQUESTS + 2 }, (_, i) => `KEY0000${i}`);
    const asked = keys.map((key, i) => previews.request(key, `https://s.example/${i}`));
    await settle();
    expect(signals).toHaveLength(MAX_REQUESTS);
    previews.cancelAll();
    expect(await Promise.all(asked)).toEqual(keys.map(() => null));
    expect(signals).toHaveLength(MAX_REQUESTS);
    expect(signals.every((signal) => signal.aborted)).toBe(true);
    await previews.flush();
    expect(area.data).toEqual({});
    for (const key of keys) expect(previews.get(key)).toBeUndefined();
  });

  it('cuts off a page being read at cancelAll, and does not cache it (076)', async () => {
    const area = fakeArea();
    let reading!: () => void;
    const read = new Promise<void>((resolve) => (reading = resolve));
    const previews = new WebPreviews(
      area,
      async (_url, init) => {
        const body = new ReadableStream<Uint8Array>({
          start(controller) {
            controller.enqueue(new TextEncoder().encode('<html><head><title>x'));
            // As fetch does: the body fails once the request is cut off.
            init.signal!.addEventListener('abort', () => controller.error(new DOMException('aborted', 'AbortError')));
          },
          // The first part read: the page waits for the next, which does not come.
          pull: () => reading(),
        });
        return new Response(body, { headers: { 'content-type': 'text/html' } });
      },
      () => 0,
    );
    const asked = previews.request('KEY00001', PAGE);
    await read;
    previews.cancelAll();
    expect(await asked).toBeNull();
    await previews.flush();
    expect(area.data).toEqual({});
    expect(previews.get('KEY00001')).toBeUndefined();
  });

  it('fetches a page again when asked for after cancelAll, even before the request stopped has ended (076)', async () => {
    const area = fakeArea();
    let calls = 0;
    const previews = new WebPreviews(
      area,
      (_url, init) => {
        calls += 1;
        if (calls > 1) return Promise.resolve(page('<meta property="og:image" content="/a.png">'));
        // The first ends a moment after it is cut off.
        return new Promise((_resolve, reject) =>
          init.signal!.addEventListener('abort', () => setTimeout(() => reject(new DOMException('aborted', 'AbortError')), 10)),
        );
      },
      () => 0,
    );
    const stopped = previews.request('KEY00001', PAGE);
    await settle();
    previews.cancelAll();
    const again = previews.request('KEY00001', PAGE);
    expect(again).not.toBe(stopped);
    expect(await again).toBe('https://site.example/a.png');
    expect(await stopped).toBeNull();
    expect(calls).toBe(2);
    // The one stopped, ended last, took nothing away from the one asked for after it.
    expect(previews.get('KEY00001')).toBe('https://site.example/a.png');
    await previews.flush();
    expect(area.data).toEqual({ 'og:KEY00001': { u: 'https://site.example/a.png', t: 0 } });
  });

  it('writes the answers that come in about the same time to storage in one write, a moment after the first (076)', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    try {
      const writes: Record<string, unknown>[] = [];
      const area: LocalArea = { get: async () => ({}), set: async (items) => void writes.push(items), remove: async () => {} };
      const previews = new WebPreviews(area, async (url) => page(`<meta property="og:image" content="${new URL(url).pathname}.png">`), () => 0);
      const found = await Promise.all(['a', 'b', 'c'].map((name) => previews.request(`KEY0000${name}`, `https://s.example/${name}`)));
      expect(found).toEqual(['https://s.example/a.png', 'https://s.example/b.png', 'https://s.example/c.png']);
      expect(writes).toEqual([]);
      await vi.advanceTimersByTimeAsync(SAVE_DELAY_MS);
      expect(writes).toEqual([
        {
          'og:KEY0000a': { u: 'https://s.example/a.png', t: 0 },
          'og:KEY0000b': { u: 'https://s.example/b.png', t: 0 },
          'og:KEY0000c': { u: 'https://s.example/c.png', t: 0 },
        },
      ]);
      // The next answer goes in a write of its own, a moment after it.
      await previews.request('KEY0000d', 'https://s.example/d');
      await vi.advanceTimersByTimeAsync(SAVE_DELAY_MS - 1);
      expect(writes).toHaveLength(1);
      await vi.advanceTimersByTimeAsync(1);
      expect(writes[1]).toEqual({ 'og:KEY0000d': { u: 'https://s.example/d.png', t: 0 } });
    } finally {
      vi.useRealTimers();
    }
  });

  it('drops the answers not written yet at close, and neither fetches nor writes from then (076: 모두 초기화)', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    try {
      const writes: Record<string, unknown>[] = [];
      const area: LocalArea = { get: async () => ({}), set: async (items) => void writes.push(items), remove: async () => {} };
      const fetched: string[] = [];
      const previews = new WebPreviews(
        area,
        async (url) => {
          fetched.push(url);
          return page(`<meta property="og:image" content="${new URL(url).pathname}.png">`);
        },
        () => 0,
      );
      expect(await previews.request('KEY0000a', 'https://s.example/a')).toBe('https://s.example/a.png');
      previews.close();
      await vi.advanceTimersByTimeAsync(SAVE_DELAY_MS);
      await previews.flush();
      expect(writes).toEqual([]);
      expect(await previews.request('KEY0000b', 'https://s.example/b')).toBeNull();
      await vi.advanceTimersByTimeAsync(SAVE_DELAY_MS);
      await previews.flush();
      expect(fetched).toEqual(['https://s.example/a']);
      expect(writes).toEqual([]);
    } finally {
      vi.useRealTimers();
    }
  });
});
