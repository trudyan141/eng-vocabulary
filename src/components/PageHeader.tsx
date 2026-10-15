import type {ReactNode} from 'react';
export default function PageHeader({title,description,action}:{title:string;description:string;action?:ReactNode}){return <header className="club-heading legacy-club-heading"><div><span className="club-eyebrow">Pami · English club</span><h1>{title}</h1><p>{description}</p></div>{action}</header>}
