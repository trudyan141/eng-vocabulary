import { test } from 'node:test';
import assert from 'node:assert/strict';
import { extractNewsCards, extractNewsMetadata, enrichNewsCards, newsUrl } from '../src/lib/news-extraction';

const base = 'https://example.com/news/';
test('semantic cards associate separate headline/photo links and ignore navigation', () => {
  const cards = extractNewsCards(`<nav><h2><a href="/category">CULTURE AND SPORT</a></h2></nav>
  <article><figure><a href="/one"><img src="/photo.jpg"></a></figure><h2><a href="/one">A useful story about learning English</a></h2><p>A real article summary.</p></article>`, base, 'Example');
  assert.equal(cards.length, 1);
  assert.equal(cards[0].imageUrl, 'https://example.com/photo.jpg');
  assert.equal(cards[0].description, 'A real article summary.');
});
test('lazy images, picture, srcset and relative URLs across different card layouts', () => {
  for (const image of ['<img src="data:image/gif;base64,x" data-src="../real.jpg">', '<picture><source srcset="../real.jpg 1x, ../large.jpg 2x"><img src="/placeholder.gif"></picture>', '<img srcset="../real.jpg 320w, ../large.jpg 640w">']) {
    const cards = extractNewsCards(`<div class="post-item"><h3><a href="./story">Another story from another publisher</a></h3>${image}<div class="excerpt">The summary text</div></div>`, base, 'Other');
    assert.equal(cards[0].imageUrl, 'https://example.com/real.jpg');
    assert.equal(cards[0].link, `${base}story`);
  }
});
test('metadata supports single quotes, attribute order, entities, Twitter and JSON-LD graphs', () => {
  const meta = extractNewsMetadata(`<meta content='A &amp; B' name='description'><meta content='/image.jpg' property='og:image'><script type="application/ld+json">{"@graph":[{"@type":"NewsArticle","headline":"A story headline","datePublished":"2026-10-15","image":{"url":"/json.jpg"}}]}</script>`, base);
  assert.equal(meta.description, 'A & B');
  assert.equal(meta.imageUrl, 'https://example.com/image.jpg');
  assert.equal(meta.pubDate, '2026-10-15');
  assert.equal(meta.isArticle, true);
  assert.equal(extractNewsMetadata(`<meta name="twitter:image" content="//cdn.example.com/x.jpg">`, base).imageUrl, 'https://cdn.example.com/x.jpg');
  const cards = extractNewsCards(`<script type="application/ld+json">{"@type":"ItemList","itemListElement":[{"@type":"NewsArticle","url":"/one","headline":"Structured news about the world","description":"Summary","image":[{"url":"/one.jpg"}]}]}</script>`, base, 'JSON');
  assert.equal(cards[0].description, 'Summary');
  assert.equal(cards[0].imageUrl, 'https://example.com/one.jpg');
});
test('reject unsafe image/link protocols and malformed structured data', () => {
  assert.equal(newsUrl('javascript:alert(1)', base), undefined);
  assert.equal(newsUrl('data:image/svg+xml,x', base), undefined);
  assert.deepEqual(extractNewsCards('<script type="application/ld+json">{broken</script>', base, 'Broken'), []);
});
test('enrichment caps concurrency, skips complete cards and survives individual failures', async () => {
  const cards = Array.from({length: 9}, (_, i) => ({id:String(i), title:'An interesting article title', link:`${base}${i}`, description:i === 0 ? 'Complete' : '', imageUrl:i === 0 ? '/complete.jpg' : undefined, source:'Test', sourceId:'test',pubDate:''}));
  let active = 0, peak = 0, calls = 0;
  const results = await enrichNewsCards(cards, async url => {
    calls++; peak = Math.max(peak, ++active);
    await new Promise(resolve => setTimeout(resolve, 5)); active--;
    if (url.endsWith('/8')) throw new Error('blocked');
    return `<meta property="og:type" content="article"><meta property="og:image" content="/photo.jpg"><meta name="description" content="Recovered summary">`;
  });
  assert.equal(peak, 2); assert.equal(calls, 8); assert.equal(results.length, 9);
  assert.equal(results[1].description, 'Recovered summary');
});
test('category labels inside article cards are not promoted to duplicate stories or captions', () => {
  const cards = extractNewsCards(`<article><a href="/category">National affairs</a><figure><img src="/photo.jpg"><figcaption><p>A photograph credit that is not a summary.</p></figcaption></figure><h2><a href="/story">A real story about everyday learning</a></h2><p>The actual story summary.</p></article>`,base,'Test');
  assert.equal(cards.length,1);
  assert.equal(cards[0].link,'https://example.com/story');
  assert.equal(cards[0].description,'The actual story summary.');
});
test('unlabelled summary divs work and unavailable metadata preserves headline-only stories',async()=>{
  const cards=extractNewsCards(`<article><h2><a href="/story">A useful story about everyday learning</a></h2><div>A summary without any publisher-specific class attribute.</div></article>`,base,'Test');
  assert.equal(cards[0].description,'A summary without any publisher-specific class attribute.');
  cards[0].description='';
  assert.equal((await enrichNewsCards(cards,async()=>{throw new Error('HTTP 429')})).length,1);
});
test('article headers and title suffixes work on publishers without og:type',async()=>{
  const cards=extractNewsCards('<article><header><h2><a href="/story">A useful story about everyday learning</a></h2></header></article>',base,'Test');
  assert.equal(cards.length,1);
  const enriched=await enrichNewsCards(cards,async()=>'<meta property="og:title" content="A useful story about everyday learning | Publisher"><meta name="description" content="Recovered summary"><meta property="og:image" content="/image.jpg">');
  assert.equal(enriched[0].description,'Recovered summary');
});
test('a story wrapper containing several cards never shares the first image or summary',()=>{
 const html=`<div class="story-column"><div><a href="/first"><img src="/first.jpg"></a><div><h2><a href="/first">The first story about property prices</a></h2><p>First story summary.</p></div></div><div><a href="/second"><img src="/second.jpg"></a><div><h3><a href="/second">A different story about steel prices</a></h3><p>Second story summary.</p></div></div><div><h3><a href="/third">Another story with no available image</a></h3></div></div>`;
 const cards=extractNewsCards(html,base,'Multi');
 assert.equal(cards.length,3);assert.equal(cards[0].imageUrl,'https://example.com/first.jpg');assert.equal(cards[1].imageUrl,'https://example.com/second.jpg');assert.equal(cards[1].description,'Second story summary.');assert.equal(cards[2].imageUrl,undefined);assert.equal(cards[2].description,'');
});
test('an image linked to a different article is never borrowed',()=>{
 const cards=extractNewsCards('<article><a href="/other"><img src="/wrong.jpg"></a><h2><a href="/right">The right story without its own picture</a></h2></article>',base,'Test');
 const card=cards.find(a=>a.link.endsWith('/right'))!;assert.equal(card.imageUrl,undefined);
});
test('list feed strong titles retain their own summary and exclude related tools', () => {
 const cards=extractNewsCards(`<main><ul><li><a href="/releases/one/"><strong>A new model for everyday learning</strong></a><span>Publisher · <time datetime="2026-10-16">Today</time> · <a href="/tools/model/">Related model tool</a></span><p>The first release summary for learners.</p></li><li><a href="/releases/two/"><strong>Another useful release for language learners</strong></a><p>The second release summary for learners.</p></li></ul></main>`,base,'AI/TLDR');
 assert.equal(cards.length,2);assert.equal(cards[0].description,'The first release summary for learners.');assert.equal(cards[1].description,'The second release summary for learners.');assert.equal(cards[0].pubDate,'2026-10-16');
});
