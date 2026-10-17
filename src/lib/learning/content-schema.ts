import type {Exercise} from './types';
const string={type:'string'};const strings={type:'array',items:string};
export function contentResponseSchema(e:Exercise){
 const speech=['shadow_master','speaking_sprint_432','vocab_activator','forbidden_word'].includes(e.type),choice=['speed_listener','vocab_in_context'].includes(e.type);
 const properties:Record<string,unknown>={id:string,kind:{type:'string',enum:[speech?'speech':choice?'choice':'text']},prompt:string,script:string};
 if(speech)Object.assign(properties,{targetWords:strings,forbiddenWords:strings,roundSeconds:{type:['integer','null']},rubric:string});
 if(e.type==='shadow_master'&&e.shadowing)Object.assign(properties,{shadowing:{type:'object',properties:{meaning:string,focus:string,chunks:strings},required:['meaning','focus','chunks'],additionalProperties:false}});
 if(choice)Object.assign(properties,{options:strings,correctIndex:{type:'integer'},explanation:string});
 else if(!speech)Object.assign(properties,{answer:string,alternatives:strings,explanation:string,chunks:strings});
 return {type:'object',properties:{title:string,items:{type:'array',items:{type:'object',properties,required:Object.keys(properties),additionalProperties:false}}},required:['title','items'],additionalProperties:false};
}
