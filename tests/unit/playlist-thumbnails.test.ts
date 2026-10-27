import { describe, expect, it } from 'vitest';
import { FOUND_TTL_MS, MAX_REQUESTS, MISSING_TTL_MS, PlaylistThumbnails, type LocalArea } from '../../src/gallery/playlist-thumbnails';

const IMAGE = 'https://i.ytimg.com/vi/first/hqdefault.jpg';

function fakeArea(initial: Record<string, unknown> = {}): LocalArea & { data: Record<string, unknown> } {
  const data = { ...initial };
  return {
    data,
    get: async () => ({ ...data }),
    set: async (items) => void Object.assign(data, items),
  };
}

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
}

describe('PlaylistThumbnails', () => {
  it('asks oEmbed about the playlist, caches the thumbnail found and reads it back after load', async () => {
    const area = fakeArea();
    const asked: string[] = [];
    const thumbnails = new PlaylistThumbnails(area, async (url) => {
      asked.push(url);
      return json({ thumbnail_url: IMAGE });
    }, () => 1000);
    expect(thumbnails.get('PLa')).toBeUndefined();
    expect(await thumbnails.request('PLa')).toBe(IMAGE);
    expect(asked).toEqual(['https://www.youtube.com/oembed?url=https%3A%2F%2Fwww.youtube.com%2Fplaylist%3Flist%3DPLa&format=json']);
    expect(area.data).toEqual({ 'ytpl:PLa': { u: IMAGE, t: 1000 } });

    const again = new PlaylistThumbnails(area, async () => {
      throw new Error('not asked');
    }, () => 2000);
    await again.load();
    expect(again.get('PLa')).toBe(IMAGE);
    expect(await again.request('PLa')).toBe(IMAGE);
  });

  it('keeps a found thumbnail 30 days and a missing one a day', async () => {
    let now = 0;
    const thumbnails = new PlaylistThumbnails(fakeArea(), async (url) => (url.includes('PLgone') ? json({}, 404) : json({ thumbnail_url: IMAGE })), () => now);
    expect(await thumbnails.request('PLok')).toBe(IMAGE);
    expect(await thumbnails.request('PLgone')).toBeNull();
    now = MISSING_TTL_MS - 1;
    expect(thumbnails.get('PLgone')).toBeNull();
    now = MISSING_TTL_MS;
    expect(thumbnails.get('PLgone')).toBeUndefined();
    expect(thumbnails.get('PLok')).toBe(IMAGE);
    now = FOUND_TTL_MS;
    expect(thumbnails.get('PLok')).toBeUndefined();
  });

  it('counts errors, bodies that are not JSON and thumbnails off ytimg.com as none', async () => {
    const bodies: Record<string, () => Response> = {
      PLerror: () => json({ thumbnail_url: IMAGE }, 500),
      PLtext: () => new Response('<html>', { status: 200 }),
      PLhost: () => json({ thumbnail_url: 'https://evil.example/a.jpg' }),
      PLhttp: () => json({ thumbnail_url: 'http://i.ytimg.com/vi/a/hqdefault.jpg' }),
      PLnone: () => json({ title: 'no thumbnail' }),
      PLnull: () => json(null),
    };
    const area = fakeArea();
    const thumbnails = new PlaylistThumbnails(area, async (url) => bodies[new URL(new URL(url).searchParams.get('url')!).searchParams.get('list')!]!(), () => 5);
    for (const id of Object.keys(bodies)) expect(await thumbnails.request(id)).toBeNull();
    expect(Object.keys(area.data)).toHaveLength(Object.keys(bodies).length);
  });

  it('does not cache a failed request, so it is asked again', async () => {
    let calls = 0;
    const area = fakeArea();
    const thumbnails = new PlaylistThumbnails(area, async () => {
      calls += 1;
      if (calls === 1) throw new TypeError('Failed to fetch');
      return json({ thumbnail_url: IMAGE });
    });
    expect(await thumbnails.request('PLa')).toBeUndefined();
    expect(area.data).toEqual({});
    expect(thumbnails.get('PLa')).toBeUndefined();
    expect(await thumbnails.request('PLa')).toBe(IMAGE);
    expect(calls).toBe(2);
  });

  it('shares one request per playlist and runs at most four at once', async () => {
    let running = 0;
    let most = 0;
    let calls = 0;
    const thumbnails = new PlaylistThumbnails(fakeArea(), async () => {
      calls += 1;
      running += 1;
      most = Math.max(most, running);
      await new Promise((resolve) => setTimeout(resolve, 5));
      running -= 1;
      return json({ thumbnail_url: IMAGE });
    });
    const same = await Promise.all([thumbnails.request('PLsame'), thumbnails.request('PLsame')]);
    expect(same).toEqual([IMAGE, IMAGE]);
    expect(calls).toBe(1);

    const results = await Promise.all(Array.from({ length: 10 }, (_, i) => thumbnails.request(`PL${i}`)));
    expect(results.every((url) => url === IMAGE)).toBe(true);
    expect(calls).toBe(11);
    expect(most).toBe(MAX_REQUESTS);
  });

  it('ignores stored values that are not its entries, or whose thumbnail is not a YouTube image', async () => {
    const thumbnails = new PlaylistThumbnails(
      fakeArea({
        'ytpl:PLbad': 'x',
        'ytpl:PLhalf': { u: IMAGE },
        'ytpl:PLevil': { u: 'https://evil.example/a.jpg', t: 0 },
        'ytpl:PLok': { u: IMAGE, t: 0 },
        other: { u: IMAGE, t: 0 },
      }),
      async () => json({}),
      () => 0,
    );
    await thumbnails.load();
    expect(thumbnails.get('PLbad')).toBeUndefined();
    expect(thumbnails.get('PLhalf')).toBeUndefined();
    expect(thumbnails.get('PLevil')).toBeUndefined();
    expect(thumbnails.get('PLok')).toBe(IMAGE);
  });

  it('counts an entry stored after now (clock set back) as expired', async () => {
    const thumbnails = new PlaylistThumbnails(fakeArea({ 'ytpl:PLa': { u: IMAGE, t: 5000 } }), async () => json({}), () => 1000);
    await thumbnails.load();
    expect(thumbnails.get('PLa')).toBeUndefined();
  });

  it('does not cache an answer cut off while it is read, but caches one that is not JSON', async () => {
    const area = fakeArea();
    const cutOff = { ok: true, json: async () => Promise.reject(new TypeError('network error')) } as unknown as Response;
    const thumbnails = new PlaylistThumbnails(area, async (url) => (url.includes('PLcut') ? cutOff : new Response('<html>')), () => 0);
    expect(await thumbnails.request('PLcut')).toBeUndefined();
    expect(await thumbnails.request('PLhtml')).toBeNull();
    expect(Object.keys(area.data)).toEqual(['ytpl:PLhtml']);
  });
});
