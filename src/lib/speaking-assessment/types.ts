export const ASSESSMENT_VERSION='speaking-assessment-1' as const;
export type AssessmentPreset='productive'|'dialogue'|'placement'|'content'|'scripted'|'ipa';
export type AssessmentLevel='A1'|'A2'|'B1'|'B2'|'C1'|'C2';
export interface SpeakingCriterion {id:string;score:number|null;positive:string;advice:string;practice:string;corrections:{original:string;corrected:string;explanation:string}[]}
export interface AssessmentSubject {feature:string;attemptId:string;submissionId:string;[key:string]:string|string[]}
export interface SpeakingAssessment {
 version:typeof ASSESSMENT_VERSION;resultId:string;subject:AssessmentSubject;inputHash:string;
 originSubject?:AssessmentSubject;preset:AssessmentPreset;rubricVersion:string;source:'audio'|'text';model:string;assessedAt:number;
 quality:'usable'|'partial'|'insufficient';criteria:SpeakingCriterion[];overallScore:number|null;
 estimatedLevel:AssessmentLevel|null;targetLevel?:string;strength:string;priorities:{criterionId:string;action:string}[];rewrite:string|null;
 contextWords?:string[];upgrade?:{fromLevel:AssessmentLevel;toLevel:AssessmentLevel;text:string;why:string};guard?:{kind:string;cap:number};
}
export interface AssessmentGroup {
 source:'audio'|'text';preset:AssessmentPreset;rubricVersion:string;targetLevel?:string;model:string;
 overallScore:number|null;criteria:{id:string;score:number|null}[];graded:number;total:number;
 priorities:{criterionId:string;action:string}[];members:{resultId:string;inputHash:string}[];
}
export interface AssessmentRecap {version:typeof ASSESSMENT_VERSION;inputHash:string;model:string;assessedAt:number;groups:AssessmentGroup[];strength:string;priorities:{criterionId:string;action:string}[];estimatedLevel:AssessmentLevel|null;ieltsEstimate?:{criteria:number[];overall:number};}
export interface AssessmentAudio {takeId:string;mimeType:string;data:string;durationMs:number}
export interface AssessmentRequest {
 assessmentVersion:typeof ASSESSMENT_VERSION;subject:AssessmentSubject;inputHash:string;source:'audio'|'text';
 transcript:string;transcriptEdited:boolean;task:Record<string,unknown>;audio?:AssessmentAudio|AssessmentAudio[];consent?:boolean;
}

export interface SpeakingAudioRef {key:string;takeId:string;submissionId:string;durationMs:number}
