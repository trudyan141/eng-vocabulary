import { LEVELS, type ReadingPreferences, type ReadingSpec } from './types';
export const DEFAULT_READING_SPEC:ReadingSpec={schemaVersion:1,format:'story',studyMode:'leisure',cefrLevel:'B1',durationMinutes:3,topic:'Đời sống',extraInstructions:''};
export const DEFAULT_READING_PREFERENCES:ReadingPreferences={schemaVersion:1,fontSize:18,lineHeight:1.8,highlightSavedTerms:true};
export function parseReadingSpec(value:unknown):ReadingSpec{
 if(!value||typeof value!=='object'||Array.isArray(value))throw Error('Lựa chọn bài đọc chưa hợp lệ.');
 const s=value as ReadingSpec;
 if(s.schemaVersion!==1||!['story','conversation'].includes(s.format)||!['leisure','guided'].includes(s.studyMode)||!LEVELS.includes(s.cefrLevel)||![3,5,10].includes(s.durationMinutes)||typeof s.topic!=='string'||!s.topic.trim()||s.topic.length>120||typeof s.extraInstructions!=='string'||s.extraInstructions.length>1000)throw Error('Kiểm tra trình độ, thời lượng và chủ đề bài đọc.');
 return {schemaVersion:1,format:s.format,studyMode:s.studyMode,cefrLevel:s.cefrLevel,durationMinutes:s.durationMinutes,topic:s.topic.trim(),extraInstructions:s.extraInstructions.trim()};
}
export function assertReadingPreferences(value:unknown):asserts value is ReadingPreferences{
 if(!value||typeof value!=='object')throw Error('Tùy chọn Reading không hợp lệ.');const p=value as ReadingPreferences;
 if(p.schemaVersion!==1||![18,20,22,24].includes(p.fontSize)||![1.6,1.8,2].includes(p.lineHeight)||typeof p.highlightSavedTerms!=='boolean')throw Error('Tùy chọn Reading không hợp lệ.');
 if(p.lastSpec)parseReadingSpec({...p.lastSpec,extraInstructions:''});
}
export function specConflict(spec:ReadingSpec){
 const level=spec.extraInstructions.match(/\b([ABC][12])\b/i)?.[1]?.toUpperCase();
 const duration=spec.extraInstructions.match(/\b(\d+)\s*(?:min(?:ute)?s?|phút)\b/i)?.[1];
 return level&&level!==spec.cefrLevel?'Trình độ trong yêu cầu thêm khác bộ chọn. Hãy sửa lựa chọn hoặc yêu cầu.':duration&&Number(duration)!==spec.durationMinutes?'Thời lượng trong yêu cầu thêm khác bộ chọn. Hãy sửa lựa chọn hoặc yêu cầu.':null;
}
