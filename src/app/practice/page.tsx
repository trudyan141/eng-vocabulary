import './practice.css';
import Link from 'next/link';
import PracticeLevels from '@/components/skills/PracticeLevels';
import ChibiMascot,{type MascotMood} from '@/components/manga/ChibiMascot';
import {ArrowUpRight,BookOpen,Headphones,MessagesSquare,Sparkles} from 'lucide-react';
const discoveries=[
 {href:'/skills',title:'Đánh giá & lộ trình',description:'Tìm điểm bắt đầu, học theo lộ trình của bạn.',icon:Sparkles,mood:'thinking' as MascotMood},
 {href:'/reading',title:'Reading',description:'Đọc tin, khám phá câu chuyện và từ mới.',icon:BookOpen,mood:'hover' as MascotMood},
 {href:'/listening/daily-dictation',title:'Listening',description:'Luyện nghe và chép từ video bạn yêu thích.',icon:Headphones,mood:'listening' as MascotMood},
 {href:'/speaking',title:'Speaking',description:'Trò chuyện, luyện âm và thử những ý tưởng mới.',icon:MessagesSquare,mood:'love' as MascotMood},
];
export default function Page(){
 return <div className="club-page practice-page"><PracticeLevels/>
 <section className="practice-discover" aria-labelledby="practice-your-way"><header><h2 id="practice-your-way">Practice your way</h2><p>Đổi không khí với một câu chuyện, video hoặc cuộc trò chuyện.</p></header>
 <div className="practice-discover-grid">{discoveries.map(({href,title,description,icon:Icon,mood})=><Link key={href} prefetch={false} href={href} className="practice-discover-link"><div className="practice-discover-art"><ChibiMascot mood={mood} size="sm" interactive={false} showBubble={false}/></div><div><span className="practice-discover-label"><Icon size={17} aria-hidden="true"/>{title}</span><p>{description}</p></div><ArrowUpRight size={19} aria-hidden="true"/></Link>)}</div>
 </section></div>;
}
