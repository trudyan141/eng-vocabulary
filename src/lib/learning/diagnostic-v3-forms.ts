// Frozen v3 content: saved/current questions and historical scores retain these exact items.
import {LEVELS,TAGS} from './types';
import type {DiagnosticItem} from './diagnostic';
import {DIAGNOSTIC_SCENES} from './diagnostic-scenes';

export const V3_FORMS=Array.from({length:10},(_,i)=>({version:`authored-placement-3-form-${i+1}`,number:i+1,title:['School club','Community garden','Getting around','Library life','Food and friendship','Making things','Music together','Outdoor discovery','Digital habits','Helping neighbours'][i]}));

// Reviewed situation summaries and elementary vocabulary, in scene order.
// Each summary states only the fact heard, without inventing a purpose.
const notes:[string,string,string,string,string][]=[
 ['The art club has a meeting room.','room','an indoor space','a time of day','a member of a club'],
 ['Nora supplies paper for a display.','brings','takes something to a place','throws something away','buys something online'],
 ['The drama group has a practice day.','practises','rehearses to improve','performs for paying guests','cancels its meeting'],
 ['The plants are watered in the morning.','water','give water to plants','move plants indoors','sell plants to visitors'],
 ['Ben gathers leaves for the garden.','collects','gathers things together','throws things away','cuts things into pieces'],
 ['The garden has an opening time.','gate','an entrance that can be opened','a tool for digging','a place to grow seeds'],
 ['A bus to the lake has a departure time.','leaves','departs from a place','arrives at a place','waits without moving'],
 ['Asha travels to the station by bicycle.','cycles','travels by bicycle','travels by train','walks on foot'],
 ['Visitors use the blue desk to buy tickets.','tickets','passes that allow a journey or entry','maps showing directions','receipts for returned goods'],
 ['Maps are kept on the upper floor of the library.','upstairs','on a higher floor','outside the building','below the ground floor'],
 ['Leo brings books back.','returns','brings something back','buys something new','keeps something forever'],
 ['The reading group has a meeting day.','meets','comes together as a group','sends books by post','stops working permanently'],
 ['Mina contributes soup to a shared lunch.','shared','for people to have together','kept for one person only','sold at a high price'],
 ['The cooking class has a starting time.','starts','begins','finishes','moves elsewhere'],
 ['Local apples are available at the market.','local','from the nearby area','from a distant country','grown only indoors'],
 ['People can borrow tools from the repair club.','lends','allows someone to borrow','sells to the highest bidder','repairs for a fee'],
 ['Eva makes a shelf from wood.','shelf','a flat surface for storing things','a tool for cutting wood','a cover for a window'],
 ['The workshop provides four tables.','workshop','a place for making or repairing things','a shop that sells only food','a room used only for sleeping'],
 ['The choir uses the hall for practice.','rehearses','practises before a performance','gives its final performance','sells concert tickets'],
 ['Omar is the drummer in a school band.','band','a group of musicians','a group of athletes','a group of gardeners'],
 ['A concert has a starting time and no entry charge.','free','without an entry charge','without any performers','without a starting time'],
 ['The walking group uses the bridge as a meeting place.','bridge','a structure for crossing a gap or river','a path inside a forest','a room in a public building'],
 ['Lila brings a notebook on a forest visit.','notebook','a book of pages for writing notes','a device for taking photographs','a bag for carrying food'],
 ['The nature centre has a closing time.','closes','stops admitting visitors for the day','starts admitting visitors','moves to another address'],
 ['The computer club shares six laptops.','shares','lets people use things together','keeps everything for one person','throws old equipment away'],
 ['Kai stops notifications while studying.','notifications','alerts about messages or updates','the lights in a room','the files saved on a computer'],
 ['An online meeting lasts thirty minutes.','lasts','continues for a period of time','starts after a delay','happens for the final time'],
 ['Neighbours take meals to other people.','deliver','take something to its recipient','cook something for themselves','store something for later'],
 ['Rosa brings a ladder to a neighbour.','ladder','equipment with steps for climbing','furniture used for sitting','a tool for painting walls'],
 ['A donation box is located beside the door.','donation','something given to help others','something borrowed and returned','a payment required for entry'],
];
const cautions=[
 ['only a small group took part','The sample was small.'],
 ['there was no comparison group','There was no comparison group.'],
 ['extra volunteers joined at the same time','Additional help may have influenced the result.'],
];

