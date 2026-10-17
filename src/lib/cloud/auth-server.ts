import {createServerClient} from '@supabase/ssr';
import {cookies} from 'next/headers';
export async function serverAuth(){
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
 if(!url||!key)throw Error('cloud_unconfigured');const jar=await cookies();
 return createServerClient(url,key,{cookies:{getAll:()=>jar.getAll(),setAll:values=>{for(const {name,value,options} of values)jar.set(name,value,options)}}});
}
export function safeReturnTo(value:string|null){return value&&value.startsWith('/')&&!value.startsWith('//')&&!value.includes('\\')&&!/[\r\n]/.test(value)?value:'/settings'}
export function isSameDevHost(urlA:string,urlB:string):boolean{
 try{const a=new URL(urlA),b=new URL(urlB);if(a.port!==b.port)return false;const dev=new Set(['localhost','127.0.0.1','0.0.0.0']);return dev.has(a.hostname)&&dev.has(b.hostname)}catch{return false}
}
export function requestOrigin(request:Request){
 const origin=new URL(request.url).origin;
 const configured=process.env.NEXT_PUBLIC_APP_URL;
 if(configured&&new URL(configured).origin!==origin){if(!isSameDevHost(configured,origin))throw Error('origin_mismatch')}
 return origin;
}
