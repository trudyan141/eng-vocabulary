import {NextResponse} from 'next/server';
import {serverAuth,safeReturnTo,requestOrigin} from '@/lib/cloud/auth-server';
export async function GET(request:Request){
 const url=new URL(request.url);let destination='/settings?login=failed';
 try{
  requestOrigin(request);
  const errParam=url.searchParams.get('error_description')||url.searchParams.get('error');
  if(errParam)console.error('[auth/callback] provider error:',errParam);
  const code=url.searchParams.get('code');
  if(code){
   const auth=await serverAuth();
   const {error}=await auth.auth.exchangeCodeForSession(code);
   if(error)console.error('[auth/callback] session exchange failed:',error.message);
   else destination=safeReturnTo(url.searchParams.get('returnTo'));
  }else if(!errParam){
   console.error('[auth/callback] missing code in callback query');
  }
 }catch(e){
  console.error('[auth/callback] callback handler error:',e instanceof Error?e.message:e);
 }
 const response=NextResponse.redirect(new URL(destination,url.origin));response.headers.set('Cache-Control','no-store');return response;
}
