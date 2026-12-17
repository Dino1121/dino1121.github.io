import {mkdir,rm,writeFile,copyFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {fetchPosts} from './notion.mjs';
import {home,research,about,notes,article,getPreview} from './site.mjs';
const root=fileURLToPath(new URL('..',import.meta.url)),out=path.join(root,'dist');
try{process.loadEnvFile(path.join(root,'.env'));}catch(e){if(e.code!=='ENOENT')throw e;}
const env=process.env,token=env.NOTION_TOKEN;
if(env.REQUIRE_NOTION==='true'&&!token)throw Error('NOTION_TOKEN secret is required for deployment.');
const sources={notes:env.NOTION_NOTES_ID||'4373ce3f-99af-8187-abc8-000b88826a06',research:env.NOTION_RESEARCH_ID||'4373ce3f-99af-816f-a65b-000b2f2c87bd',profile:env.NOTION_PROFILE_ID||'4373ce3f-99af-81b0-9804-000be47dc00c'};
await rm(out,{recursive:true,force:true});await mkdir(out,{recursive:true});
let posts=[],{research:projects,profile}=getPreview();
if(token){posts=await fetchPosts(out,{NOTION_TOKEN:token,NOTION_DATA_SOURCE_ID:sources.notes},fetch,'notes');projects=await fetchPosts(out,{NOTION_TOKEN:token,NOTION_DATA_SOURCE_ID:sources.research},fetch,'research');const profiles=await fetchPosts(out,{NOTION_TOKEN:token,NOTION_DATA_SOURCE_ID:sources.profile},fetch,'profile');if(profiles.length>1)throw Error('Profile: publish exactly one profile.');profile=profiles[0]??null;}else console.log('Preview mode: local sample data, no live Notion sync.');
const write=async(route,html)=>{const dir=path.join(out,route);await mkdir(dir,{recursive:true});await writeFile(path.join(dir,'index.html'),html);};
await write('',home(posts,projects,profile));await write('research',research(projects));await write('about',about(profile));await write('notes',notes(posts));for(const p of posts)await write('notes/'+p.id,article(p));for(const p of projects)await write('research/'+p.id,article(p,'research'));
for(const f of ['style.css','site.js'])await copyFile(path.join(root,'src',f),path.join(out,f));await writeFile(path.join(out,'.nojekyll'),'');console.log(`Built ${4+posts.length+projects.length} pages.`);
