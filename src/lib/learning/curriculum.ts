import {shadowPolicy} from '@/lib/shadowing/policy';
import {base,TYPE_NAMES,type Profile,type Roadmap,type Revision,type Exercise,type ExerciseType,type CEFRLevel} from './types';
import {getAllWords} from '@/services/storage';
import {createCourse,latestProfile,latestRoadmap,allRecords,putRecord,getRecord} from './repository';
const themes=['Chuyện vui ở trường','Cà phê và chuyện thường ngày','Đi chơi cùng bạn','Ý tưởng trong công việc','Khám phá nơi mới','Sức khoẻ và thói quen','Những câu chuyện đáng nhớ','Nhìn lại và tự tin tiến bước'];
const rotations:ExerciseType[][]=[['speed_listener'],['connected_speech','dictation_pro','vocab_in_context'],['shadow_master','speaking_sprint_432'],['vocab_activator','sentence_builder','forbidden_word']];
export function buildCourse(profile:Profile,words:{id:string;word:string}[]=[],prior?:{roadmapId:string;revisionId:string;reason:string;shadowingReview?:Revision['shadowingReview']}){
 const roadmapId=prior?.roadmapId||crypto.randomUUID(),revisionId=crypto.randomUUID();const exercises:Exercise[]=[];
 const days=Array.from({length:56},(_,index)=>{const dayId=`${revisionId}:day-${index+1}`,week=Math.floor(index/7)+1;const ids=rotations.map((types,block)=>{
  const type=types[index%types.length],id=crypto.randomUUID();
  const frozen=words.slice(index%Math.max(1,words.length),index%Math.max(1,words.length)+5);const fallback=['curious','practice','together','kind','learn'];
  exercises.push({...base(id),roadmapId,revisionId,dayId,profileRevisionId:profile.id,assessmentSlot:[27,55].includes(index)&&block===2,type,...(type==='shadow_master'?{shadowing:{...shadowPolicy(profile),...(prior?.shadowingReview?{support:prior.shadowingReview.support,lengthScale:prior.shadowingReview.lengthScale}:{} )},specVersion:3}:{}),difficulty:type==='shadow_master'?shadowPolicy(profile).recommendedLevel:(block<2?profile.practiceAdjustments?.[(['gist','connected','detail','context'] as const)[block]]||profile.listening:profile.speaking)||'A2',minutes:[10,15,15,20][block],title:TYPE_NAMES[type],target:(['gist','connected','detail','context'] as const)[block],wordIds:frozen.map(w=>w.id),words:frozen.length?frozen.map(w=>w.word):fallback,specVersion:type==='shadow_master'?3:1,topic:themes[week-1]});return id;
 });return {id:dayId,week,number:index+1,title:index===27?'Nhìn lại giữa kỳ':index===55?'Nhìn lại và đánh giá cuối kỳ':`${themes[week-1]} · Ngày ${index+1}`,exerciseIds:ids,review:index%7===6}});
 const roadmap:Roadmap={...base(roadmapId),activeRevisionId:revisionId,targetListening:profile.targetListening,targetSpeaking:profile.targetSpeaking,profileRevisionId:profile.id};
 const revision:Revision={...base(revisionId),...(prior?.shadowingReview?{shadowingReview:prior.shadowingReview}:{}),roadmapId,profileRevisionId:profile.id,priorRevisionId:prior?.revisionId||null,reason:prior?.reason||'Lộ trình dựa trên hồ sơ hiện tại; bài tạo khi mở từng phần.',days};return{roadmap,revision,exercises};
}
export async function startCourse(profile:Profile,words:{id:string;word:string}[]=[],prior?:{roadmapId:string;revisionId:string;reason:string}){const course=buildCourse(profile,words,prior);await createCourse(profile,course.roadmap,course.revision,course.exercises);return course}
/** A fresh plan gets new identities; updating intentionally keeps used lessons. */
export async function applyAssessmentCourse(profile:Profile,mode:'update'|'new'){
 if(mode==='update')return reviseCourse(profile,'Áp dụng kết quả kiểm tra trình độ · giữ bài đã bắt đầu');
 return startCourse(profile,(await getAllWords()).slice(0,100));
}
export async function practiceProfile(listening:CEFRLevel='A2',speaking:CEFRLevel='A2'):Promise<Profile>{const p:Profile={...base(),assessmentId:null,listening,speaking,subscores:{},source:'practice',confidence:'unverified',acoustic:{pronunciation:null,fluency:null},targetListening:'B2',targetSpeaking:'B2'};await putRecord('skillProfiles',p);return p}
export async function currentCourse(){const roadmap=await latestRoadmap();if(!roadmap)return null;const revision=await getRecord('skillRoadmapRevisions',roadmap.activeRevisionId);if(!revision)throw new Error('Không tìm thấy phiên bản lộ trình. Dữ liệu hiện tại vẫn được giữ.');const rows=await allRecords('skillExercises');const byId=new Map(rows.map(e=>[e.id,e]));const exercises=revision.days.flatMap(d=>d.exerciseIds.map(id=>byId.get(id)).filter((e):e is Exercise=>!!e));return{roadmap,revision,exercises}}
export function exerciseSkill(type:ExerciseType):'listening'|'speaking' {
 return ['speed_listener','connected_speech','dictation_pro','vocab_in_context'].includes(type)?'listening':'speaking';
}
export async function standalone(type:ExerciseType,chosenLevel?:CEFRLevel){
 const profile=await latestProfile()||await practiceProfile();
 const difficulty=chosenLevel||profile[exerciseSkill(type)]||'A2';
 // New identities preserve old saved/opened exercises and their exact content.
 const id=`standalone:${profile.id}:${type}:${difficulty}:bank2`;
 const existing=await getRecord('skillExercises',id);if(existing)return existing;
 const e:Exercise={...base(id),roadmapId:null,revisionId:null,dayId:null,profileRevisionId:profile.id,type,difficulty,minutes:type==='speaking_sprint_432'?15:10,title:TYPE_NAMES[type],topic:'Everyday life',target:'context',wordIds:[],words:['curious','practice','together'],specVersion:2};
 return putRecord('skillExercises',e);
}
export function exerciseHref(e:Exercise){if(e.assessmentSlot)return `/skills/assessment?replace=${encodeURIComponent(e.id)}`;const q=new URLSearchParams({exerciseId:e.id});if(e.roadmapId&&e.revisionId&&e.dayId){q.set('roadmapId',e.roadmapId);q.set('revisionId',e.revisionId);q.set('dayId',e.dayId)}return `/skills/training?${q}`}

