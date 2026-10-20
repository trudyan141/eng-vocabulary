import {RUBRICS} from './rubrics';
import type {AssessmentPreset,SpeakingCriterion,SpeakingAssessment,AssessmentGroup} from './types';
export function assessmentScore(preset:AssessmentPreset,criteria:Pick<SpeakingCriterion,'id'|'score'>[]):number|null {
 const weights=RUBRICS[preset].weights,ids=Object.keys(weights);
 if(criteria.length!==ids.length||new Set(criteria.map(c=>c.id)).size!==ids.length||criteria.some(c=>!(c.id in weights)||c.score===null||typeof c.score!=='number'||!Number.isFinite(c.score)||c.score<0||c.score>100))return null;
 return Math.round(criteria.reduce((sum,c)=>sum+c.score!*weights[c.id],0)/100);
}
export function assessmentSummary(results:SpeakingAssessment[]):AssessmentGroup[]{
 const groups=new Map<string,SpeakingAssessment[]>();
 for(const result of results){const key=JSON.stringify([result.source,result.preset,result.rubricVersion,result.targetLevel||'',result.model]);groups.set(key,[...(groups.get(key)||[]),result])}
 return [...groups.values()].map(rows=>{const first=rows[0],scored=rows.filter(r=>r.overallScore!==null&&r.quality==='usable');
  const criteria=Object.keys(RUBRICS[first.preset].weights).map(id=>({id,score:scored.length?scored.reduce((sum,r)=>sum+r.criteria.find(c=>c.id===id)!.score!,0)/scored.length:null}));
  const priorities=[...new Map(rows.flatMap(r=>r.priorities).map(p=>[`${p.criterionId}:${p.action}`,p])).values()].slice(0,3);
  // Scripted guards have already capped each recorded score; never undo them by averaging raw criteria.
  const overallScore=scored.some(r=>r.guard)?(scored.length?Math.round(scored.reduce((sum,r)=>sum+r.overallScore!,0)/scored.length):null):assessmentScore(first.preset,criteria);
  return {source:first.source,preset:first.preset,rubricVersion:first.rubricVersion,targetLevel:first.targetLevel,model:first.model,overallScore,criteria,graded:scored.length,total:rows.length,priorities,members:rows.map(r=>({resultId:r.resultId,inputHash:r.inputHash}))};
 });
}