export const V3_ITEMS:DiagnosticItem[]=V3_FORMS.flatMap((form,f)=>LEVELS.flatMap((band,l)=>DIAGNOSTIC_SCENES[f].flatMap(([fact,question,right,wrong,purpose],n)=>{
 const [summary,word,meaning,wrongMeaning1,wrongMeaning2]=notes[f*3+n];
 const [caution,limitation]=cautions[(f+n)%3];
 const clause=fact.replace(/^(The|Visitors) /,word=>word.toLowerCase()).replace(/\.$/,'');
 const scripts=[
  fact,
  `${fact} This helps the group ${purpose}. They plan to do it again next week.`,
  `${clause[0].toUpperCase()+clause.slice(1)}, an arrangement chosen to ${purpose}. Some members still prefer a different plan.`,
  `Despite initial reservations, ${clause} as part of an effort to ${purpose}. Feedback has been favourable, although its lasting effects are still uncertain.`,
  `Although ${clause}, the decision's apparent benefits cannot be attributed solely to its stated aim of helping the group ${purpose}. In particular, ${caution}; a causal conclusion would therefore be premature.`,
  `That ${clause} reflects a deliberate attempt to ${purpose}, yet the apparent success warrants a qualified reading. Since ${caution}, neither dismissing the initiative nor treating that bounded observation as conclusive would do justice to what the evidence can sustain.`,
 ];
 const script=scripts[l],first=script.split(/(?<=[.!?])\s+/)[0];
 const topic=summary.replace(/\.$/,'');
 const gist=[summary,`${topic}, with a practical purpose.`,`${topic}, though some people prefer another plan.`,`${topic}, with positive feedback but uncertain lasting effects.`,`${topic}, but the evidence does not prove the cause of the benefits.`,`${topic}, and the limited evidence calls for a cautious interpretation.`][l];
 const gistWrong=l<2?[notes[f*3+(n+1)%3][0],notes[f*3+(n+2)%3][0]]:l<4?[`${topic}, and everyone supports the plan without reservations.`,`${topic}, but the speaker says the plan has been abandoned.`]:[`${topic}, and the evidence proves the decision alone caused the benefits.`,`${topic}, and the evidence rules out any possible benefit.`];
 const focus=l<2?word:l===2?'arrangement':l===3?'reservations':l===4?'solely':'qualified reading';
 const context=l<2?[meaning,wrongMeaning1,wrongMeaning2]:l===2?['a plan for how something is done','a disagreement that stops all activity','a report proving that a plan succeeded']:l===3?['doubts about the plan','bookings for seats at an event','promises to provide extra money']:l===4?['only, without any other cause','partly, together with other causes','temporarily, for a short time']:['a cautious interpretation with limitations','a conclusion accepted without any limits','a complete rejection of all observations'];
 const purposeEvidence=script.split(/(?<=[.!?])\s+/).find(sentence=>sentence.includes(purpose))!;
 return TAGS.map((tag,t)=>{
  const answer=tag==='connected'?first:tag==='gist'?gist:tag==='context'?context[0]:l>=4?limitation:l>=2?`To ${purpose}.`:right;
  const prompt=tag==='connected'?'Listen and write the first complete sentence.':tag==='gist'?'Which summary best captures the whole message?':tag==='context'?`What does "${focus}" mean in this recording?`:l>=4?'What limits the evidence for the claimed benefit?':l>=2?'Why was this arrangement chosen?':question;
  const detailWrong=l<2?[wrong,'The recording does not give this information.']:l>=4?['All possible causes were tested separately.','The evidence came from every member of the community.']:[`To ${DIAGNOSTIC_SCENES[f][(n+1)%3][4]}.`,`To ${DIAGNOSTIC_SCENES[f][(n+2)%3][4]}.`];
  const distractors=tag==='gist'?gistWrong:tag==='context'?context.slice(1):detailWrong;
  const options=[answer,...distractors],offset=(f+n+t+l)%3;
  const evidence=tag==='connected'?first:tag==='gist'?script:tag==='context'?(l<2?fact:script.split(/(?<=[.!?])\s+/).find(sentence=>sentence.includes(focus))!):l>=4?script.split(/(?<=[.!?])\s+/).find(sentence=>sentence.includes(caution))!:l>=2?purposeEvidence:fact;
  return {id:`${form.version}:${band}:${n}:${tag}`,level:band,tag,script,prompt,answer,options:tag==='connected'?[]:options.map((_,i)=>options[(i+offset)%3]),evidence,explanation:`${answer}\nAudio evidence: ${evidence}`};
 });
})));
