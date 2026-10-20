'use client';
import {useCallback,useEffect,useRef,useState} from 'react';
import {getRecord,saveCheckpoint} from '@/lib/learning/repository';
import {ensureContent,type GenerationStage} from '@/lib/learning/generation';
import {openShadowCheckpoint,resolveShadowExercise} from '@/lib/shadowing/repository';
import type {Checkpoint,Content,Exercise} from '@/lib/learning/types';
import {currentScope} from '@/lib/cloud/scope';
export interface ShadowLesson {exercise:Exercise;content:Content;checkpoint:Checkpoint;historical?:boolean}
export function useShadowLesson(query:string,ready:boolean,key:string,model:string){
 const [lesson,setLesson]=useState<ShadowLesson|null>(null),[error,setError]=useState(''),[loading,setLoading]=useState(false),[saved,setSaved]=useState(true),[retry,setRetry]=useState(0),[resolvedQuery,setResolvedQuery]=useState<string|null>(null);
 const [stage,setStage]=useState<GenerationStage>('opening');
 const current=useRef<ShadowLesson|null>(null),queue=useRef<Promise<unknown>>(Promise.resolve()),alive=useRef(false),scope=useRef('');
 useEffect(()=>{alive.current=true;scope.current=currentScope();return()=>{alive.current=false}},[]);
 useEffect(()=>{const params=new URLSearchParams(query);if(!ready||!params.has('exerciseId')){current.current=null;return;}
  const controller=new AbortController(),owner=currentScope();let active=true;
  void (async()=>{const exercise=await resolveShadowExercise(params);if(controller.signal.aborted||owner!==currentScope())return;current.current=null;setLoading(true);setLesson(null);setStage('opening');const cached=await getRecord('skillContents',`${exercise.id}:v${exercise.specVersion}`);if(!cached&&exercise.generationMode==='ai'&&!key)throw new Error('Bài theo chủ đề cần Gemini trong Cài đặt. Bạn có thể quay lại chọn bài biên soạn.');if(exercise.generationMode==='local-media'&&!cached)throw new Error('Media chưa lưu đủ phụ đề. Hãy quay lại và nhập lại; file không được gửi để tạo bài AI.');const content=cached||await ensureContent(exercise,{key,model,mode:exercise.generationMode==='curated'||params.get('source')==='curated'||!key?'curated':'ai',signal:controller.signal,onProgress:stage=>{if(active&&!controller.signal.aborted&&owner===currentScope())setStage(stage)}});if(controller.signal.aborted||owner!==currentScope())return;const attemptId=params.get('attemptId'),attempt=attemptId?await getRecord('skillAttempts',attemptId):null;if(attemptId&&(!attempt||attempt.exerciseId!==exercise.id||attempt.contentKey!==content.id))throw new Error('Buổi luyện không khớp bài học. Dữ liệu gốc được giữ.');const checkpoint:Checkpoint=attempt?{id:`history:${attempt.id}`,schemaVersion:1,createdAt:attempt.createdAt,updatedAt:attempt.updatedAt,exerciseId:exercise.id,contentKey:content.id,attemptId:attempt.id,cursor:0,draft:'',choice:null,answers:attempt.answers,activeMs:attempt.activeMs,activeIntervals:attempt.activeIntervals,epoch:0,completed:true,hints:[]}:await openShadowCheckpoint(exercise,content);if(active&&!controller.signal.aborted&&owner===currentScope()){const state={exercise,content,checkpoint,historical:!!attemptId};current.current=state;setLesson(state);setResolvedQuery(query);setError('');setSaved(true)}})().catch(e=>{if(active&&!controller.signal.aborted){current.current=null;setLesson(null);setResolvedQuery(query);setError(e instanceof Error?e.message:'Chưa mở được bài.')}}).finally(()=>{if(active)setLoading(false)});
  return()=>{active=false;controller.abort()};
 },[query,ready,key,model,retry]);
 const persist=useCallback((patch:Partial<Checkpoint>)=>{
  const state=current.current;if(state?.historical)return Promise.reject(new Error('Lịch sử chỉ để xem. Mở bài hiện tại để luyện tiếp.'));if(!state)return Promise.reject(new Error('Chưa mở bài học.'));
  const itemId=state.exercise.id;state.checkpoint={...state.checkpoint,...patch};setLesson({...state});setSaved(false);setError('');
  const task=queue.current.catch(()=>{}).then(async()=>{
   if(!alive.current||scope.current!==currentScope()||current.current?.exercise.id!==itemId)throw new DOMException('Đã rời bài.','AbortError');
   const latest=current.current;const next=await saveCheckpoint(latest.checkpoint);
   if(alive.current&&current.current?.exercise.id===itemId){current.current.checkpoint={...current.current.checkpoint,epoch:next.epoch};setLesson({...current.current});}return next;
  });queue.current=task;
  void task.then(()=>{if(alive.current&&queue.current===task)setSaved(true)}).catch(e=>{if(alive.current&&e.name!=='AbortError')setError(e instanceof Error?e.message:'Chưa lưu được. Giữ nguyên lượt thu và thử lại.');});return task;
 },[]);
 const reload=()=>{setStage('opening');setLoading(true);setError('');setRetry(n=>n+1)};
 const refresh=useCallback(async()=>{const state=current.current;if(!state)return;const owner=currentScope();const attempt=state.historical?await getRecord('skillAttempts',state.checkpoint.attemptId):null;const c=attempt?{...state.checkpoint,answers:attempt.answers,updatedAt:attempt.updatedAt}:await getRecord('skillCheckpoints',state.checkpoint.id);if(c&&alive.current&&owner===currentScope()&&current.current?.checkpoint.attemptId===state.checkpoint.attemptId){current.current={...current.current,checkpoint:c};setLesson(current.current)}},[]);
 const hasId=new URLSearchParams(query).has('exerciseId');
 return {lesson:hasId&&!loading&&resolvedQuery===query?lesson:null,current,persist,refresh,error:resolvedQuery===query?error:'',setError,loading:hasId&&(loading||resolvedQuery!==query),stage,saved,reload,queue};
}
