import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {auditCss,checkCss} from '../scripts/check-css.mjs';

test('all authored stylesheets have explicit layers, unique ownership and no importance escalation',()=>{
 assert.deepEqual(checkCss().errors,[]);
});
test('CSS guard rejects duplicate owners across chunks/normalized media queries and property patches',()=>{
 const report=auditCss([
  {file:'first.css',css:'@layer app-components{@media(max-width: 767px){.control{padding:8px}}}'},
  {file:'second.css',css:'@layer app-components{@media (max-width:767px){.control{padding:2px;padding:4px!important}}}'},
 ]);
 assert(report.errors.some(e=>e.includes('repeated selector/context')));
 assert(report.errors.some(e=>e.includes('repeated property')));
 assert(report.errors.some(e=>e.includes('!important')));
});
test('CSS guard rejects unlayered and misplaced global defaults while allowing explicit responsive/state variants',()=>{
 assert(auditCss([{file:'new.css',css:'.control{height:44px}'}]).errors.some(e=>e.includes('explicit application layer')));
 assert(auditCss([{file:'new.css',css:'@layer app-components{button[data-intent]{height:44px}}'}]).errors.some(e=>e.includes('broad intent')));
 assert.deepEqual(auditCss([{file:'new.css',css:'@layer app-components{.control{height:44px}@media(max-width:767px){.control{height:40px}}.control[aria-pressed=true]{color:teal}}@layer app-states{@media(prefers-reduced-motion:reduce){.control{animation:none}}}'}]).errors,[]);
});

test('JSX cannot escalate utility importance or restyle geometry owned by shared controls',async()=>{
 const {default:ts}=await import('typescript');const {readFileSync,readdirSync}=await import('node:fs');const {join}=await import('node:path');
 const files=(dir:string):string[]=>readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?files(join(dir,e.name)):e.name.endsWith('.tsx')?[join(dir,e.name)]:[]);
 const errors:string[]=[];
 for(const file of files('src')){
  const sf=ts.createSourceFile(file,readFileSync(file,'utf8'),ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);
  function walk(node:import('typescript').Node){
   if(ts.isJsxAttribute(node)&&node.name.getText(sf)==='className'&&node.initializer){
    const chunks:string[]=[];
    const collect=(n:import('typescript').Node)=>{if(ts.isStringLiteral(n)||ts.isNoSubstitutionTemplateLiteral(n)||ts.isTemplateHead(n)||ts.isTemplateMiddle(n)||ts.isTemplateTail(n))chunks.push(n.text);else ts.forEachChild(n,collect)};collect(node.initializer);
    const text=chunks.join(' '),tokens=text.split(/\s+/);
    if(tokens.some(t=>/^(?:[\w-]+:)*![\w-]|^[\w:[\]/.-]+!$/.test(t)))errors.push(`${file}: important utility`);
    if(tokens.some(t=>['practice-submit','ui-switch','ui-switch-track','icon-action'].includes(t))&&tokens.some(t=>/^(?:[\w-]+:)*(?:bg-|p[xytrbl]?-|w-|h-|size-|min-w-|min-h-|rounded-|border-)/.test(t)))errors.push(`${file}: geometry/paint utility competes with owned shared control`);
   }
   ts.forEachChild(node,walk);
  }walk(sf);
 }
 assert.deepEqual(errors,[]);
});

test('every switch uses the shared component instead of copying markup',()=>{
 const walk=(path:string):string[]=>readdirSync(path,{withFileTypes:true}).flatMap((e:{name:string;isDirectory:()=>boolean})=>e.isDirectory()?walk(`${path}/${e.name}`):e.name.endsWith('.tsx')?[`${path}/${e.name}`]:[]);
 const copies=walk('src').filter(f=>f!=='src/components/ui/Switch.tsx'&&/role=["']switch["']/.test(readFileSync(f,'utf8')));
 assert.deepEqual(copies,[]);
});
