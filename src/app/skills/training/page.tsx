import {Suspense} from 'react';import ExerciseRunner from '@/components/skills/ExerciseRunner';import {LearningLoading} from '@/components/skills/LearningUI';
export default function TrainingPage(){return <Suspense fallback={<LearningLoading/>}><ExerciseRunner/></Suspense>}
