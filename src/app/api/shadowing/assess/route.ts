import {audioFeedbackResponse} from '@/lib/learning/audio-feedback.server';
export const maxDuration=45;
export const POST=(request:Request)=>audioFeedbackResponse(request,'shadowing');
