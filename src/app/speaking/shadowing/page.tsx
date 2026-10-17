import {Suspense} from 'react';
import ShadowWorkspace from '@/components/shadowing/ShadowWorkspace';
import {LearningLoading} from '@/components/skills/LearningUI';
export default function Page(){return <Suspense fallback={<LearningLoading/>}><ShadowWorkspace/></Suspense>}
