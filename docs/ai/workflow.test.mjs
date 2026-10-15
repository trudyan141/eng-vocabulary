import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { validateGraph, selectNext, section, inspect } from './workflow.mjs';
const task=(id,status='pending',dependsOn=[])=>({id,status,dependsOn,owner:status==='in_progress'?'codex':null});
test('dependency chain chooses current task, then next ready, never blocked',()=>{
 const tasks=[task('W0-DOCS','done'),task('W0-TOOLCHAIN','pending',['W0-DOCS']),task('W1-SCHEMAS','pending',['W0-TOOLCHAIN'])];
 assert.equal(selectNext(tasks).id,'W0-TOOLCHAIN');
 tasks[1].status='blocked';assert.equal(selectNext(tasks),undefined);
});
test('cycles and unknown IDs cannot silently produce a false ready task',()=>{
 assert(validateGraph([task('W1-SCHEMAS','pending',['W1-STORAGE']),task('W1-STORAGE','pending',['W1-SCHEMAS'])]).some(e=>e.includes('cycle')));
 assert(validateGraph([task('W1-SCHEMAS','pending',['W9-NOPE'])]).some(e=>e.includes('Unknown dependency')));
});
test('completion cannot precede prerequisites and single writer is checked',()=>{
 assert(validateGraph([task('W0-DOCS'),task('W0-TOOLCHAIN','done',['W0-DOCS'])]).some(e=>e.includes('Unfinished')));
 assert(validateGraph([task('W0-DOCS','in_progress'),task('W0-TOOLCHAIN','in_progress')]).some(e=>e.includes('Multiple active')));
});
test('scoped context extracts only selected packet, including last section',()=>{
 const text='# W1\n\n## W1-SCHEMAS\nOnly schema.\n\n## W1-STORAGE\nOnly data.\n';
 assert.equal(section(text,'W1-SCHEMAS'),'Only schema.');assert.equal(section(text,'W1-STORAGE'),'Only data.');assert.equal(section(text,'W1-UNKNOWN'),'');
});

const manifest=()=>JSON.parse(readFileSync(new URL('../work/approved-rebuild-v3/tasks.json',import.meta.url),'utf8'));
const coverage=()=>JSON.parse(readFileSync(new URL('../work/approved-rebuild-v3/route-coverage.json',import.meta.url),'utf8'));
test('done without passing evidence cannot be accepted',()=>{
 const m=manifest();m.tasks[0].status='done';m.tasks[0].evidence=[];
 const errors=inspect(m,coverage()).errors;
 assert(errors.some(e=>e.includes('done without evidence')));
 assert(errors.some(e=>e.includes('no passing evidence')));
});
test('removing one route exposes a missing coverage owner instead of silently passing',()=>{
 const c=coverage();c.routes.pop();assert(inspect(manifest(),c).errors.some(e=>e.includes('Unassigned page')));
});
