import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GET } from '../src/app/api/news/route';

test('news pages advance past the original limit with no overlapping links and stop honestly', async t => {
  const html = `<ul>${Array.from({length:29},(_,i)=>`<li><a href="/release/${i}"><strong>Release number ${i} for language learners</strong></a><p>A synthetic release description for learners.</p><img src="/image.jpg"></li>`).join('')}</ul>`;
  t.mock.method(globalThis, 'fetch', async () => new Response(html));
  const links = new Set<string>();
  for (const [offset,count,hasMore] of [[0,12,true],[12,12,true],[24,5,false],[29,0,false]] as const) {
    const response = await GET(new Request(`http://localhost/api/news?url=https://example.com/&offset=${offset}`));
    const data = await response.json();
    assert.equal(response.status,200);assert.equal(data.articles.length,count);assert.equal(data.hasMore,hasMore);assert.equal(data.nextOffset,offset+count);
    for (const article of data.articles) { assert(!links.has(article.link));links.add(article.link); }
  }
  assert.equal(links.size,29);
});

test('pagination does not expose cards past the bounded source window', async t => {
 const html=`<ul>${Array.from({length:305},(_,i)=>`<li><a href="/release/${i}"><strong>Release number ${i} for language learners</strong></a><p>Synthetic summary.</p><img src="/image.jpg"></li>`).join('')}</ul>`;
 t.mock.method(globalThis,'fetch',async()=>new Response(html));
 for(const offset of [300,999]){
  const data=await (await GET(new Request(`http://localhost/api/news?url=https://example.com/&offset=${offset}`))).json();
  assert.equal(data.articles.length,0);assert.equal(data.hasMore,false);assert.equal(data.nextOffset,300);
 }
});
