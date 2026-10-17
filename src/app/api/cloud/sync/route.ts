import {NextResponse} from 'next/server';
import {serverAuth,requestOrigin,isSameDevHost} from '@/lib/cloud/auth-server';
import {validateSyncEntity} from '@/lib/cloud/validation';
const headers={'Cache-Control':'private, no-store'};
export async function GET(request:Request){
 try{
  const auth=await serverAuth();
  const {data:{user}}=await auth.auth.getUser();
  if(!user)return NextResponse.json({error:'unauthenticated'},{status:401,headers});
  const cursor=new URL(request.url).searchParams.get('cursor')||'0';
  if(!/^\d{1,20}$/.test(cursor))return NextResponse.json({error:'invalid_cursor'},{status:400,headers});
  const {data,error}=await auth.rpc('learning_sync_pull',{after_cursor:cursor});
  if(error){
   console.error('[sync GET] RPC learning_sync_pull error:', error);
   return NextResponse.json({error:'sync_unavailable',details:error.message},{status:503,headers});
  }
  return NextResponse.json(data,{headers});
 }catch(e){
  console.error('[sync GET] catch:', e instanceof Error?e.message:e);
  return NextResponse.json({error:'cloud_unconfigured'},{status:503,headers});
 }
}
export async function POST(request:Request){
 try{
  const origin=requestOrigin(request);
  const clientOrigin=request.headers.get('origin');
  if(clientOrigin&&clientOrigin!==origin&&!isSameDevHost(clientOrigin,origin)){
   console.error('[sync POST] Origin mismatch:', {clientOrigin, origin});
   return NextResponse.json({error:'origin'},{status:403,headers});
  }
  const auth=await serverAuth();
  const {data:{user}}=await auth.auth.getUser();
  if(!user)return NextResponse.json({error:'unauthenticated'},{status:401,headers});
  const text=await request.text();
  if(text.length>3_000_000)return NextResponse.json({error:'payload_too_large'},{status:413,headers});
  const body=JSON.parse(text);
  if(!Array.isArray(body.mutations)||!body.mutations.length||body.mutations.length>20)throw Error('invalid_batch_shape');
  for(const m of body.mutations){
   if(!m||typeof m.id!=='string'||!/^[-0-9a-f]{36}$/.test(m.id)||typeof m.kind!=='string'||typeof m.key!=='string'||!Number.isSafeInteger(m.baseRevision)||m.baseRevision<0||typeof m.deleted!=='boolean')throw Error('invalid_mutation_field');
   validateSyncEntity(m.kind,m.key,m.value,m.deleted);
  }
  const {data,error}=await auth.rpc('learning_sync_push',{
   mutations:body.mutations.map((m:{id:string;kind:string;key:string;value:unknown;baseRevision:number;deleted:boolean})=>({
    id:m.id,kind:m.kind,key:m.key,value:m.value,baseRevision:m.baseRevision,deleted:m.deleted
   }))
  });
  if(error){
   console.error('[sync POST] RPC learning_sync_push error:', error);
   return NextResponse.json({error:'sync_unavailable',details:error.message},{status:503,headers});
  }
  return NextResponse.json({results:data},{headers});
 }catch(e){
  console.error('[sync POST] catch:', e instanceof Error?e.message:e);
  return NextResponse.json({error:'invalid_sync_request',details:e instanceof Error?e.message:''},{status:400,headers});
 }
}
