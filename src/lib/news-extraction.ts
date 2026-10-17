import { load, type CheerioAPI } from 'cheerio';
import { isNewsProfileImage } from './news-images';
import type { NewsArticle } from '@/data/newsData';

const clean = (value: string) => value.replace(/\s+/g, ' ').trim();
export function newsUrl(value: string | undefined, base: string): string | undefined {
  if (!value) return;
  try {
    const url = new URL(value, base);
    if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password) return;
    url.hash = '';
    return url.href;
  } catch { return; }
}

function structuredArticles($: CheerioAPI): Record<string, unknown>[] {
  const records: Record<string, unknown>[] = [];
  const visit = (value: unknown, depth = 0) => {
    if (!value || typeof value !== 'object' || depth > 12) return;
    if (Array.isArray(value)) { value.forEach(item => visit(item, depth + 1)); return; }
    const record = value as Record<string, unknown>;
    const types = Array.isArray(record['@type']) ? record['@type'] : [record['@type']];
    if (types.some(type => typeof type === 'string' && /^(NewsArticle|Article|BlogPosting|ReportageNewsArticle)$/.test(type))) records.push(record);
    Object.values(record).forEach(item => visit(item, depth + 1));
  };
  $('script[type="application/ld+json"]').each((_, node) => {
    try { visit(JSON.parse($(node).text())); } catch { /* malformed publisher data */ }
  });
  return records;
}
function imageValue(value: unknown): string | undefined {
  if (typeof value === 'string') return value;
  if (Array.isArray(value)) return imageValue(value[0]);
  if (value && typeof value === 'object') return imageValue((value as Record<string, unknown>).url || (value as Record<string, unknown>).contentUrl || (value as Record<string, unknown>)['@id']);
}
function meta($: CheerioAPI, names: string[]): string {
  let result = '';
  $('meta').each((_, node) => {
    const name = ($(node).attr('property') || $(node).attr('name') || '').toLowerCase();
    if (!result && names.includes(name)) result = clean($(node).attr('content') || '');
  });
  return result;
}
export function extractNewsMetadata(html: string, url: string) {
  const $ = load(html);
  const article = structuredArticles($)[0];
  return {
    title: meta($, ['og:title', 'twitter:title']) || clean(String(article?.headline || $('h1').first().text())),
    description: meta($, ['og:description', 'description', 'twitter:description']) || clean(String(article?.description || '')),
    imageUrl: newsUrl(meta($, ['og:image', 'og:image:url', 'twitter:image', 'twitter:image:src']) || imageValue(article?.image), url),
    pubDate: meta($, ['article:published_time']) || (typeof article?.datePublished === 'string' ? article.datePublished : undefined),
    isArticle: !!article || /article/i.test(meta($, ['og:type'])),
  };
}

