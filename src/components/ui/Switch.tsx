'use client';

import type { ReactNode } from 'react';

interface SwitchProps {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  label: string;
  disabled?: boolean;
  children?: ReactNode;
}

/** Shared immediate on/off control; the visible track stays separate from its hit target. */
export default function Switch({ checked, onCheckedChange, label, disabled, children }: SwitchProps) {
  return <button type="button" data-intent="ghost" role="switch" aria-label={label}
    aria-checked={checked} disabled={disabled} className="ui-switch"
    onClick={() => onCheckedChange(!checked)}>
    {children}<span className="ui-switch-track" aria-hidden="true"><i /></span>
  </button>;
}
