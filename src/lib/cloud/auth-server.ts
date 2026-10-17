import {createServerClient} from '@supabase/ssr';
import {cookies} from 'next/headers';
export async function serverAuth(){
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
 if(!url||!key)throw Error('cloud_unconfigured');const jar=await cookies();
 return createServerClient(url,key,{cookies:{getAll:()=>jar.getAll(),setAll:values=>{for(const {name,value,options} of values)jar.set(name,value,options)}}});
}
export function safeReturnTo(value:string|null){return value&&value.startsWith('/')&&!value.startsWith('//')&&!value.includes('\\')&&!/[\r\n]/.test(value)?value:'/settings'}
export function requestOrigin(request:Request){const origin=new URL(request.url).origin;const configured=process.env.NEXT_PUBLIC_APP_URL;if(configured&&new URL(configured).origin!==origin)throw Error('origin_mismatch');return origin}
