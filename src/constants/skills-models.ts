/** Google model documentation checked2026-10-15. Suggestions do not imply key access. */
export const DEFAULT_SKILLS_MODEL='gemini-3.5-flash-lite';
export const SKILLS_MODEL_CHOICES=[
 {id:DEFAULT_SKILLS_MODEL,label:'Gemini 3.5 Flash-Lite · mặc định, ưu tiên tốc độ'},
 {id:'gemini-3.6-flash',label:'Gemini 3.6 Flash'},
 {id:'gemini-3.8-flash',label:'Gemini 3.8 Flash'},
 {id:'gemini-3.1-flash-lite',label:'Gemini 3.1 Flash-Lite · đời trước'},
 {id:'gemini-3.5-flash',label:'Gemini 3.5 Flash · tên cũ, Google chuyển sang 3.6'},
] as const;
export function isTextGenerationModel(name:string){return /^gemini-[a-zA-Z0-9.-]{1,80}$/.test(name)&&!/(?:^|[-.])(?:tts|image|live|transcribe|embedding|robotics)(?:[-.]|$)/i.test(name)}
export function modelSuggestions(available:string[]){return [...new Set([...SKILLS_MODEL_CHOICES.map(m=>m.id),...available.filter(isTextGenerationModel)])]}
export function modernSamplingModel(model:string){return /^gemini-(?:3\.5-flash(?:-lite)?|3\.[6-9](?:[.-]|$)|[4-9](?:[.-]|$))/.test(model)}
