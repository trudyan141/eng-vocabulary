'use client';
import {useEffect,useState} from 'react';
import Link from 'next/link';
import {ArrowUpRight,Headphones,Mic,BookOpen,AudioLines,NotebookPen,MessageCircle,Timer,Lightbulb,Blocks,type LucideIcon} from 'lucide-react';
import {latestProfile} from '@/lib/learning/repository';
import {exerciseSkill} from '@/lib/learning/curriculum';
import {EXERCISE_TYPES,TYPE_NAMES,LEVELS,type CEFRLevel,type ExerciseType} from '@/lib/learning/types';
import ChibiMascot,{type MascotMood} from '@/components/manga/ChibiMascot';
const activities:Record<ExerciseType,{icon:LucideIcon;mood:MascotMood;description:string}>={
 speed_listener:{icon:Headphones,mood:'listening',description:'Bắt ý chính, rồi nghe kỹ từng chi tiết.'},
 connected_speech:{icon:AudioLines,mood:'listening',description:'Nghe những âm nối trong một câu tự nhiên.'},
 dictation_pro:{icon:NotebookPen,mood:'thinking',description:'Nghe từng đoạn ngắn và viết điều bạn nghe.'},
 vocab_in_context:{icon:BookOpen,mood:'hover',description:'Khám phá nghĩa của từ qua câu chuyện.'},
 shadow_master:{icon:Mic,mood:'listening',description:'Nghe mẫu, nói theo và nghe lại giọng mình.'},
 speaking_sprint_432:{icon:Timer,mood:'correct',description:'Kể cùng một câu chuyện rõ hơn qua ba vòng.'},
 vocab_activator:{icon:MessageCircle,mood:'love',description:'Mang từ muốn nhớ vào câu chuyện của bạn.'},
 forbidden_word:{icon:Lightbulb,mood:'thinking',description:'Diễn đạt ý theo cách khác, không dùng từ cấm.'},
 sentence_builder:{icon:Blocks,mood:'complete',description:'Ghép các cụm từ thành câu trọn ý.'},
};
export default function PracticeLevels(){
 const [listening,setListening]=useState<CEFRLevel>('A2'),[speaking,setSpeaking]=useState<CEFRLevel>('A2'),[source,setSource]=useState('Chưa có hồ sơ: A2 là mức thử, chưa phải trình độ đã đo.'),[ready,setReady]=useState(false),[error,setError]=useState('');
 useEffect(()=>{let active=true;void latestProfile().then(p=>{if(!active)return;if(p){setListening(p.listening||'A2');setSpeaking(p.speaking||'A2');setSource(p.source==='diagnostic'?'Gợi ý từ hồ sơ đánh giá gần nhất. Kỹ năng chưa đo dùng A2 để thử.':'Mức tự chọn trong hồ sơ, chưa phải kết quả đánh giá CEFR.')}setReady(true)}).catch(()=>{if(active){setError('Chưa đọc được hồ sơ. Bạn vẫn có thể tự chọn mức để thử.');setReady(true)}});return()=>{active=false}},[]);
 return <section className="practice-primary" aria-labelledby="practice-title">
 <header className="practice-welcome"><div><h1 id="practice-title">Mình luyện một chút nhé!</h1><p>Chọn một trong 9 dạng bài, Pami học cùng bạn.</p></div></header>
 <div className="practice-level-panel"><div><h2>Mức luyện của bạn</h2><p className="club-sub">{source}</p></div>
 <div className="practice-level-selects">{[{label:'Mức luyện Listening',value:listening,set:setListening},{label:'Mức luyện Speaking',value:speaking,set:setSpeaking}].map(x=><label key={x.label}>{x.label}<select disabled={!ready} value={x.value} onChange={e=>x.set(e.target.value as CEFRLevel)}>{LEVELS.map(l=><option key={l}>{l}</option>)}</select></label>)}</div>
 <details className="practice-level-help"><summary>Chọn mức nào để luyện vừa sức?</summary><p>Chọn mức nghe hiểu phần lớn ý chính nhưng vẫn có chỗ cần thử. Quá dễ thì tăng một mức, quá khó thì giảm một mức. Đổi ở đây chọn bài luyện nhanh, giữ nguyên đánh giá và lộ trình đang học. Bài biên soạn và AI dùng mức bạn chọn; tin tức/video giữ độ khó gốc.</p><Link href="/skills/assessment">Kiểm tra trình độ</Link></details>
 {error?<p role="status" className="text-danger">{error}</p>:null}</div>
 {(['listening','speaking'] as const).map(skill=><section key={skill} className="practice-activity-group" aria-labelledby={`practice-${skill}`}><div className="practice-group-title">{skill==='listening'?<Headphones size={22} aria-hidden="true"/>:<Mic size={22} aria-hidden="true"/>}<h2 id={`practice-${skill}`}>{skill==='listening'?'Lắng nghe & khám phá':'Nói ra & tự tin'}</h2><span>{skill==='listening'?listening:speaking}</span></div>
 <div className="practice-activity-grid">{EXERCISE_TYPES.filter(type=>exerciseSkill(type)===skill).map(type=>{const band=skill==='listening'?listening:speaking,{icon:Icon,mood,description}=activities[type];return <Link key={type} prefetch={false} href={ready?(type==='shadow_master'?`/speaking/shadowing?level=${band}`:`/skills/training?type=${type}&level=${band}`):'#'} aria-disabled={!ready} onClick={e=>{if(!ready)e.preventDefault()}} className="practice-activity">
 <div className="practice-activity-art"><ChibiMascot mood={mood} size="sm" interactive={false} showBubble={false}/><span><Icon size={22} aria-hidden="true"/></span></div>
 <div className="practice-activity-copy"><h3>{TYPE_NAMES[type]}</h3><p>{description}</p><span className="practice-activity-level">{skill==='listening'?'Listening':'Speaking'} · {band}</span></div><ArrowUpRight size={19} className="practice-activity-arrow" aria-hidden="true"/>
 </Link>})}</div></section>)}
 </section>;
}
