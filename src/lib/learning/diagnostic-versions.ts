const formVersion=/^authored-placement-([3456])-form-([1-9]|10)$/;

/** Only future selections move forward; the starting bank/current item remain frozen. */
export function nextSelectionBank(version:string):string|undefined {
 const match=formVersion.exec(version);
 return match&&match[1]!=='6'?`authored-placement-6-form-${match[2]}`:undefined;
}

export function validSelectionBank(start:unknown,selection:unknown):boolean {
 if(typeof start!=='string'||typeof selection!=='string')return false;
 const from=formVersion.exec(start),to=formVersion.exec(selection);
 return !!from&&!!to&&from[2]===to[2]&&Number(from[1])<Number(to[1]);
}

export const logicalDiagnosticItem=(id:string)=>id.replace(/^authored-placement-[3456]-form-/,'authored-placement-current-form-');
