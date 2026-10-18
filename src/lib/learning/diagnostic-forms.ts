import {LEVELS,TAGS,type Assessment} from './types';
import type {DiagnosticItem} from './diagnostic';
import {DIAGNOSTIC_SCENES as scenes} from './diagnostic-scenes';
import {REVIEWED_FORMS,REVIEWED_ITEMS} from './diagnostic-reviewed-forms';
import {V3_FORMS,V3_ITEMS} from './diagnostic-v3-forms';
import {V5_FORMS,V5_ITEMS} from './diagnostic-v5-forms';
import {V4_FORMS,V4_ITEMS} from './diagnostic-v4-forms';
export {V3_FORMS,V3_ITEMS,V4_FORMS,V4_ITEMS,V5_FORMS,V5_ITEMS};
export const TEST_FORMS=REVIEWED_FORMS;
export const FORM_ITEMS=REVIEWED_ITEMS;
export const LEGACY_TEST_FORMS=Array.from({length:10},(_,i)=>({version:`authored-placement-2-form-${i+1}`,number:i+1,title:['School club','Community garden','Getting around','Library life','Food and friendship','Making things','Music together','Outdoor discovery','Digital habits','Helping neighbours'][i]}));
// Original situation seeds: fact, question, answer, plausible contrast, purpose.

const cautions=[['only a small group took part','A larger sample is needed.'],['the weather changed during the trial','Weather may explain part of the change.'],['extra volunteers joined at the same time','Additional help may have influenced the result.']];
export const LEGACY_FORM_ITEMS:DiagnosticItem[]=LEGACY_TEST_FORMS.flatMap((form,f)=>LEVELS.flatMap((band,l)=>scenes[f].flatMap(([fact,question,right,wrong,purpose],n)=>{
 const [caution,limit]=cautions[(n+f)%3];
 const clause=fact.replace(/^The /,'the ').replace(/\.$/,'');
 const scripts=[fact,`${fact} This helps the group ${purpose}. They plan to do it again next week.`,`${fact.replace(/\.$/,'')}, an arrangement chosen to ${purpose}. Some members had considered a different plan and still prefer it.`, `Despite initial reservations, ${clause} as part of an effort to ${purpose}. Feedback has been favourable, although it is too early to judge its lasting effects.`, `Although ${clause}, the decision's apparent benefits cannot be attributed solely to its stated aim of helping the group ${purpose}. In particular, ${caution}; a causal conclusion would therefore be premature.`, `That ${clause} reflects a deliberate attempt to ${purpose}, yet the apparent success warrants a qualified reading. Since ${caution}, neither dismissing the initiative nor treating that bounded observation as conclusive would do justice to what the evidence can sustain.`];
 const script=scripts[l],summary=l<2?`A group makes a practical arrangement to ${purpose}.`:l<4?`A practical change has a purpose, but reactions or long-term effects remain uncertain.`:`An initiative may be useful, but the evidence does not establish that it alone caused improvement.`;
 const context=l<2?`To explain an arrangement and its purpose.`:l<4?`To explain a decision while acknowledging a reservation.`:`To distinguish promising feedback from a proven causal effect.`;
 return TAGS.map((tag,t)=>{
  const answer=tag==='connected'?script.split(/(?<=[.!?])\s+/)[0]:tag==='gist'?summary:tag==='context'?context:l>=4?limit:l>=2?`To ${purpose}.`:right;
  const prompt=tag==='connected'?'Listen and write the first complete sentence.':tag==='gist'?'Which summary best captures the whole message?':tag==='context'?'What is the speaker trying to do?':l>=4?'Why should the conclusion remain tentative?':l>=2?'Why was this arrangement chosen?':question;
  const distractors=tag==='detail'&&l<2?[wrong,'The speaker does not say.']:tag==='detail'&&l>=4?['The trial proves there can be no benefit.','All other explanations have been ruled out.']:tag==='detail'?['To cancel the activity permanently.','To exclude people from taking part.']:tag==='gist'?['The activity has been permanently cancelled.','A speaker gives instructions for repairing an engine.']:['To prove that no further evidence is necessary.','To advertise an unrelated product.'];
  const options=[answer,...distractors],offset=(f+n+t+l)%3;
  return{id:`${form.version}:${band}:${n}:${tag}`,level:band,tag,script,prompt,answer,options:tag==='connected'?[]:options.map((_,i)=>options[(i+offset)%3]),explanation:answer};
 });
})));
const speakingTasks=[
 'Describe a club or group you have joined. What did you do, and what would you change?',
 'Describe a small project that helped your community. Explain one difficulty and one possible improvement.',
 'Describe a journey that did not go as planned. Explain your choices and what you learned.',
 'Talk about a book or place where you learned something. Give an example and explain why it mattered.',
 'Describe a meal you shared with other people. Explain how you prepared and what made it memorable.',
 'Describe something you repaired or made. Explain the steps, one problem and how you solved it.',
 'Describe music or an event that brought people together. Explain its effect and give an example.',
 'Describe an outdoor experience. Explain what you noticed and what advice you would give a friend.',
 'Describe a technology habit you changed. Explain the reasons, benefits and any drawbacks.',
 'Describe a time you helped someone. Explain what was needed and what you would do differently.'
];
export function diagnosticForm(version:string){return [...TEST_FORMS,...V5_FORMS,...V4_FORMS,...V3_FORMS,...LEGACY_TEST_FORMS].find(f=>f.version===version)}
export function speakingPrompt(a:Assessment){const form=diagnosticForm(a.bankVersion);return form?speakingTasks[form.number-1]:a.startLevel==='A1'?'Describe yourself, your school and something you enjoy. Give one example.':'Describe a time you learned something difficult. Explain what happened, how you practised and what advice you would give a friend.'}
