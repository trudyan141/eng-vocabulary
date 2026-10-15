# Findings
Reproduction evidence: user screenshots + current code. today-news forces gray-950 gradient; SpeakerIcon hardcodes blue/red-900 translucent backgrounds; DiagnosticIntro panel touches action row. News API sets every description to empty, excludes semantic article from nearest container lookup, uses src before lazy source, parses OG with narrow double-quote regex, treats navigation as news. Live DTiNews HTML (ignored .local/news-theme-fix/dtinews.html) has semantic article, separate figure/headline links and responsive images.
Existing cheerio dependency provides robust HTML selectors; official docs checked https://cheerio.js.org/docs/basics/extract/ . No new crawler service/dependency needed for these server-rendered pages. JS-only/paywalled/blocked sources remain a limitation.

## Final decisions / failed approaches
- Retained installed Cheerio; no provider key, new dependency, site-specific selector or lock change.
- Four metadata workers caused public DTiNews HTTP 429 responses. Reduced to two; successful public fetches use Next's 300-second cache. Missing/blocked metadata preserves known article headlines instead of dropping them.
- API extraction alone was insufficient: first live browser run had 15 cards but zero loaded thumbnails. Chrome reported ERR_BLOCKED_BY_ORB with the app Referer. The same image returned HTTP 200 image/webp and naturalWidth=483 with referrerPolicy=no-referrer. Applied to both thumbnails and article hero images for all publishers. Non-generated article images no longer enter the generated-image placeholder retry loop.
- Parser supports semantic article/heading cards, separate photo/headline anchors, lazy src/data-src/srcset/picture, relative/protocol-relative URLs, JSON-LD graphs, reversed/single-quoted meta attributes, and unlabelled summary divs. Excludes caption text/navigation/category labels. Does not fabricate publication timestamps.
- Cache namespace v3 avoids displaying prior five-minute v2 cards with empty metadata; learner histories and source list are preserved.
- Whole-checkout git diff --check reports pre-existing whitespace at src/components/settings/GeminiSettings.tsx:24; outside this task, preserved.

Final public browser run after successful-cache reuse: DTiNews 15 articles,15 images,15 descriptions and15 decoded images; captured in .local/news-theme-fix/live-browser-result.json. No mocks in that add-source journey.
