export interface AlignedWord { word: string; userWord?: string; status: 'correct' | 'incorrect' | 'missing' | 'extra' }
export interface DictationGrade { correct: boolean; words: AlignedWord[] }
const contractions: Record<string, string> = {
  "i'm": 'i am', "you're": 'you are', "we're": 'we are', "they're": 'they are',
  "i've": 'i have', "you've": 'you have', "we've": 'we have', "they've": 'they have',
  "i'll": 'i will', "you'll": 'you will', "we'll": 'we will', "they'll": 'they will',
  "don't": 'do not', "doesn't": 'does not', "didn't": 'did not', "isn't": 'is not',
  "aren't": 'are not', "wasn't": 'was not', "weren't": 'were not', "can't": 'can not',
  cannot: 'can not', "couldn't": 'could not', "won't": 'will not', "wouldn't": 'would not',
  "shouldn't": 'should not', "haven't": 'have not', "hasn't": 'has not', "hadn't": 'had not',
};
function tokens(text: string): string[] {
  return (text.normalize('NFKC').toLowerCase().replace(/[’‘]/g, "'").match(/[\p{L}\p{N}]+(?:'[\p{L}\p{N}]+)*/gu) || [])
    .flatMap(word => (contractions[word] || word).split(' '));
}
/** Levenshtein alignment keeps one omitted/inserted word from shifting the whole answer. */
export function gradeDictation(answer: string, expected: string): DictationGrade {
  const a = tokens(answer).slice(0, 400), b = tokens(expected).slice(0, 400);
  const costs = Array.from({ length: b.length + 1 }, () => new Uint16Array(a.length + 1));
  for (let i = 0; i <= b.length; i++) costs[i][0] = i;
  for (let j = 0; j <= a.length; j++) costs[0][j] = j;
  for (let i = 1; i <= b.length; i++) for (let j = 1; j <= a.length; j++) {
    costs[i][j] = Math.min(costs[i - 1][j] + 1, costs[i][j - 1] + 1, costs[i - 1][j - 1] + Number(b[i - 1] !== a[j - 1]));
  }
  const words: AlignedWord[] = []; let i = b.length, j = a.length;
  while (i || j) {
    if (i && j && costs[i][j] === costs[i - 1][j - 1] + Number(b[i - 1] !== a[j - 1])) {
      words.push({ word: b[i - 1], userWord: a[j - 1], status: b[i - 1] === a[j - 1] ? 'correct' : 'incorrect' }); i--; j--;
    } else if (j && costs[i][j] === costs[i][j - 1] + 1) { words.push({ word: a[--j], userWord: a[j], status: 'extra' }); }
    else { words.push({ word: b[--i], status: 'missing' }); }
  }
  return { correct: b.length > 0 && costs[b.length][a.length] === 0 && tokens(answer).length <= 400 && tokens(expected).length <= 400, words: words.reverse() };
}

/** Reveal one correction at the first mismatch; later matches remain hidden until the prefix is fixed. */
export function nearestDictationFeedback(grade: DictationGrade): { text: string; status: 'correct' | 'hint' | 'hidden' }[] {
  let blocked = false, hinted = false;
  return grade.words.map(word => {
    if (!blocked && word.status === 'correct') return { text: word.word, status: 'correct' as const };
    blocked = true;
    if (!hinted && word.status !== 'extra') { hinted = true; return { text: word.word, status: 'hint' as const }; }
    return { text: '*'.repeat(Math.max(1, Array.from(word.word).length)), status: 'hidden' as const };
  });
}

/** Select an explicitly accepted alternative using the fewest corrections. */
export function closestDictationGrade(response:string,answer:string,alternatives:string[]=[]):DictationGrade {
 const grades=[answer,...alternatives].map(expected=>gradeDictation(response,expected));
 return grades.reduce((best,next)=>next.words.filter(word=>word.status!=='correct').length<best.words.filter(word=>word.status!=='correct').length?next:best);
}
