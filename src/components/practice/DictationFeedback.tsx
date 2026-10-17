import {nearestDictationFeedback,type DictationGrade} from '@/lib/dictation/grading';
import './dictation-feedback.css';
export default function DictationFeedback({grade}:{grade:DictationGrade}){
 return <div className="dictation-feedback" data-correct={grade.correct} role="status">
  <p>{grade.correct?'Đúng rồi!':grade.words.some(word=>word.status==='extra')?'Chưa đúng. Có từ thừa trong câu; bỏ từ thừa rồi kiểm tra lại.':'Sửa từ được gợi ý rồi kiểm tra tiếp. Phần phía sau vẫn được che.'}</p>
  <div className="dictation-alignment" lang="en">{nearestDictationFeedback(grade).map((word,i)=><span key={i} data-word-status={word.status} aria-label={word.status==='hidden'?'Từ chưa mở':word.status==='hint'?`Gợi ý từ cần sửa: ${word.text}`:undefined}>{word.text}</span>)}</div>
 </div>;
}
