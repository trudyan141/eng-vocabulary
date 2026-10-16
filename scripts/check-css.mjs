import {createRequire} from 'node:module';
import {readFileSync,readdirSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
// Use the parser declared by the installed Next compiler; no extra dependency/lock change.
const projectRequire=createRequire(resolve('package.json'));
const nextRequire=createRequire(projectRequire.resolve('next/package.json'));
const postcss=nextRequire('postcss');
export function cssFiles(dir='src'){
 return readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?cssFiles(join(dir,e.name)):e.name.endsWith('.css')?[join(dir,e.name)]:[]);
}
const canonical=s=>s.replace(/(?<!:):before\b/g,'::before').replace(/(?<!:):after\b/g,'::after').replace(/\s*([:(),>+~])\s*/g,'$1').replace(/\s+/g,' ').trim();
/** Inspect authored CSS, including files not yet imported by any route. */
export function auditCss(sources){
 const errors=[],owners=new Map();let rules=0,declarations=0;
 for(const {file,css}of sources){
  let ast;try{ast=postcss.parse(css,{from:file})}catch{errors.push(`${file}: invalid CSS`);continue}
  ast.walkRules(rule=>{
   if(rule.parent.name?.includes('keyframes'))return;
   rules++;let context=[],layer='';
   for(let p=rule.parent;p&&p.type!=='root';p=p.parent){context.unshift(`${p.name} ${canonical(p.params||'')}`);if(p.name==='layer')layer=p.params}
   const where=`${file}:${rule.source?.start?.line||1}`;
   if(!['app-intents','app-components','app-states'].includes(layer))errors.push(`${where}: selector must belong to an explicit application layer`);
   if(layer==='app-intents'&&file!=='src/app/globals.css')errors.push(`${where}: shared intent defaults have one owner: globals.css`);
   for(const selector of postcss.list.comma(rule.selector)){
    const key=`${context.join('|')} :: ${canonical(selector)}`;
    if(owners.has(key))errors.push(`${where}: repeated selector/context ${selector}; owner ${owners.get(key)}`);else owners.set(key,where);
    if(/^button\[data-intent(?:[=\]])/.test(selector)&&!selector.includes('[data-recording=')&&layer!=='app-intents')errors.push(`${where}: broad intent selector must stay below component rules in app-intents`);
   }
   const props=new Set();for(const d of rule.nodes||[]){if(d.type!=='decl')continue;if(props.has(d.prop))errors.push(`${where}: repeated property ${d.prop}`);props.add(d.prop)}
  });
  ast.walkDecls(d=>{declarations++;if(d.important)errors.push(`${file}:${d.source?.start?.line||1}: !important is prohibited; fix ownership/layer/state instead`)});
 }
 return {errors,files:sources.length,rules,declarations};
}
export function checkCss(){
 const sources=cssFiles().map(file=>({file,css:readFileSync(file,'utf8')})),report=auditCss(sources);
 const globals=postcss.parse(sources.find(s=>s.file==='src/app/globals.css').css);
 const orders=globals.nodes.filter(n=>n.type==='atrule'&&n.name==='layer'&&!n.nodes);
 if(orders.length!==1||canonical(orders[0].params)!=='theme,base,components,utilities,app-intents,app-components,app-states')report.errors.push('globals.css: preserve the single declared cascade order before imports');
 return report;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 const report=checkCss();if(report.errors.length){console.error(report.errors.join('\n'));process.exitCode=1}else console.log(`CSS ownership: ${report.files} files, ${report.rules} rules, ${report.declarations} declarations; no duplicate owners, duplicate properties, unlayered rules or !important.`);
}
