import { LEVELS, TAGS } from './types';
import type { DiagnosticItem } from './diagnostic';
import { V5_FORMS, V5_ITEMS } from './diagnostic-v5-forms';
import { FOURTH_DISTRACTORS } from './diagnostic-four-choices';

export const REVIEWED_FORMS = V5_FORMS.map(form => ({ ...form, version: form.version.replace('-5-', '-6-') }));

/** V6 retains scripts/keys/evidence; historical v5 items remain immutable. */
export const REVIEWED_ITEMS: DiagnosticItem[] = V5_ITEMS.map(item => {
 const [version, , sceneText] = item.id.split(':'), scene = Number(sceneText);
 const form = V5_FORMS.findIndex(form => form.version === version), band = LEVELS.indexOf(item.level);
 const [gist, detail, context, purpose, advancedContext, advancedDetail] = FOURTH_DISTRACTORS[form * 3 + scene];
 const fourth = item.tag === 'gist' ? gist : item.tag === 'context' ? band < 2 ? context : band === 2 ? purpose.replace(/^To /, '').replace(/\.$/, '') : advancedContext : band < 2 ? detail : band < 4 ? purpose : advancedDetail;
 const offset = (form + scene + TAGS.indexOf(item.tag) + band) % 4;
 // Restore key-first ordering before rotating to balance the key over A–D.
 const options = [item.answer, ...item.options.filter(option => option !== item.answer), fourth];
 return { ...item, id: item.id.replace('authored-placement-5-', 'authored-placement-6-'), options: item.tag === 'connected' ? [] : options.map((_, index) => options[(index + offset) % 4]) };
});
