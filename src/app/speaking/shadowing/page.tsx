import {Suspense} from 'react';
import ShadowWorkspace from '@/components/shadowing/ShadowWorkspace';
import ShadowLoading from '@/components/shadowing/ShadowLoading';
export default function Page(){return <Suspense fallback={<ShadowLoading/>}><ShadowWorkspace/></Suspense>}
