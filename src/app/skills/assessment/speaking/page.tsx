import {Suspense} from 'react';
import {DiagnosticSpeaking} from '@/components/skills/DiagnosticUI';
import {LearningLoading} from '@/components/skills/LearningUI';
export default function Page(){return <Suspense fallback={<LearningLoading/>}><DiagnosticSpeaking/></Suspense>}
