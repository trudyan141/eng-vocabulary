import {test} from 'node:test';import assert from 'node:assert/strict';import ts from 'typescript';import {readFileSync,readdirSync} from 'node:fs';import {join} from 'node:path';
function files(dir:string):string[]{return readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?files(join(dir,e.name)):e.name.endsWith('.tsx')?[join(dir,e.name)]:[])}
test('all native buttons declare an explicit semantic role; recording hooks share opt-in cues',()=>{
 const missing:string[]=[];let count=0;for(const file of files('src')){const source=readFileSync(file,'utf8'),sf=ts.createSourceFile(file,source,ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);function walk(n:ts.Node){if(ts.isJsxOpeningElement(n)&&n.tagName.getText(sf)==='button'){count++;if(!n.attributes.properties.some(p=>ts.isJsxAttribute(p)&&p.name.getText(sf)==='data-intent'))missing.push(`${file}:${sf.getLineAndCharacterOfPosition(n.pos).line+1}`)}ts.forEachChild(n,walk)}walk(sf)}assert(count>150);assert.deepEqual(missing,[]);
 for(const file of ['src/hooks/useSpeakingCapture.ts','src/hooks/usePracticeRecording.ts','src/components/speaking/IPAPracticeModal.tsx'])assert.match(readFileSync(file,'utf8'),/useMicrophoneCapture/);
 for(const file of ['src/hooks/useMicrophoneCapture.ts','src/hooks/useSpeechInput.ts'])assert.match(readFileSync(file,'utf8'),/recordingStartCue/);
});
