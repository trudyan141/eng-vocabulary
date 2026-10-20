import type {AssessmentPreset} from './types';
export const RUBRICS:Record<AssessmentPreset,{version:string;weights:Record<string,number>}>= {
 productive:{version:'productive-audio-1',weights:{pronunciation:20,fluency:20,vocabulary:20,grammar:20,coherence:10,task:10}},
 dialogue:{version:'dialogue-audio-1',weights:{pronunciation:20,fluency:20,vocabulary:15,grammar:15,coherence:10,task:10,interaction:10}},
 placement:{version:'fixed-speaking-2',weights:{pronunciation:20,fluency:20,vocabulary:20,grammar:20,coherence:10,task:10}},
 content:{version:'content-text-1',weights:{vocabulary:30,grammar:30,coherence:20,task:20}},
 scripted:{version:'shadow-audio-5',weights:{content:25,pronunciation:25,prosody:25,fluency:25}},
 ipa:{version:'ipa-audio-3',weights:{pronunciation:100}},
};
export const CRITERION_LABELS:Record<string,string>={pronunciation:'Phát âm',fluency:'Độ trôi chảy',vocabulary:'Từ vựng',grammar:'Ngữ pháp',coherence:'Mạch lạc',task:'Đúng yêu cầu',interaction:'Tương tác',content:'Đúng và đủ nội dung',prosody:'Trọng âm và ngữ điệu'};
export const LEVELS=['A1','A2','B1','B2','C1','C2'] as const;
export function assessmentTitle(preset:AssessmentPreset){return preset==='content'?'Điểm nội dung':preset==='ipa'?'Điểm luyện âm':preset==='scripted'?'Điểm nói theo mẫu':'Điểm bài nói'}
