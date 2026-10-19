import {Check,Headphones,LoaderCircle} from 'lucide-react';
import type {GenerationStage} from '@/lib/learning/generation';
import './shadowing.css';
const copy:Record<GenerationStage,{title:string;detail:string;step:number}>={
 opening:{title:'Đang mở bài của bạn',detail:'Lấy câu mẫu và tiến độ đã lưu để bạn luyện tiếp.',step:0},
 waiting:{title:'Bài luyện đang được chuẩn bị',detail:'Bài này đang được tạo ở tab khác. Nội dung xong sẽ tự mở tại đây.',step:1},
 generating:{title:'Đang soạn câu mẫu',detail:'Chuẩn bị đoạn nói theo chủ đề và mức luyện của bạn.',step:1},
 validating:{title:'Sắp sẵn sàng rồi',detail:'Kiểm tra câu mẫu trước khi bắt đầu luyện.',step:2},
 saving:{title:'Sắp sẵn sàng rồi',detail:'Lưu bài trên thiết bị để lần sau mở lại nhanh hơn.',step:2},
};
export default function ShadowLoading({stage='opening'}:{stage?:GenerationStage}){
 const state=copy[stage];
 return <section className="shadow-loading" aria-label="Đang chuẩn bị Shadowing" data-stage={stage}>
  <div className="shadow-loading-heading"><span className="shadow-loading-icon" aria-hidden="true"><Headphones size={26}/></span><div role="status" aria-live="polite" aria-atomic="true"><h2>{state.title}</h2><p>{state.detail}</p></div></div>
  <div className="shadow-loading-preview" aria-hidden="true"><span/><span/><span/></div>
  <ol className="shadow-loading-steps" aria-label="Tiến trình mở bài">{['Mở bài','Chuẩn bị câu mẫu','Vào luyện'].map((label,index)=><li key={label} aria-current={index===state.step?'step':undefined} data-done={index<state.step}>{index<state.step?<Check size={16} aria-hidden="true"/>:index===state.step?<LoaderCircle size={16} className="audio-loading" aria-hidden="true"/>:<span className="shadow-loading-dot" aria-hidden="true"/>}<span>{label}</span></li>)}</ol>
 </section>;
}
