import {NextResponse} from 'next/server';
import {serverAuth} from '@/lib/cloud/auth-server';
export async function GET(){try{const auth=await serverAuth();const {data:{user}}=await auth.auth.getUser();return NextResponse.json({configured:true,user:user?{id:user.id,email:user.email}:null},{headers:{'Cache-Control':'private, no-store'}})}catch{return NextResponse.json({configured:false,user:null},{headers:{'Cache-Control':'no-store'}})}}
