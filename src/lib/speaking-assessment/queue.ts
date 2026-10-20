/** Bounded workers; callers retain per-item cancellation and retry state. */
export async function runAssessmentQueue<T>(items:T[],work:(item:T)=>Promise<void>,concurrency=2){
 let index=0;await Promise.all(Array.from({length:Math.min(Math.max(1,concurrency),items.length)},async()=>{while(index<items.length){const item=items[index++];await work(item)}}));
}
