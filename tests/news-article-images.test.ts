import {test} from 'node:test';
import assert from 'node:assert/strict';
import {GET} from '../src/app/api/news/article/route';

test('article keeps editorial photos but excludes author and upvote profile images',async t=>{
 t.mock.method(console,'log',()=>{});
 t.mock.method(globalThis,'fetch',async()=>new Response(`<html><head><meta property="og:title" content="Synthetic article"><meta property="og:image" content="https://cdn-avatars.huggingface.co/author.jpg"></head><body><div class="upvotes"><img src="https://cdn-avatars.huggingface.co/reader.jpg"><img src="/avatars/user.svg"></div><main class="blog-content"><div class="byline"><img src="/uploads/person.jpg" alt="Author avatar"></div><p>A real article paragraph with enough meaningful text for reading practice and a complete description of this synthetic example.</p><p>This second paragraph adds important background and makes the article extraction pass without relying on author metadata or reader profiles.</p><figure><img src="/uploads/editorial-portrait.jpg"><figcaption>A real portrait illustrating the news story.</figcaption></figure><img src="/uploads/chart.png"></main></body></html>`));
 const response=await GET(new Request('http://localhost/api/news/article?url=https://example.com/story'));
 const data=await response.json();assert.equal(data.success,true);
 assert(!data.article.content.includes('cdn-avatars'));assert(!data.article.content.includes('/avatars/'));assert(!data.article.content.includes('/uploads/person.jpg'));
 assert(data.article.content.includes('editorial-portrait.jpg'));assert(data.article.content.includes('chart.png'));assert(!data.article.imageUrl);
});

test('legacy cached image markers remove profile URLs while keeping editorial portraits',async()=>{
 const {cleanNewsArticleImages}=await import('../src/lib/news-images');
 const cached={imageUrl:'https://cdn-avatars.huggingface.co/photo.jpg',content:'[[IMAGE:https://example.com/avatars/reader.svg]]\n\n[[IMAGE:https://example.com/news/portrait.jpg]]'};
 const clean=cleanNewsArticleImages(cached,'https://example.com');assert.equal(clean.imageUrl,undefined);assert(!clean.content.includes('/avatars/'));assert(clean.content.includes('/news/portrait.jpg'));assert(cached.content.includes('/avatars/'));
});
