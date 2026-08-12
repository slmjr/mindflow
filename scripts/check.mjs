import {readFile} from 'node:fs/promises';
const root=new URL('../',import.meta.url),html=await readFile(new URL('index.html',root),'utf8'),failures=[];
if(/<script[^>]+src=/i.test(html))failures.push('external script found');
if(/<link[^>]+stylesheet/i.test(html))failures.push('external stylesheet found');
const scripts=[...html.matchAll(/<script(?![^>]*src=)[^>]*>([\s\S]*?)<\/script>/gi)];
if(scripts.length!==1)failures.push(`expected one inline script, found ${scripts.length}`);
for(const [,script] of scripts){try{new Function(script)}catch(error){failures.push(`JavaScript syntax: ${error.message}`)}}
const ids=[...html.matchAll(/\sid="([^"]+)"/g)].map(match=>match[1]),duplicates=ids.filter((id,index)=>ids.indexOf(id)!==index);
if(duplicates.length)failures.push(`duplicate ids: ${[...new Set(duplicates)].join(', ')}`);
for(const marker of ['Quick capture thought','Reflect on this space','Complete JSON backup','Other OpenAI-compatible API','mindflow.state.v2','Crypto addresses','Find all thoughts','Edit connection','Overview map. Click to move around the canvas','Add a named area','Thread Lens','Journey mode','Evolution view','journeyEditorDialog','evolutionDialog'])if(!html.includes(marker))failures.push(`missing marker: ${marker}`);
if(failures.length){console.error(failures.join('\n'));process.exit(1)}
console.log(`Static checks passed: ${ids.length} unique ids, standalone runtime, and release features.`);
await import('./logic-check.mjs');
