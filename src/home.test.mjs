import test from 'node:test';
import assert from 'node:assert/strict';
import {home,research,notes,getPreview} from './site.mjs';
const {research:seed,profile}=getPreview();
const projects=Array.from({length:12},(_,i)=>({...seed[0],id:`test-${i}`,title:`Project ${i} marker`,featured:i!==0}));
const posts=[{id:'test-note',title:'Unique note marker',category:'Research Log',date:'2026-12-16',summary:'Test',tags:[]}];
test('home shows only first two featured projects, no note listing',()=>{const html=home(posts,projects,profile);assert.equal((html.match(/class="project"/g)||[]).length,2);assert.match(html,/Project 1 marker/);assert.match(html,/Project 2 marker/);assert.doesNotMatch(html,/Project (0|3|11) marker|Unique note marker|Latest notes/);assert.match(html,/Who I am/);assert.ok(html.indexOf('Who I am')<html.indexOf('Selected research'));assert.match(html,/home-explore-row/);assert.match(html,/space-canvas/);assert.match(html,/인하공업전문대학/);});
test('dedicated pages still list all entries',()=>{assert.equal((research(projects).match(/class="project"/g)||[]).length,12);assert.match(notes(posts),/Unique note marker/);});
test('no featured projects does not display other projects',()=>{const html=home([],projects.map(p=>({...p,featured:false})),profile);assert.doesNotMatch(html,/class="project"/);});
