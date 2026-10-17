import {NextResponse} from 'next/server';
import {serverAuth,requestOrigin} from '@/lib/cloud/auth-server';
import {validateSyncEntity} from '@/lib/cloud/validation';
const headers={'Cache-Control':'private, no-store'};
export async function GET(request:Request){try{const auth=await serverAuth();const {data:{user}}=await auth.auth.getUser();if(!user)return NextResponse.json({error:'unauthenticated'},{status:401,headers});const cursor=new URL(request.url).searchParams.get('cursor')||'0';if(!/^\d{1,20}$/.test(cursor))return NextResponse.json({error:'invalid_cursor'},{status:400,headers});const {data,error}=await auth.rpc('learning_sync_pull',{after_cursor:cursor});if(error)return NextResponse.json({error:'sync_unavailable'},{status:503,headers});return NextResponse.json(data,{headers})}catch{return NextResponse.json({error:'cloud_unconfigured'},{status:503,headers})}}
export async function POST(request:Request){
 try{const origin=requestOrigin(request);if(request.headers.get('origin')!==origin)return NextResponse.json({error:'origin'},{status:403,headers});
 const auth=await serverAuth();const {data:{user}}=await auth.auth.getUser();if(!user)return NextResponse.json({error:'unauthenticated'},{status:401,headers});
 const text=await request.text();if(text.length>3_000_000)return NextResponse.json({error:'payload_too_large'},{status:413,headers});const body=JSON.parse(text);if(!Array.isArray(body.mutations)||!body.mutations.length||body.mutations.length>20)throw Error();
 for(const m of body.mutations){if(!m||typeof m.id!=='string'||!/^[-0-9a-f]{36}$/.test(m.id)||typeof m.kind!=='string'||typeof m.key!=='string'||!Number.isSafeInteger(m.baseRevision)||m.baseRevision<0||typeof m.deleted!=='boolean')throw Error();validateSyncEntity(m.kind,m.key,m.value,m.deleted)}
 const {data,error}=await auth.rpc('learning_sync_push',{mutations:body.mutations.map((m:{id:string;kind:string;key:string;value:unknown;baseRevision:number;deleted:boolean})=>({id:m.id,kind:m.kind,key:m.key,value:m.value,baseRevision:m.baseRevision,deleted:m.deleted}))});if(error)return NextResponse.json({error:'sync_unavailable'},{status:503,headers});return NextResponse.json({results:data},{headers});
 }catch{return NextResponse.json({error:'invalid_sync_request'},{status:400,headers})}
}
