/** Explicit profile-image signals, not face detection: editorial portraits remain valid. */
export function isNewsProfileImage(value: string | undefined, base: string): boolean {
  if (!value) return false;
  try {
    const url = new URL(value, base);
    return /(^|[.-])avatars?([.-]|$)/i.test(url.hostname)
      || /\/(?:avatars?|userpics?|profile[-_](?:pictures?|photos?)|gravatar)\//i.test(url.pathname);
  } catch { return false; }
}

/** Also applied to old local article caches, without mutating the saved record. */
export function cleanNewsArticleImages<T extends { content?: string; imageUrl?: string }>(article: T, base: string): T {
  return {
    ...article,
    imageUrl: isNewsProfileImage(article.imageUrl, base) ? undefined : article.imageUrl,
    ...(typeof article.content === 'string' ? { content: article.content.replace(/\[\[IMAGE:([^\]]+)\]\]/g, (marker, url: string) => isNewsProfileImage(url, base) ? '' : marker) } : {}),
  };
}
