/** Historical text-similarity metric, deliberately not an acoustic pronunciation score. */
export function ipaWordMatch(targetWord: string, transcript: string) {
    const target = targetWord.toLowerCase().trim();
    const words = transcript.toLowerCase().replace(/[.,!?]/g, '').trim().split(/\s+/).filter(Boolean);
    if (!target || !words.length) return null;
    const heard = words.at(-1)!;
    let score = calculateSimilarity(target, heard);
    if (words.includes(target)) score = 100;
    else if (score < 100 && (target.includes(heard) || heard.includes(target))) score = Math.max(score, 50);
    return { score: Math.min(100, Math.max(0, score)), heard };
}
function levenshteinDistance(a: string, b: string): number {
  const matrix = [];

  for (let i = 0; i <= b.length; i++) {
    matrix[i] = [i];
  }

  for (let j = 0; j <= a.length; j++) {
    matrix[0][j] = j;
  }

  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1, // substitution
          Math.min(
            matrix[i][j - 1] + 1, // insertion
            matrix[i - 1][j] + 1 // deletion
          )
        );
      }
    }
  }

  return matrix[b.length][a.length];
}

function calculateSimilarity(str1: string, str2: string): number {
  const maxLength = Math.max(str1.length, str2.length);
  const s1 = str1?.toLowerCase() || "";
  const s2 = str2?.toLowerCase() || "";
  if (maxLength === 0) return 100;

  const distance = levenshteinDistance(s1, s2);
  const similarity = (1 - distance / maxLength) * 100;

  return Math.round(similarity);
}
