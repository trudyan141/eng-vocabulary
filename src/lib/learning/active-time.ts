export interface ActiveInterval{start:number;end:number}
/** Union prevents overlapping tabs/attempts from inflating accepted study time. */
export function mergeIntervals(rows:ActiveInterval[]):ActiveInterval[]{const sorted=rows.filter(r=>Number.isFinite(r.start)&&Number.isFinite(r.end)&&r.end>=r.start).sort((a,b)=>a.start-b.start),out:ActiveInterval[]=[];for(const row of sorted){const last=out.at(-1);if(last&&row.start<=last.end)last.end=Math.max(last.end,row.end);else out.push({...row})}return out}
export const intervalMs=(rows:ActiveInterval[])=>mergeIntervals(rows).reduce((n,r)=>n+r.end-r.start,0);