/** New revision changes only unopened work. Opened and completed specs stay immutable. */
export async function reviseCourse(profile:Profile,reason:string,shadowingReview?:Revision['shadowingReview']){
 const current=await currentCourse();if(!current)return startCourse(profile);
 const [attempts,checkpoints,assessments]=await Promise.all([allRecords('skillAttempts'),allRecords('skillCheckpoints'),allRecords('skillAssessments')]);const frozen=new Set([...attempts.map(a=>a.exerciseId),...checkpoints.map(c=>c.exerciseId),...assessments.flatMap(a=>a.replacementExerciseId?[a.replacementExerciseId]:[])]);
 const next=buildCourse(profile,(await getAllWords()).slice(0,100),{roadmapId:current.roadmap.id,revisionId:current.revision.id,reason,shadowingReview:shadowingReview||current.revision.shadowingReview});
 next.roadmap.createdAt=current.roadmap.createdAt;
 next.revision.days=next.revision.days.map((day,n)=>({...day,id:current.revision.days[n].id,exerciseIds:day.exerciseIds.map((id,b)=>{const index=n*4+b,old=current.exercises[index];if(old&&frozen.has(old.id)){next.exercises[index]=old;return old.id}next.exercises[index].dayId=current.revision.days[n].id;return id})}));
 await createCourse(profile,next.roadmap,next.revision,next.exercises);return next;
}
