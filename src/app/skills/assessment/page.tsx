import {Suspense} from 'react';
import {DiagnosticIntro} from '@/components/skills/DiagnosticUI';
import {LearningLoading} from '@/components/skills/LearningUI';
export default function Page(){return <Suspense fallback={<LearningLoading/>}><DiagnosticIntro/></Suspense>}
