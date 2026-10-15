import type {JobError} from './types';
export class LearningError extends Error {constructor(public code:JobError,message:string,public status=400,public retryAfter:number|null=null){super(message);this.name='LearningError'}}
export const failure=(e:unknown)=>e instanceof LearningError?e:new LearningError('provider','Dịch vụ chưa sẵn sàng. Vui lòng thử lại.',502);
