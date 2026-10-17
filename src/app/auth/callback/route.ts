import {NextResponse} from 'next/server';
import {serverAuth,safeReturnTo,requestOrigin} from '@/lib/cloud/auth-server';
export async function GET(request:Request){
 const url=new URL(request.url);let destination='/settings?login=failed';
 try{requestOrigin(request);const code=url.searchParams.get('code');if(code){const auth=await serverAuth();const {error}=await auth.auth.exchangeCodeForSession(code);if(!error)destination=safeReturnTo(url.searchParams.get('returnTo'))}}
 catch{/* Never include provider details, codes or tokens in logs/redirects. */}
 const response=NextResponse.redirect(new URL(destination,url.origin));response.headers.set('Cache-Control','no-store');return response;
}
