'use client';

import { ArrowRight } from 'lucide-react';

interface Props {
  samples: { id: string; title: string; detail: string }[];
  disabled: boolean;
  onSelect: (id: string) => void;
}

export default function PracticeSampleCards({ samples, disabled, onSelect }: Props) {
  return <div className="practice-sample-grid">
    {samples.map(sample => <button type="button" data-intent="secondary" className="practice-sample-card" key={sample.id} disabled={disabled} onClick={() => onSelect(sample.id)}>
      <span className="practice-sample-copy"><strong>{sample.title}</strong><small>{sample.detail}</small></span>
      <ArrowRight size={20} aria-hidden="true" />
    </button>)}
  </div>;
}
