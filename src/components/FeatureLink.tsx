import Link from 'next/link';
import { ArrowUpRight, type LucideIcon } from 'lucide-react';
import ChibiMascot, {type MascotMood} from './manga/ChibiMascot';
import './feature-link.css';
const poses:Record<string,MascotMood>={'/reading/today-news':'hover','/reading/practice-reading':'thinking','/speaking/roleplay':'love','/speaking/ipa-pronounciation':'listening','/listening/daily-dictation':'listening','/vocabulary/my-words':'hover','/vocabulary/flashcards':'thinking'};
export default function FeatureLink({ href, title, description, icon: Icon, label }: {
  href: string; title: string; description: string; icon: LucideIcon; label: string; tone?: 'blue' | 'teal';
}) {
 return <Link prefetch={false} href={href} className="pami-feature-link">
  <div className="pami-feature-art"><ChibiMascot mood={poses[href.split('?')[0]]||'hover'} size="md" interactive={false} showBubble={false}/><span><Icon size={19} aria-hidden="true"/></span></div>
  <div className="pami-feature-copy"><span className="pami-feature-label">{label}</span><h2>{title}</h2><p>{description}</p></div>
  <ArrowUpRight className="pami-feature-arrow" size={20} aria-hidden="true"/>
 </Link>;
}
