import { afterEach, describe, expect, it, vi } from 'vitest';
import { buildProxyUrl, fetchTextWithCache, getCorsProxyUrl } from './data-cache';

describe('buildProxyUrl', () => {
  it('does not proxy app-local URLs', () => {
    expect(buildProxyUrl('/data/simcity_news_tickers.json')).toBe(
      '/data/simcity_news_tickers.json',
    );
    expect(buildProxyUrl('data/simcity_news_tickers.json')).toBe('data/simcity_news_tickers.json');
  });

  it('does not proxy same-origin absolute URLs', () => {
    const sameOriginUrl = new URL(
      '/data/simcity_news_tickers.json',
      window.location.href,
    ).toString();

    expect(buildProxyUrl(sameOriginUrl)).toBe(sameOriginUrl);
  });

  it('proxies external HTTP URLs when a proxy is configured', () => {
    const targetUrl = 'https://example.com/feed.json';
    const proxyUrl = getCorsProxyUrl();

    if (!proxyUrl) {
      expect(buildProxyUrl(targetUrl)).toBe(targetUrl);
      return;
    }

    const base = proxyUrl.replace(/\/?\??(?:url=)?$/i, '');
    expect(buildProxyUrl(targetUrl)).toBe(`${base}/?url=${encodeURIComponent(targetUrl)}`);
  });
});

describe('fetchTextWithCache', () => {
  it('names only the provider when a request fails, never the key in its address', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('', { status: 401 })));
    const failure = fetchTextWithCache('https://api.example.com/private/room?appid=SECRET', { allowStale: false });
    await expect(failure).rejects.toThrow(/^api\.example\.com answered with error 401$/);
    vi.unstubAllGlobals();
  });

  afterEach(() => vi.unstubAllGlobals());

  it('shares one request between widgets asking for the same URL at once', async () => {
    const fetchMock = vi.fn(async () => new Response('data'));
    vi.stubGlobal('fetch', fetchMock);
    const results = await Promise.all(['a', 'b', 'c'].map((cacheKey) =>
      fetchTextWithCache('https://example.com/shared', { cacheKey })));
    expect(results.map((result) => result.text)).toEqual(['data', 'data', 'data']);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('retries after a shared failure and keeps custom requests separate', async () => {
    const fetchMock = vi.fn(async () => new Response('no', { status: 503 }));
    vi.stubGlobal('fetch', fetchMock);
    const failing = 'https://example.com/failing';
    await Promise.allSettled([fetchTextWithCache(failing), fetchTextWithCache(failing)]);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    fetchMock.mockImplementation(async () => new Response('ok'));
    expect((await fetchTextWithCache(failing)).text).toBe('ok');
    await Promise.all([1, 2].map((id) => fetchTextWithCache('https://example.com/post', {
      cacheKey: `post-${id}`, fetchInit: { method: 'POST', body: String(id) } })));
    expect(fetchMock).toHaveBeenCalledTimes(4);
  });
});
