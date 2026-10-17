/** Clean synthesis input only; keep the displayed/saved lesson text intact. */
export function sanitizeSpeechText(text: string): string {
  // Plain scripts keep their exact spacing and existing cache identity.
  if (!/[\p{Extended_Pictographic}\p{Regional_Indicator}\p{Emoji_Modifier}\u200D\uFE0E\uFE0F\u20E3\u{E0020}-\u{E007F}]/u.test(text)) return text;
  return text
    .replace(/([0-9#*])\uFE0F?\u20E3/gu, (_, key: string) => /[0-9]/.test(key) ? key : ' ')
    .replace(/[\p{Extended_Pictographic}\p{Regional_Indicator}\p{Emoji_Modifier}\u200D\uFE0E\uFE0F\u{E0020}-\u{E007F}]/gu, ' ')
    .replace(/[^\S\r\n]+/g, ' ')
    .replace(/ +([,.;:!?])/g, '$1')
    .replace(/^ +| +$/gm, '')
    .trim();
}