export function extractNewsCards(html: string, url: string, source: string, limit = 15): NewsArticle[] {
  const $ = load(html);
  const base = newsUrl($('base').attr('href'), url) || url;
  const cards = new Map<string, NewsArticle>();
  const add = (link: string | undefined, title: string, description: string, imageUrl?: string, pubDate = '') => {
    if (!link || link === newsUrl(url, url) || new URL(link).origin !== new URL(url).origin) return;
    if (isNewsProfileImage(imageUrl, url)) imageUrl = undefined;
    title = clean(title);
    if (title.length < 15 || title.split(/\s+/).length < 3 || /^(read more|see all|view all|subscribe|sign in)/i.test(title)) return;
    const existing = cards.get(link);
    if (existing) {
      existing.imageUrl ||= imageUrl;
      existing.description ||= clean(description);
      return;
    }
    cards.set(link, { id: link, title, description: clean(description), link, imageUrl, pubDate: Number.isFinite(Date.parse(pubDate)) ? pubDate : '', source, sourceId: 'custom' });
  };
  for (const record of structuredArticles($)) {
    const rawLink = typeof record.url === 'string' ? record.url : imageValue(record.mainEntityOfPage);
    add(newsUrl(rawLink, base), String(record.headline || record.name || ''), String(record.description || ''), newsUrl(imageValue(record.image), base), String(record.datePublished || ''));
  }
  $('a[href]').each((_, node) => {
    const link = $(node);
    if (link.closest('nav, footer, [role="navigation"]').length || (link.closest('header').length && !link.closest('article').length)) return;
    const href = newsUrl(link.attr('href'), base);
    if (!href) return;
    // Grow only while this subtree contains one article URL. A layout wrapper
    // may be named "story" but can contain an entire column of unrelated cards.
    let container = link;
    const listTitle = link.closest('li').length && link.children('strong,b').length;
    const heading = link.closest('h1,h2,h3,h4').length || link.find('h1,h2,h3,h4').length || listTitle;
    for (let depth = 0; depth < 6; depth++) {
      const parent = container.parent();
      if (!parent.length || parent.is('body,html,nav,footer') || (listTitle && container.is('li'))) break;
      const headlines = parent.find('h1 a[href],h2 a[href],h3 a[href],h4 a[href],a[href]:has(h1,h2,h3,h4)').toArray();
      if (headlines.some(item => newsUrl($(item).attr('href'), base) !== href)) break;
      container = parent;
    }
    const linkedHeading = container.find('h1 a,h2 a,h3 a,h4 a').toArray().some(item => newsUrl($(item).attr('href'), base) === href);
    if (!heading && (!link.find('img').length || !linkedHeading)) return;
    const title = link.attr('title') || (heading ? link.text() : container.find('h1,h2,h3,h4').first().text()) || link.find('img').attr('alt') || '';
    let imageUrl: string | undefined;
    const image = container.find('img').filter((_, node) => {
      if (isNewsProfileImage($(node).attr('src') || $(node).attr('data-src'), base)) return false;
      const owner = $(node).closest('a[href]');
      return !owner.length || newsUrl(owner.attr('href'), base) === href;
    }).first();
    const picture = image.closest('picture').find('source').first();
    for (const value of [image.attr('data-src'), image.attr('data-original'), image.attr('data-lazy-src'), image.attr('data-srcset')?.split(',')[0]?.trim().split(/\s+/)[0], picture.attr('srcset')?.split(',')[0]?.trim().split(/\s+/)[0], image.attr('srcset')?.split(',')[0]?.trim().split(/\s+/)[0], image.attr('src')]) {
      imageUrl = newsUrl(value, base);
      if (imageUrl && !/\b(placeholder|spacer|transparent)\b/i.test(imageUrl)) break;
      imageUrl = undefined;
    }
    const remainingText = container.clone();
    remainingText.find('h1,h2,h3,h4,figure,figcaption,a,button,time,script,style').remove();
    const plainSummary = clean(remainingText.text());
    const summary = container.find('[class*="description"], [class*="summary"], [class*="excerpt"], [class*="sapo"]').first().text() || container.find('p').filter((_, item) => !$(item).closest('figure,figcaption').length).first().text() || (plainSummary.length >= 40 ? plainSummary : '');
    add(href, title, summary === title ? '' : summary, imageUrl, container.find('time').attr('datetime'));
  });
  return [...cards.values()].slice(0, limit);
}

/** Two workers bound remote fan-out; failures preserve usable card information. */
export async function enrichNewsCards(cards: NewsArticle[], fetchPage: (url: string) => Promise<string>): Promise<NewsArticle[]> {
  let cursor = 0;
  await Promise.all(Array.from({ length: Math.min(2, cards.length) }, async () => {
    while (cursor < cards.length) {
      const card = cards[cursor++];
      if (card.imageUrl && card.description) continue;
      try {
        const html = await fetchPage(card.link);
        if (!html) continue;
        const metadata = extractNewsMetadata(html, card.link);
        if (!card.imageUrl && !card.description && !metadata.isArticle && !metadata.title.startsWith(card.title)) { card.title = ''; continue; }
        if (!isNewsProfileImage(metadata.imageUrl, card.link)) card.imageUrl ||= metadata.imageUrl;
        card.description ||= metadata.description;
        card.pubDate ||= metadata.pubDate || '';
        // Don't import a category page's site-wide description/logo as an article.
        if (!metadata.isArticle && !card.imageUrl && !metadata.title) card.title = '';
      } catch { /* one inaccessible article must not discard the source */ }
    }
  }));
  return cards.filter(card => card.title);
}
