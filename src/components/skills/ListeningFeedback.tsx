import {closestDictationGrade} from '@/lib/dictation/grading';
import DictationFeedback from '@/components/practice/DictationFeedback';
export default function ListeningFeedback({answer,response,alternatives=[]}:{answer:string;response:string;alternatives?:string[]}){return <DictationFeedback grade={closestDictationGrade(response,answer,alternatives)}/>;}
