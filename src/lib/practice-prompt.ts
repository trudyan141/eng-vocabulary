/** Keep existing provider contracts while exposing one freeform topic/request composer. */
export function splitPracticePrompt(text: string): {topic:string;extraInstructions:string} {
  const input=text.trim();
  if(input.length<=120)return {topic:input,extraInstructions:''};
  const firstLine=input.indexOf('\n');
  let boundary=firstLine>0&&firstLine<=120?firstLine:input.lastIndexOf(' ',120);
  if(boundary<1)boundary=120;
  if(/[\uD800-\uDBFF]/.test(input.charAt(boundary-1))&&/[\uDC00-\uDFFF]/.test(input.charAt(boundary)))boundary--;
  return {topic:input.slice(0,boundary).trim(),extraInstructions:input.slice(boundary).trim()};
}
export const joinPracticePrompt=(topic:string,extraInstructions:string)=>[topic,extraInstructions].filter(Boolean).join('\n');
