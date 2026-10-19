/* Reference-aware eligibility observation, not a voice identity/phonetic score.
 * Welch magnitude-squared coherence after acoustic-delay alignment. Both raw
 * and processed observations are needed: suppressed residual noise alone can
 * appear independent even when the microphone contained only model echo.
 */
'use strict';
function shadowSourceCheck(near,far,output){
 const n=Math.min(near.length,far.length,output.length),a=new Float32Array(Math.ceil(n/8)),b=new Float32Array(a.length);
 for(let i=0;i<n;i++){a[i>>3]+=far[i]/8;b[i>>3]+=near[i]/8}
 let lag=0,best=0;const stride=Math.max(2,Math.ceil(a.length/16000));
 for(let candidate=0;candidate<=700;candidate+=2){let dot=0,x=0,y=0;for(let i=1000;i<a.length;i+=stride){const v=a[i-candidate]||0,w=b[i];dot+=v*w;x+=v*v;y+=w*w}const corr=dot*dot/(x*y||1);if(corr>best){best=corr;lag=candidate*8}}
 const fft=new FFT(1024),x=fft.createComplexArray(),y=fft.createComplexArray(),window=Float32Array.from({length:1024},(_,i)=>.5-.5*Math.cos(2*Math.PI*i/1023));
 function coherence(signal,delay){
  const xx=new Float64Array(513),yy=new Float64Array(513),re=new Float64Array(513),im=new Float64Array(513),mic=new Float32Array(1024),ref=new Float32Array(1024);let frames=0;
  const hop=Math.max(256,Math.ceil(n/400/256)*256);
  for(let at=1024+delay;at+1024<n;at+=hop){let energy=0;for(let i=0;i<1024;i++){ref[i]=far[at+i-delay]*window[i];mic[i]=signal[at+i]*window[i];energy+=ref[i]*ref[i]}if(energy<.00001)continue;
   fft.realTransform(x,ref);fft.realTransform(y,mic);frames++;
   for(let k=5;k<450;k++){const xr=x[k*2],xi=x[k*2+1],yr=y[k*2],yi=y[k*2+1];xx[k]+=xr*xr+xi*xi;yy[k]+=yr*yr+yi*yi;re[k]+=xr*yr+xi*yi;im[k]+=xr*yi-xi*yr}
  }
  let coherent=0,total=0;for(let k=5;k<450;k++){coherent+=(re[k]*re[k]+im[k]*im[k])/(xx[k]*yy[k]||1)*yy[k];total+=yy[k]}
  return {value:Math.min(1,coherent/(total||1)),frames};
 }
 const raw=coherence(near,lag),processed=coherence(output,lag+384);let squares=0;for(let i=0;i<n;i++)squares+=output[i]*output[i];
 return {version:'shadow-source-1',durationMs:n/16,renderFrames:Math.min(raw.frames,processed.frames),micCoherence:raw.value,residualCoherence:processed.value,residualRmsDbfs:Math.max(-100,20*Math.log10(Math.max(.00001,Math.sqrt(squares/(n||1)))))};
}
