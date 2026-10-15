import {maskedListeningAnswer} from '@/lib/learning/listening-feedback';
export default function ListeningFeedback({answer,response,alternatives=[]}:{answer:string;response:string;alternatives?:string[]}){
 const tokens=maskedListeningAnswer(answer,response,alternatives),correct=tokens.filter(t=>t.correct).length;
 return <div className="listening-feedback"><p>{correct}/{tokens.length} từ khớp. Phần <span aria-label="bốn dấu sao">****</span> chưa đúng hoặc còn thiếu. Nghe lại rồi thử tiếp nhé.</p>
 <p className="listening-feedback-tokens" lang="en" aria-label="Từ đã nghe đúng và phần còn thiếu">{tokens.map((token,index)=><span key={index} className={token.correct?'matched':'masked'} aria-label={token.correct?undefined:'Từ chưa đúng'}>{token.text}</span>)}</p></div>;
}
