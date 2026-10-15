import {Suspense} from 'react';
import {DiagnosticListening} from '@/components/skills/DiagnosticUI';
import {LearningLoading} from '@/components/skills/LearningUI';
export default function Page(){return <Suspense fallback={<LearningLoading/>}><DiagnosticListening/></Suspense>}
