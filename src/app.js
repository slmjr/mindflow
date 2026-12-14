'use strict';
const $=(selector,root=document)=>root.querySelector(selector),$$=(selector,root=document)=>[...root.querySelectorAll(selector)];
const esc=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const clamp=(value,min,max)=>Math.min(max,Math.max(min,Number(value)||0));
const now=()=>Date.now();
const APP_VERSION='2.4.0',APP_KEY='mindflow.state.v2',ONBOARD_KEY='mindflow.onboarded.v2',LEGACY_KEY='mindflow_data';
const NODE_W=260,DEFAULT_VIEW={x:420,y:250,zoom:1};
const KINDS={idea:{label:'Idea',icon:'●'},question:{label:'Question',icon:'?'},action:{label:'Action',icon:'→'},note:{label:'Note',icon:'—'}};
const ENERGIES={violet:'#8162e5',blue:'#418fe2',green:'#259a79',amber:'#e69636',rose:'#e66a86'};
const KIND_COLORS={idea:'violet',question:'rose',action:'green',note:'blue'};
// Original, self-contained landscape covers. Only the short cover key is saved.
const COVERS = {
  dusk: 'Pagoda at dusk',
  river: 'River valley',
  dawn: 'Sunrise',
  night: 'Moonlight'
};

function pagoda() {
  const floors = Array.from({length:5}, (_, i) => {
    const w = 13 + 2.6*i;
    return `<g transform="translate(0 ${i*8.6})">
      <rect x="${-w*.52}" y="-7" width="${w*1.04}" height="9" fill="#491f42"/>
      <path d="M${-w/2} -2h${w}M-4 -6v4M4 -6v4" stroke="#f59258" stroke-width="1.8"/>
      <path d="M${-w} 0Q-8 -1 0 -9Q8 -1 ${w} 0l-4 2h${8-2*w}Z" fill="#292148"/>
      <path d="M${-w} -1Q0 2 ${w} -1" fill="none" stroke="#ffbc80" stroke-width=".65"/>
    </g>`;
  }).join('');
  return `<g transform="translate(211 65)">
    <path d="M-12 34h24v13h-24zM-1 -9l1 -23 1 23Z" fill="#291d40"/>
    <path d="M0 -26v14" stroke="#362348" stroke-width="3" stroke-dasharray="1.1 1"/>
    <circle cy="-28" r="1.4" fill="#33254c"/>${floors}</g>`;
}

let nextCover=0;
function coverArt(key,token=++nextCover){
  if (!Object.hasOwn(COVERS,key)) return '';
  const [sky,haze,sun,far,mid,near,ink] = {
    dusk:['#bba8ee','#ffdaa5','#ff6a49','#d1889f','#9c659a','#6a4a88','#362657'],
    dawn:['#f5b2a1','#ffe8aa','#fc724f','#fbaf73','#e37562','#af4d60','#683755'],
    river:['#93cfd9','#ffebc1','#fffbcc','#90c0b7','#5eaaa2','#317d80','#195263'],
    night:['#443684','#e5a7d4','#fff9cd','#a183d1','#7064b2','#4c4590','#262458']
  }[key];
  const city = key==='dusk', lake = key==='river'||key==='night';
  const pine = (x,y,h)=>`<path transform="translate(${x} ${y}) scale(${h/40})" d="M0 -40l6 16-3 -1 5 10-4 -1 6 10-9 -1v9h-2v-9l-9 1 6-10-4 1 5-10-3 1z"/>`;
  const trees = [[3,104,45],[15,112,39],[24,115,52],[34,120,42],[43,121,33],[55,125,24],[280,120,42],[264,121,52],[251,124,36],[239,125,28]];
  return `<svg class="cover-art" viewBox="0 0 280 126" preserveAspectRatio="xMidYMid slice" aria-hidden="true" >
    <defs><linearGradient id="sky-${token}" x2="0" y2="1"><stop stop-color="${sky}"/><stop offset=".68" stop-color="${haze}"/></linearGradient></defs>
    <rect width="280" height="126" fill="url(#sky-${token})"/>
    <circle cx="${city?132:107}" cy="54" r="29" fill="${sun}"/>
    ${key==='night'?'<circle cx="119" cy="47" r="24" fill="#8565ab"/>':''}
    <path d="M-4 31h50m-22 4h44m-15-9h29m60 35h59M88 64h30m-90-13h39m105-31h53m11 18h55" stroke="#ffefd4" stroke-width="2" opacity=".67"/>
    <path fill="${far}" d="M0 69 20 63 40 64 71 52 88 58 96 57 116 67 138 72 163 68 192 52 204 56 214 53 235 64 280 53V126H0Z"/>
    <path fill="${mid}" d="M0 59 27 71 39 70 60 81 103 76 115 80 127 78 166 85 202 72 218 75 236 68 248 70 280 54V126H0Z"/>
    <path fill="${near}" d="M0 69Q25 68 42 80T113 91L147 95 186 84 204 88 233 78 248 81 280 67V126H0Z"/>
    <path fill="#fff4ce" opacity=".42" d="M55 84h48l17 3h32l-18 3h-23zM143 76h40l-22 2Z"/>
    ${lake?`<path fill="${haze}" d="M0 94h280v32H0z"/><path stroke="${mid}" opacity=".66" d="M75 100h99m-10 3h49m-90 8h54m-95-5h56m-83 13h100m-10 3h53"/>`:''}
    ${city?pagoda():''}
    <g fill="${ink}"><path d="M0 81Q20 104 60 109L108 126H0ZM280 85l-37 14-42 8-39 19h118Z"/>
    ${trees.map(t=>pine(...t)).join('')}</g>
    <path d="M74 42q4 -1 7 3 1 -5 6 -6M85 31q3 0 5 2 2 -3 5 -4M62 39q3 0 5 2 1 -3 4 -4" fill="none" stroke="${ink}" stroke-width="1.3"/>
    </svg>`;
}
const EDGE_TYPES={relates:'relates to',supports:'supports',leads:'leads to',challenges:'challenges',answers:'answers',part:'is part of'};
const WALLETS=[['EVM','0x56F9ef45f059db623fC971dFfF79B3Aa5717cFDb'],['Bitcoin','bc1q89jdjfnds2sgnuzqqjhqmnlcahu9zcpx23ycgh'],['Solana','HDt7aHZSe2w4CjHj4sNFHAbQVdShADBrgS1hRrRo1n8b']];
const STOPWORDS=new Set('a an and are as at be been but by can could did do does for from had has have how i if in into is it its may might more my no not of on or our so than that the their then there they this to too up was we were what when where which who why will with would you your'.split(' '));
const TEMPLATES=[
 {id:'kyoto',title:'Kyoto weekend',description:'Explore a weekend in Kyoto, with a few loose plans and room to wander.',
  nodes:[
   ['A slow weekend in Kyoto','idea','violet',420,144,['kyoto','weekend'],'Two days, no rush. One plan each day and time to get lost.','dusk'],
   ['Philosopher’s Path','note','blue',0,10,['walks'],'Follow the canal to a quiet café.','river'],
   ['Where should we stay?','question','rose',0,350,['stay'],'Near the river or in the old streets of Higashiyama?'],
   ['Book a machiya','action','green',840,-12,['stay'],'Look for a courtyard garden and a deep wooden bath.'],
   ['Tea & wagashi in Uji','idea','amber',840,200,['food'],'Try grinding our own matcha at a tea house.'],
   ['Pack the film camera','action','green',840,426,['packing'],'Bring a spare roll for the walk.']
  ],edges:[[0,1,'leads','morning walk'],[0,2,'relates','a base'],[0,3,'leads','reserve'],[0,4,'relates','day trip'],[0,5,'leads','bring along']],journey:[0,2,3,1,4,5]},
 {id:'project',title:'Shape a project',description:'Move from purpose to next actions without losing the open questions.',nodes:[['What are we trying to change?','question','violet',0,0,['purpose']],['What would “done” feel like?','idea','green',360,-100,['outcome']],['What do we know already?','note','blue',360,160,['context']],['What could get in the way?','question','rose',720,-80,['risk']],['Choose the next small step','action','amber',720,190,['next']]],edges:[[0,1,'leads'],[0,2,'relates'],[1,3,'challenges'],[1,4,'leads']]},
 {id:'decision',title:'Think through a decision',description:'Set the choice beside values, evidence, uncertainty, and a reversible step.',nodes:[['What decision is actually being made?','question','violet',0,80,['decision']],['What matters most here?','idea','rose',340,-90,['values']],['What does the evidence suggest?','note','blue',340,180,['evidence']],['What am I still assuming?','question','amber',680,-80,['assumption']],['What is a safe experiment?','action','green',680,190,['experiment']]],edges:[[0,1,'relates'],[0,2,'relates'],[2,3,'challenges'],[1,4,'leads'],[3,4,'leads']]},
 {id:'reflection',title:'A weekly reflection',description:'Notice energy, learning, friction, and the one thread worth carrying forward.',nodes:[['What gave me energy?','question','green',0,0,['energy']],['What drained or distracted me?','question','rose',330,0,['friction']],['What surprised me?','idea','violet',165,210,['learning']],['What wants more attention?','question','blue',500,210,['attention']],['One promise to next week','action','amber',335,420,['next']]],edges:[[0,2,'leads'],[1,2,'leads'],[2,3,'relates'],[3,4,'leads']]}
];

let appState,storage,storageMode='memory';
const runtime={view:'canvas',outlineFilter:'all',branchFrom:null,captureKind:'auto',cover:'',selectedNode:null,selectedEdge:null,selectedFrame:null,tool:'select',toolBeforeSpace:null,connectFrom:null,newPosition:null,newFramePosition:null,drag:null,frameDrag:null,pan:null,gesture:null,gestureLocked:false,pointers:new Map(),minimapTransform:null,spaceHeld:false,focusRoot:null,focusDepth:1,journeyIndex:0,evolutionMoments:[],evolutionIndex:0,evolutionTimer:null,history:new Map(),future:new Map(),importText:'',searchIndex:0,saveTimer:null,renderQueued:false,settingsBackup:null};

function uid(prefix='id'){try{return`${prefix}-${crypto.randomUUID()}`}catch{return`${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2,9)}`}}
function finite(value,fallback=0){const n=Number(value);return Number.isFinite(n)?n:fallback}
function cleanText(value,max=2000){return String(value??'').replace(/\u0000/g,'').trim().slice(0,max)}
function freshBoard(title='Untitled space'){return{id:uid('space'),title,createdAt:now(),updatedAt:now(),nodes:[],edges:[],frames:[],journey:[],activity:[],view:{...DEFAULT_VIEW}}}
function freshState(){const board=freshBoard('My first space');return{version:APP_VERSION,activeBoardId:board.id,boards:[board],settings:{theme:'system',reducedMotion:false,provider:'local',endpoint:'',models:{venice:'qwen3-4b',openai:'gpt-5-mini',custom:''},filters:{idea:true,question:true,action:true,note:true}}}}
function normalizeNode(raw,index=0){if(!raw||typeof raw!=='object')return null;const text=cleanText(raw.text??raw.content,2000);if(!text)return null;const created=finite(raw.createdAt??raw.timestamp,now());return{id:cleanText(raw.id,100)||uid('thought'),text,details:cleanText(raw.details,4000),cover:Object.hasOwn(COVERS,raw.cover)?String(raw.cover):'',done:raw.kind==='action'&&raw.done===true,kind:Object.hasOwn(KINDS,raw.kind)?raw.kind:'idea',energy:Object.hasOwn(ENERGIES,raw.energy)?raw.energy:({creative:'violet',calm:'blue',growth:'green',urgent:'amber',passion:'rose'}[raw.energy]||'violet'),tags:[...new Set((Array.isArray(raw.tags)?raw.tags:[]).map(tag=>cleanText(tag,32).toLowerCase()).filter(Boolean))].slice(0,12),x:clamp(finite(raw.x,index*40),-100000,100000),y:clamp(finite(raw.y,index*30),-100000,100000),createdAt:created,updatedAt:finite(raw.updatedAt,created)} }
function normalizeFrame(raw,index=0){if(!raw||typeof raw!=='object')return null;return{id:cleanText(raw.id,100)||uid('area'),title:cleanText(raw.title??raw.name,80)||`Area ${index+1}`,color:ENERGIES[raw.color]?raw.color:'violet',x:clamp(finite(raw.x,index*35),-100000,100000),y:clamp(finite(raw.y,index*35),-100000,100000),width:clamp(finite(raw.width,660),320,3000),height:clamp(finite(raw.height,390),220,3000),createdAt:finite(raw.createdAt,now()),updatedAt:finite(raw.updatedAt,now())}}
function normalizeActivity(raw){if(!raw||typeof raw!=='object')return null;const label=cleanText(raw.label,160);if(!label)return null;return{id:cleanText(raw.id,100)||uid('event'),at:finite(raw.at,now()),type:cleanText(raw.type,40)||'change',label,refId:cleanText(raw.refId,100)}}
function normalizeBoard(raw,index=0){if(!raw||typeof raw!=='object')return null;const nodes=(Array.isArray(raw.nodes)?raw.nodes:Array.isArray(raw.thoughts)?raw.thoughts:[]).map(normalizeNode).filter(Boolean),ids=new Set(nodes.map(node=>node.id)),seen=new Set(),edges=(Array.isArray(raw.edges)?raw.edges:Array.isArray(raw.connections)?raw.connections:[]).map(edge=>{const from=cleanText(edge.from,100),to=cleanText(edge.to,100);if(!from||!to||from===to||!ids.has(from)||!ids.has(to))return null;const pair=[from,to].sort().join('|');if(seen.has(pair))return null;seen.add(pair);return{id:cleanText(edge.id,100)||uid('link'),from,to,type:Object.hasOwn(EDGE_TYPES,edge.type)?edge.type:'relates',label:cleanText(edge.label,80),createdAt:finite(edge.createdAt??edge.timestamp,now())}}).filter(Boolean),frames=(Array.isArray(raw.frames)?raw.frames:Array.isArray(raw.areas)?raw.areas:[]).map(normalizeFrame).filter(Boolean),journey=[...new Set((Array.isArray(raw.journey)?raw.journey:Array.isArray(raw.journey?.nodeIds)?raw.journey.nodeIds:[]).map(id=>cleanText(id,100)).filter(id=>ids.has(id)))],activity=(Array.isArray(raw.activity)?raw.activity:[]).map(normalizeActivity).filter(Boolean).sort((a,b)=>a.at-b.at).slice(-240),view=raw.view||{};return{id:cleanText(raw.id,100)||uid('space'),title:cleanText(raw.title,80)||`Space ${index+1}`,createdAt:finite(raw.createdAt,now()),updatedAt:finite(raw.updatedAt,now()),nodes,edges,frames,journey,activity,view:{x:clamp(finite(view.x,DEFAULT_VIEW.x),-100000,100000),y:clamp(finite(view.y,DEFAULT_VIEW.y),-100000,100000),zoom:clamp(finite(view.zoom,1),.2,2.5)}}}
function normalizeState(raw){const base=freshState();if(!raw||typeof raw!=='object')return base;const boards=(Array.isArray(raw.boards)?raw.boards:[]).map(normalizeBoard).filter(Boolean);if(!boards.length)boards.push(freshBoard());const settings=raw.settings||{},models=settings.models||{},filters=settings.filters||{};return{version:APP_VERSION,activeBoardId:boards.some(board=>board.id===raw.activeBoardId)?raw.activeBoardId:boards[0].id,boards,settings:{theme:['system','light','dark'].includes(settings.theme)?settings.theme:'system',reducedMotion:Boolean(settings.reducedMotion),provider:['local','venice','openai','custom'].includes(settings.provider)?settings.provider:'local',endpoint:cleanText(settings.endpoint,500),models:{venice:cleanText(models.venice,120)||'qwen3-4b',openai:cleanText(models.openai,120)||'gpt-5-mini',custom:cleanText(models.custom,120)},filters:Object.fromEntries(Object.keys(KINDS).map(kind=>[kind,filters[kind]!==false]))}}}
function probeStorage(){try{localStorage.setItem('__mindflow_probe__','1');localStorage.removeItem('__mindflow_probe__');storageMode='local';return localStorage}catch{try{sessionStorage.setItem('__mindflow_probe__','1');sessionStorage.removeItem('__mindflow_probe__');storageMode='session';return sessionStorage}catch{return null}}}
function migrateLegacy(){try{const raw=localStorage.getItem(LEGACY_KEY);if(!raw)return null;const old=JSON.parse(raw),board=normalizeBoard({id:uid('space'),title:'Imported MindFlow space',thoughts:old.thoughts,connections:old.connections,view:DEFAULT_VIEW});if(!board?.nodes.length)return null;const state=freshState();state.boards=[board];state.activeBoardId=board.id;return state}catch{return null}}
function loadState(){
  try{
    const saved=runtime.saved=storage?.getItem(APP_KEY);
    if(saved){
      const state=JSON.parse(saved);
      if(!Array.isArray(state?.boards)||!state.boards.length)throw new Error();
      return normalizeState(state);
    }
    const migrated=migrateLegacy();
    if(migrated){setTimeout(()=>toast('Your original MindFlow thoughts were upgraded.'),500);return migrated}
    runtime.firstRun=!storage?.getItem(ONBOARD_KEY);
  }catch{
    // Don't overwrite an unreadable saved canvas with an empty one on startup.
    storage=null;
    storageMode='memory';
    setTimeout(()=>toast('Saved spaces could not be read. The original data was left in place.','error'),250);
  }
  return freshState();
}
function storageWarning(message){
  const status=$('#saveStatus');
  status.innerHTML='<span></span>'+esc(message);
  status.classList.add('warning');
  status.title='Choose Export & backup in the menu to keep a copy of this tab.';
}
function saveState(immediate=false){
  clearTimeout(runtime.saveTimer);
  const perform=()=>{
    runtime.saveTimer=null;
    appState.version=APP_VERSION;
    try{
      if(!storage)throw new Error();
      if(runtime.saved!==storage.getItem(APP_KEY)){
        storageWarning('Changed elsewhere · export this tab');
        return false;
      }
      const saved=JSON.stringify(appState);
      storage.setItem(APP_KEY,saved);
      runtime.saved=saved;
      const status=$('#saveStatus');
      status.innerHTML='<span></span>'+(storageMode==='local'?'Saved locally':'Session only · export a copy');
      status.classList.toggle('warning',storageMode!=='local');
      status.removeAttribute('title');
      return true;
    }catch{
      storageWarning('Not saved · export a backup');
      return false;
    }
  };
  if(immediate)return perform();
  runtime.saveTimer=setTimeout(perform,180);
}
function board(){return appState.boards.find(item=>item.id===appState.activeBoardId)||appState.boards[0]}
function nodeById(id){return board().nodes.find(node=>node.id===id)}
function edgeById(id){return board().edges.find(edge=>edge.id===id)}
function frameById(id){return board().frames.find(frame=>frame.id===id)}
function snapshot(current=board()){return JSON.stringify({nodes:current.nodes,edges:current.edges,frames:current.frames,journey:current.journey,view:current.view})}
function pushHistory(){const id=board().id,list=runtime.history.get(id)||[];list.push(snapshot());if(list.length>60)list.shift();runtime.history.set(id,list);runtime.future.set(id,[]);updateUndoButtons()}
function recordActivity(type,label,refId='',at=now()){const current=board(),entry=normalizeActivity({type,label,refId,at});if(!entry)return;current.activity.push(entry);if(current.activity.length>240)current.activity=current.activity.slice(-240)}
function mutate(action,{render=true,history=true,activity=null}={}){if(history)pushHistory();action();if(activity){const detail=typeof activity==='function'?activity():activity;if(detail)recordActivity(detail.type||'change',detail.label||String(detail),detail.refId||'')}board().updatedAt=now();saveState();if(render)renderAll()}
function restoreSnapshot(data){try{const parsed=JSON.parse(data),current=board(),normalized=normalizeBoard({...current,...parsed});current.nodes=normalized.nodes;current.edges=normalized.edges;current.frames=normalized.frames;current.journey=normalized.journey;current.view=normalized.view;cancelBranch();cancelConnection();runtime.selectedNode=null;runtime.selectedEdge=null;runtime.selectedFrame=null;runtime.focusRoot=null;saveState();renderAll()}catch{toast('That history step could not be restored.','error')}}
function undo(){const id=board().id,list=runtime.history.get(id)||[];if(!list.length)return;const previous=list.pop(),future=runtime.future.get(id)||[];future.push(snapshot());runtime.future.set(id,future);restoreSnapshot(previous);updateUndoButtons()}
function redo(){const id=board().id,list=runtime.future.get(id)||[];if(!list.length)return;const next=list.pop(),history=runtime.history.get(id)||[];history.push(snapshot());runtime.history.set(id,history);restoreSnapshot(next);updateUndoButtons()}
function updateUndoButtons(){
  const id=board()?.id;
  $('#undoMobile').disabled=$('#undoBtn').disabled=!runtime.history.get(id)?.length;
  $('#redoMobile').disabled=$('#redoBtn').disabled=!runtime.future.get(id)?.length;
}

function applySettings(){const chosen=appState.settings.theme==='system'?(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'):appState.settings.theme;document.documentElement.dataset.theme=chosen;document.documentElement.dataset.reducedMotion=String(appState.settings.reducedMotion);document.querySelector('meta[name=theme-color]').content=chosen==='dark'?'#16171e':'#f8f9fd'}
function renderAll(){renderBoards();renderFilters();renderCanvas();if($('#insightsDrawer').ariaHidden==='false')renderInsights();updateProviderUI();updateUndoButtons()}
function renderBoards(){$('#boardNameHeader').textContent=board().title;$('#boardList').innerHTML=[...appState.boards].sort((a,b)=>b.updatedAt-a.updatedAt).map(item=>`<div class="board-item ${item.id===board().id?'active':''}"><button class="board-item-main" data-board="${esc(item.id)}" type="button"><strong>${esc(item.title)}</strong><small>${item.nodes.length} thought${item.nodes.length===1?'':'s'} · ${relativeTime(item.updatedAt)}</small></button><div><button class="board-item-menu" data-rename-board="${esc(item.id)}" type="button" aria-label="Rename ${esc(item.title)}" title="Rename">✎</button><button class="board-item-menu danger-text" data-delete-board="${esc(item.id)}" type="button" aria-label="Delete ${esc(item.title)}" title="Delete">×</button></div></div>`).join('')}
function renderFilters(){$('#kindFilters').innerHTML=Object.entries(KINDS).map(([kind,meta])=>`<button class="${appState.settings.filters[kind]?'active':''}" data-filter-kind="${kind}" type="button" aria-pressed="${appState.settings.filters[kind]}">${meta.label}</button>`).join('')}
function focusNeighborhood(rootId,depth=1,nodes=board().nodes,edges=board().edges){const valid=new Set(nodes.map(node=>node.id));if(!valid.has(rootId))return new Set();const found=new Set([rootId]);let frontier=new Set([rootId]);for(let step=0;step<clamp(depth,1,3);step++){const next=new Set();edges.forEach(edge=>{if(frontier.has(edge.from)&&valid.has(edge.to)&&!found.has(edge.to))next.add(edge.to);if(frontier.has(edge.to)&&valid.has(edge.from)&&!found.has(edge.from))next.add(edge.from)});next.forEach(id=>found.add(id));frontier=next;if(!frontier.size)break}return found}
function activeFocusIds(){if(!runtime.focusRoot)return null;const ids=focusNeighborhood(runtime.focusRoot,runtime.focusDepth);if(!ids.size){runtime.focusRoot=null;return null}return ids}
function nodesInsideFrame(frame,nodes=board().nodes){return nodes.filter(node=>{const size=nodeDimensions(node.id),cx=node.x+size.w/2,cy=node.y+size.h/2;return cx>=frame.x&&cx<=frame.x+frame.width&&cy>=frame.y&&cy<=frame.y+frame.height})}
function frameMarkup(frame,focusIds){const count=nodesInsideFrame(frame).length,muted=focusIds&&!nodesInsideFrame(frame).some(node=>focusIds.has(node.id));return`<section class="thought-frame ${runtime.selectedFrame===frame.id?'selected':''} ${muted?'focus-muted':''}" data-frame-id="${esc(frame.id)}" style="left:${frame.x}px;top:${frame.y}px;width:${frame.width}px;height:${frame.height}px;--frame-color:${ENERGIES[frame.color]}" aria-label="Area: ${esc(frame.title)}"><div class="frame-head" tabindex="0"><i class="frame-dot"></i><strong>${esc(frame.title)}</strong><small>${count} thought${count===1?'':'s'}</small><button data-frame-edit="${esc(frame.id)}" type="button" aria-label="Edit area"><svg viewBox="0 0 24 24"><path d="m4 20 4.5-1 10-10a2.1 2.1 0 0 0-3-3l-10 10L4 20Z"/></svg></button></div><i class="frame-resize" aria-hidden="true"></i></section>`}
function updateFocusStatus(ids){const status=$('#focusStatus');if(!runtime.focusRoot||!ids){status.classList.add('hidden');status.innerHTML='';return}const root=nodeById(runtime.focusRoot);status.classList.remove('hidden');status.innerHTML=`<span>Thread Lens · <strong>${esc(truncate(root?.text||'Thought',42))}</strong> · ${ids.size} thought${ids.size===1?'':'s'}</span><button data-focus-action="widen" type="button">${runtime.focusDepth<3?'Widen':'Narrow'}</button><button data-focus-action="exit" type="button">Exit</button>`}
function renderCanvas(){const current=board(),visible=current.nodes.filter(node=>appState.settings.filters[node.kind]),hiddenCount=current.nodes.length-visible.length,status=$('#filterStatus'),focusIds=activeFocusIds();$('#emptyState').classList.toggle('hidden',current.nodes.length>0||current.frames.length>0);status.classList.toggle('hidden',hiddenCount===0);status.innerHTML=visible.length?`${hiddenCount} thought${hiddenCount===1?' is':'s are'} hidden · <strong>Show all</strong>`:`All thought types are hidden · <strong>Show all</strong>`;$('#frameLayer').innerHTML=current.frames.map(frame=>frameMarkup(frame,focusIds)).join('');$('#nodeLayer').innerHTML=current.nodes.map(node=>nodeMarkup(node,focusIds)).join('');updateFocusStatus(focusIds);renderEdges(focusIds);applyView();updateSearchResults();if(runtime.view==='outline')renderOutline()}
const SYMBOLS={
  idea:'<path d="M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9zm1 4h4"/>',
  note:'<path d="M5 3h14v12l-6 6H5zM13 21v-6h6M9 8h6m-6 4h3"/>',
  question:'<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 4 2.8c-.9.5-1 1.2-1 2M12 17h.01"/>',
  action:'<rect x="3" y="3" width="18" height="18" rx="5"/><path d="m7.5 12 3 3 6-6"/>',
  auto:'<path d="M12 20H4v-4L16 4a2.8 2.8 0 0 1 4 4L8 20m6-14 4 4"/>',
  branch:'<path d="M5 3v12a4 4 0 0 0 4 4h11M5 11c1-4 4-5 7-5h8m-3-3 3 3-3 3m0 7 3 3-3 3"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  jump:'<circle cx="12" cy="12" r="7"/><path d="M12 2v5m0 10v5M2 12h5m10 0h5"/><circle cx="12" cy="12" r="1"/>',
  check:'<path d="m5 12 4 4 10-10"/>',
  down:'<path d="m6 9 6 6 6-6"/>',
  dots:'<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3"/>',
  trash:'<path d="M3 6h18m-12 0V3h6v3m-9 0 1 15h10l1-15m-8 4v7m4-7v7"/>',
  copy:'<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 5V3H3v13h2"/>',
  lens:'<circle cx="12" cy="12" r="4"/><path d="M9 3H3v6m12-6h6v6M3 15v6h6m6 0h6v-6"/>',
  journey:'<path d="M5 18c4-9 10-9 14-12M6 7h.01M18 17h.01"/><circle cx="6" cy="7" r="2"/><circle cx="18" cy="17" r="2"/>'
};
function icon(name) {
  return `<svg viewBox="0 0 24 24" aria-hidden="true">${SYMBOLS[name]}</svg>`;
}
function actionCheck(node){
  if(node.kind!=='action')return '';
  const label=node.done?'Reopen action':'Complete action';
  return `<button type="button" class="action-check" role="checkbox" aria-checked="${!!node.done}" data-check="${esc(node.id)}" aria-label="${label} – ${esc(node.text)}" title="${label}">${icon('check')}</button>`;
}
function nodeMarkup(node,focusIds=null){
  const filtered=!appState.settings.filters[node.kind], muted=focusIds&&!focusIds.has(node.id);
  const tags=node.tags.slice(0,3).map(tag=>`<span>#${esc(tag)}</span>`).join('');
  const classes=['thought-node',runtime.selectedNode===node.id&&'selected',filtered&&'filtered',
    muted&&'focus-muted',runtime.focusRoot===node.id&&'focus-root',node.done&&'completed',
    runtime.connectFrom===node.id&&'connection-source'].filter(Boolean).join(' ');
  return `<article class="${classes}" data-node-id="${esc(node.id)}" data-energy="${node.energy}"
     style="left:${node.x}px;top:${node.y}px;--node:${ENERGIES[node.energy]}" tabindex="0"
     ${filtered?'inert':''} aria-label="${KINDS[node.kind].label} – ${esc(node.text)}">
     ${coverArt(node.cover)}
     <div class="node-head">
       <span class="kind-badge">${node.kind==='action'?actionCheck(node):icon(node.kind)}${node.done?'Done':KINDS[node.kind].label}</span>
       <button class="node-menu" data-node-edit="${esc(node.id)}" type="button" title="Edit thought" aria-label="Edit thought">${icon('auto')}</button>
     </div>
     <p class="node-text">${esc(node.text)}</p>
     ${node.details?`<p class="node-details">${esc(node.details)}</p>`:''}
     ${tags?`<div class="node-foot"><div class="node-tags">${tags}</div></div>`:''}
     <button class="node-port" type="button" title="Branch from this thought (B)" aria-label="Branch from thought" data-branch="${esc(node.id)}">${icon('plus')}</button>
   </article>`;
}
function applyView(){const view=board().view;$('#world').style.transform=`translate(${view.x}px,${view.y}px) scale(${view.zoom})`;$('#zoomLevel').textContent=`${Math.round(view.zoom*100)}%`;const gridScale=Math.max(.6,view.zoom),size=23*gridScale;$('#mindCanvas').style.setProperty('--grid-scale',gridScale);$('#mindCanvas').style.setProperty('--grid-x',`${((view.x%size)+size)%size}px`);$('#mindCanvas').style.setProperty('--grid-y',`${((view.y%size)+size)%size}px`);updateSelection();renderMinimap()}
function nodeDimensions(id){const el=$(`[data-node-id="${CSS.escape(id)}"]`);return{w:el?.offsetWidth||NODE_W,h:el?.offsetHeight||130}}
// Terminate each curve on a card edge. Parallel branches fan out along that edge.
function routeCurve(a,b) {
  const dx=b.x+b.w/2-a.x-a.w/2,dy=b.y+b.h/2-a.y-a.h/2;
  const horizontal=Math.abs(dx) >= (a.w+b.w)/2+30 || Math.abs(dx)/(a.w+b.w)>Math.abs(dy)/(a.h+b.h);
  const offset=horizontal?clamp(dy*.24,-a.h*.30,a.h*.30):clamp(dx*.25,-a.w*.30,a.w*.30);
  const dir=(horizontal?dx:dy)>=0?1:-1;
  const sx=a.x+a.w/2+(horizontal?dir*a.w/2:offset),sy=a.y+a.h/2+(horizontal?offset:dir*a.h/2);
  const tx=b.x+b.w/2-(horizontal?dir*(b.w/2+4):0),ty=b.y+b.h/2-(horizontal?0:dir*(b.h/2+4));
  const curve=dir*clamp(Math.abs(horizontal?tx-sx:ty-sy)*.53,24,235);
  const x=horizontal?curve:0,y=horizontal?0:curve;
  return {d:`M${sx} ${sy}C${sx+x} ${sy+y},${tx-x} ${ty-y},${tx} ${ty}`,
    sx,sy,tx,ty,mx:(sx+tx)/2,my:(sy+ty)/2,space:horizontal?Math.abs(tx-sx):140};
}

function edgePath(from,to){
  return routeCurve({...from,...nodeDimensions(from.id)},{...to,...nodeDimensions(to.id)});
}

function renderEdges(focusIds=activeFocusIds()){
  const current=board(), boxes=new Map(current.nodes.map(n=>[n.id,{...n,...nodeDimensions(n.id)}]));
  const defs=Object.entries(ENERGIES).map(([name,color])=>`<marker id="arrow-${name}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto"><path d="M1 1 8 5 1 9" stroke="${color}" fill="none" stroke-width="2"/></marker>`).join('');
  $('#edgeLayer').innerHTML='<defs>'+defs+'</defs>'+current.edges.map(edge=>{
    const from=boxes.get(edge.from),to=boxes.get(edge.to);
    if(!from||!to||!appState.settings.filters[from.kind]||!appState.settings.filters[to.kind])return '';
    const p=routeCurve(from,to),label=edge.label||EDGE_TYPES[edge.type];
    const muted=focusIds&&(!focusIds.has(edge.from)||!focusIds.has(edge.to));
    const directed=['leads','supports','answers','part'].includes(edge.type);
    const caption=truncate(label,Math.max(4,Math.min(26,Math.floor((p.space-12)/6))));
    return `<g class="edge-group ${runtime.selectedEdge===edge.id?'selected':''} ${muted?'focus-muted':''}" data-edge-id="${esc(edge.id)}" tabindex="0"
        style="--edge-color:${ENERGIES[to.energy]}" aria-label="${esc(from.text)} ${esc(label)} ${esc(to.text)}">
      <title>${esc(label)}</title>
      <path class="edge-visible" d="${p.d}" ${directed?`marker-end="url(#arrow-${to.energy})"`:''}/>
      <circle class="edge-end" cx="${p.sx}" cy="${p.sy}" r="4"/>
      ${directed?'':`<circle class="edge-end" cx="${p.tx}" cy="${p.ty}" r="4"/>`}
      <path class="edge-hit" d="${p.d}"/>
      ${p.space>52?`<text class="edge-label" x="${p.mx}" y="${p.my+4}" text-anchor="middle">${esc(caption)}</text>`:''}
    </g>`;
  }).join('');
}
function screenToWorld(clientX,clientY){const rect=$('#mindCanvas').getBoundingClientRect(),view=board().view;return{x:(clientX-rect.left-view.x)/view.zoom,y:(clientY-rect.top-view.y)/view.zoom}}
function canvasBox(padding=80){
  const {width,height}=$('#mindCanvas').getBoundingClientRect();
  const phone=width<=760,compact=height<500;
  const left=phone?14:Math.max(90,Math.min(padding,140)),right=width-(phone?14:Math.max(42,left-30));
  const top=compact?30:phone?72:Math.max(70,Math.min(padding,105));
  const bottom=height-(phone&&!compact?160:compact?75:122);
  return {left,right,top,bottom,width:right-left,height:Math.max(90,bottom-top),
    x:(right+left)/2,y:(top+bottom)/2,phone};
}
function canvasCenter(){
  const b=canvasBox(),v=board().view;
  return{x:(b.x-v.x)/v.zoom-NODE_W/2,y:(b.y-v.y)/v.zoom-75};
}
function clearBox(boxes,p,width,height){
  return boxes.every(n=>p.x>=n.x+n.w+32||p.x+width+32<=n.x||p.y>=n.y+n.h+32||p.y+height+32<=n.y);
}
function branchSpot(from,boxes,height,phone){
  const origin=boxes.find(n=>n.id===from.id);
  const y=origin.y+(origin.h-height)/2;
  const horizontal=[{x:origin.x+origin.w+146,y},{x:origin.x-NODE_W-146,y}];
  const vertical=[{x:origin.x,y:origin.y+origin.h+106},{x:origin.x,y:origin.y-height-106}];
  const preferred=phone?[...vertical,...horizontal]:[...horizontal,...vertical];
  return preferred.find(p=>clearBox(boxes,p,NODE_W,height))||freeSpot(boxes,preferred[0],NODE_W,height);
}
function branchPosition(from,height){
  const boxes=board().nodes.map(n=>({...n,...nodeDimensions(n.id)}));
  return branchSpot(from,boxes,height,canvasBox().phone);
}
function freeSpot(occupied,origin,width,height){
  const clear=p=>clearBox(occupied,p,width,height);
  if(clear(origin))return origin;
  const dx=width+95,dy=height+36;
  for(let ring=1;ring<=14;ring++){
    for(let i=0;i<=ring;i++){
      for(const sign of [1,-1]){
        for(const step of [i,-i]){
          const p={x:origin.x+sign*ring*dx,y:origin.y+step*dy};
          if(clear(p))return p;
          const q={x:origin.x+step*dx,y:origin.y+sign*ring*dy};
          if(clear(q))return q;
        }
      }
    }
  }
  return{x:Math.max(...occupied.map(n=>n.x+n.w))+80,y:origin.y};
}
function findOpenPosition(origin=canvasCenter(),height=185,width=NODE_W){
  const occupied=board().nodes.map(n=>({x:n.x,y:n.y,...nodeDimensions(n.id)}));
  return freeSpot(occupied,origin,width,height);
}
function findOpenCluster(columns,rows,origin=canvasCenter()){
  return findOpenPosition(origin,rows*215,columns*340);
}
function setZoom(next,origin){const current=board(),rect=$('#mindCanvas').getBoundingClientRect(),view=current.view,newZoom=clamp(next,.2,2.5),point=origin||{x:rect.left+rect.width/2,y:rect.top+rect.height/2},wx=(point.x-rect.left-view.x)/view.zoom,wy=(point.y-rect.top-view.y)/view.zoom;view.x=point.x-rect.left-wx*newZoom;view.y=point.y-rect.top-wy*newZoom;view.zoom=newZoom;saveState();applyView()}
function fitBounds(bounds,padding=80){
  const b=canvasBox(padding);
  const zoom=clamp(Math.min(b.width/Math.max(bounds.width,1),b.height/Math.max(bounds.height,1)),.2,1.27);
  board().view={zoom,x:b.x-(bounds.minX+bounds.width/2)*zoom,y:b.y-(bounds.minY+bounds.height/2)*zoom};
  saveState();applyView();
}
function fitToView(padding=100){const focusIds=activeFocusIds(),nodes=board().nodes.filter(node=>appState.settings.filters[node.kind]&&(!focusIds||focusIds.has(node.id))),frames=focusIds?[]:board().frames;if(!nodes.length&&!frames.length){board().view={...DEFAULT_VIEW};applyView();return}fitBounds(getVisualBounds(nodes,frames),padding)}
function getBounds(nodes){const boxes=nodes.map(node=>{const size=nodeDimensions(node.id);return{x1:node.x,y1:node.y,x2:node.x+size.w,y2:node.y+size.h}}),minX=Math.min(...boxes.map(b=>b.x1)),minY=Math.min(...boxes.map(b=>b.y1)),maxX=Math.max(...boxes.map(b=>b.x2)),maxY=Math.max(...boxes.map(b=>b.y2));return{minX,minY,maxX,maxY,width:maxX-minX,height:maxY-minY}}
function getVisualBounds(nodes,frames=[]){const boxes=nodes.map(node=>{const size=nodeDimensions(node.id);return{x1:node.x,y1:node.y,x2:node.x+size.w,y2:node.y+size.h}}).concat(frames.map(frame=>({x1:frame.x,y1:frame.y,x2:frame.x+frame.width,y2:frame.y+frame.height}))),minX=Math.min(...boxes.map(box=>box.x1)),minY=Math.min(...boxes.map(box=>box.y1)),maxX=Math.max(...boxes.map(box=>box.x2)),maxY=Math.max(...boxes.map(box=>box.y2));return{minX,minY,maxX,maxY,width:maxX-minX,height:maxY-minY}}
function focusNode(id){
  const node=nodeById(id);
  if(!node)return;
  closeAllDrawers();
  closeSearch();
  if(runtime.view!=='canvas')showView('canvas');
  runtime.selectedNode=id;
  prepareReveal(node);
  renderCanvas();
  renderFilters();
  const b=canvasBox(),size=nodeDimensions(id),v=board().view;
  v.zoom=clamp(Math.min(Math.max(v.zoom,.95),b.width/size.w,(b.height-55)/size.h),.58,1.4);
  v.x=b.x-(node.x+size.w/2)*v.zoom;
  v.y=b.y+10-(node.y+size.h/2)*v.zoom;
  applyView();
  saveState();
}
function updateSelection(){
  $$('.thought-node').forEach(el=>el.classList.toggle('selected',el.dataset.nodeId===runtime.selectedNode));
  $$('.edge-group').forEach(el=>el.classList.toggle('selected',el.dataset.edgeId===runtime.selectedEdge));
  $$('.thought-frame').forEach(el=>el.classList.toggle('selected',el.dataset.frameId===runtime.selectedFrame));
  const toolbar=$('#selectionToolbar'),canvas=$('#mindCanvas').getBoundingClientRect();
  let anchor=null,actions=[];
  if(runtime.selectedNode){
    const el=$(`[data-node-id="${CSS.escape(runtime.selectedNode)}"]`);
    if(el){
      const rect=el.getBoundingClientRect(),inJourney=board().journey.includes(runtime.selectedNode);
      actions=[['branch','Branch','branch',true],['edit','Edit','auto',true],['connect','Connect',''],
        ['focus','Thread Lens','lens'],['journey',inJourney?'In journey':'Add to journey','journey'],['duplicate','Duplicate','copy']];
      anchor={x:rect.left-canvas.left+rect.width/2,y:rect.top-canvas.top,bottom:rect.bottom-canvas.top};
    }
  }else if(runtime.selectedEdge){
    const edge=edgeById(runtime.selectedEdge),from=edge&&nodeById(edge.from),to=edge&&nodeById(edge.to);
    if(from&&to){
      const path=edgePath(from,to),view=board().view;
      actions=[['edit-edge','Edit connection','auto',true]];
      anchor={x:view.x+path.mx*view.zoom,y:view.y+path.my*view.zoom};
    }
  }else if(runtime.selectedFrame){
    const el=$(`[data-frame-id="${CSS.escape(runtime.selectedFrame)}"] .frame-head`);
    if(el){
      const rect=el.getBoundingClientRect();
      actions=[['edit-frame','Edit area','auto',true],['fit-frame','Fit area','jump',true]];
      anchor={x:rect.left-canvas.left+rect.width/2,y:rect.top-canvas.top};
    }
  }
  if(!anchor||runtime.tool!=='select'||runtime.drag?.moved||runtime.frameDrag?.moved||runtime.branchFrom||anchor.x<0||anchor.x>canvas.width||anchor.y>canvas.height||(anchor.bottom??anchor.y)<0){
    toolbar.classList.add('hidden');return;
  }
  actions.push(['delete','Delete','trash']);
  const markup=actions.map(([id,label,symbol,withText])=>`<button data-selection-action="${id}" type="button" title="${label}" aria-label="${label}" class="${id==='delete'?'danger-text':''}">${symbol?icon(symbol):''}${withText||!symbol?`<span>${label}</span>`:''}</button>`).join('');
  if(toolbar.dataset.actions!==markup){toolbar.innerHTML=markup;toolbar.dataset.actions=markup}
  toolbar.classList.remove('hidden');
  const w=toolbar.offsetWidth,h=toolbar.offsetHeight;
  const preferred=anchor.y-h-12-(canvas.width<=760?48:0);
  toolbar.style.left=clamp(anchor.x-w/2,6,canvas.width-w-6)+'px';
  const y=canvas.width<=760?Math.max(57,anchor.y-h-12):preferred<8?(anchor.bottom??anchor.y)+10:preferred;
  toolbar.style.top=clamp(y,8,canvas.height-h-(canvas.width<=760?136:82))+'px';
}
function renderMinimap(){const current=board(),nodes=current.nodes,frames=current.frames;$('#minimap').classList.toggle('hidden',!nodes.length&&!frames.length);if(!nodes.length&&!frames.length){runtime.minimapTransform=null;$('#minimapNodes').innerHTML='';$('#minimapViewport').style.display='none';return}const bounds=getVisualBounds(nodes,frames),pad=170,full={minX:bounds.minX-pad,minY:bounds.minY-pad,width:bounds.width+pad*2,height:bounds.height+pad*2},mw=150,mh=95,scale=Math.min(mw/full.width,mh/full.height),ox=(mw-full.width*scale)/2,oy=(mh-full.height*scale)/2;runtime.minimapTransform={full,scale,ox,oy};$('#minimapNodes').innerHTML=frames.map(frame=>`<b style="left:${ox+(frame.x-full.minX)*scale}px;top:${oy+(frame.y-full.minY)*scale}px;width:${Math.max(3,frame.width*scale)}px;height:${Math.max(3,frame.height*scale)}px;--mini-color:${ENERGIES[frame.color]}"></b>`).join('')+nodes.map(node=>`<i style="width:${Math.max(6,NODE_W*scale)}px;height:${Math.max(4,nodeDimensions(node.id).h*scale)}px;left:${ox+(node.x-full.minX)*scale}px;top:${oy+(node.y-full.minY)*scale}px;--mini-color:${ENERGIES[node.energy]}"></i>`).join('');const rect=$('#mindCanvas').getBoundingClientRect(),view=current.view,vp=$('#minimapViewport'),worldLeft=-view.x/view.zoom,worldTop=-view.y/view.zoom;
  const x=ox+(worldLeft-full.minX)*scale,y=oy+(worldTop-full.minY)*scale;
  vp.style.display='block';
  vp.style.left=clamp(x,1,mw-6)+'px';
  vp.style.top=clamp(y,1,mh-6)+'px';
  vp.style.width=clamp(Math.min(mw-3,x+rect.width/view.zoom*scale)-Math.max(x,1),4,mw-4)+'px';
  vp.style.height=clamp(Math.min(mh-3,y+rect.height/view.zoom*scale)-Math.max(y,1),4,mh-4)+'px';
}
function navigateFromMinimap(event){const map=runtime.minimapTransform;if(!map)return;const mini=$('#minimap').getBoundingClientRect(),canvas=$('#mindCanvas').getBoundingClientRect(),worldX=(event.clientX-mini.left-map.ox)/map.scale+map.full.minX,worldY=(event.clientY-mini.top-map.oy)/map.scale+map.full.minY,view=board().view;view.x=canvas.width/2-worldX*view.zoom;view.y=canvas.height/2-worldY*view.zoom;saveState();applyView()}

function openThought(id=null,position=null){runtime.newPosition=position;const node=id?nodeById(id):null;chooseCover(node?.cover||'');$('#thoughtId').value=node?.id||'';$('#thoughtText').value=node?.text||'';$('#thoughtDetails').value=node?.details||'';$('#thoughtKind').value=node?.kind||'idea';$('#thoughtEnergy').value=node?.energy||'violet';$('#thoughtTags').value=node?.tags.join(', ')||'';$('#thoughtDialogEyebrow').textContent=board().title;$('#thoughtDialogTitle').textContent=node?'Edit thought':'Add a thought';$('#saveThoughtBtn').textContent=node?'Save changes':'Add to space';updateThoughtCount();$('#thoughtDialog').showModal();setTimeout(()=>$('#thoughtText').focus(),50)}
function saveThoughtForm(){const text=cleanText($('#thoughtText').value,2000);if(!text){toast('Give the thought a few words first.','error');return false}const id=$('#thoughtId').value,existing=id?nodeById(id):null,tags=[...new Set($('#thoughtTags').value.split(',').map(value=>cleanText(value,32).toLowerCase()).filter(Boolean))].slice(0,12),wasExisting=Boolean(existing);mutate(()=>{if(existing){existing.cover=runtime.cover;existing.text=text;existing.details=cleanText($('#thoughtDetails').value,4000);existing.kind=$('#thoughtKind').value;if(existing.kind!=='action')existing.done=false;existing.energy=$('#thoughtEnergy').value;existing.tags=tags;existing.updatedAt=now();runtime.selectedNode=existing.id}else{const position=runtime.newPosition||findOpenPosition(canvasCenter(),runtime.cover?340:230),node={id:uid('thought'),text,cover:runtime.cover,details:cleanText($('#thoughtDetails').value,4000),kind:$('#thoughtKind').value,energy:$('#thoughtEnergy').value,tags,x:position.x,y:position.y,createdAt:now(),updatedAt:now()};board().nodes.push(node);runtime.selectedNode=node.id}prepareReveal(nodeById(runtime.selectedNode))},{activity:()=>({type:wasExisting?'edit':'thought',label:`${wasExisting?'Refined':'Added'} “${truncate(text,70)}”`,refId:runtime.selectedNode})});if(!existing)revealAdded();return true}
function openFrame(id=null){const frame=id?frameById(id):null,center=canvasCenter();runtime.newFramePosition=frame?null:{x:center.x-200,y:center.y-130};$('#frameId').value=frame?.id||'';$('#frameName').value=frame?.title||'';$('#frameColor').value=frame?.color||'violet';$('#frameEyebrow').textContent=frame?'Edit area':'New area';$('#frameTitle').textContent=frame?'Refine this neighbourhood':'Gather a cluster';$('#saveFrameBtn').textContent=frame?'Save area':'Create area';$('#frameDialog').showModal();setTimeout(()=>$('#frameName').focus(),40)}
function saveFrameForm(){const title=cleanText($('#frameName').value,80);if(!title){toast('Give the area a name.','error');return false}const id=$('#frameId').value,existing=id?frameById(id):null,wasExisting=Boolean(existing);mutate(()=>{if(existing){existing.title=title;existing.color=$('#frameColor').value;existing.updatedAt=now();runtime.selectedFrame=existing.id}else{const position=runtime.newFramePosition||canvasCenter(),frame={id:uid('area'),title,color:$('#frameColor').value,x:position.x,y:position.y,width:660,height:390,createdAt:now(),updatedAt:now()};board().frames.push(frame);runtime.selectedFrame=frame.id}runtime.selectedNode=null;runtime.selectedEdge=null},{activity:()=>({type:'area',label:`${wasExisting?'Refined':'Created'} the area “${title}”`,refId:runtime.selectedFrame})});return true}
function fitFrame(id){const frame=frameById(id);if(!frame)return;fitBounds({minX:frame.x,minY:frame.y,maxX:frame.x+frame.width,maxY:frame.y+frame.height,width:frame.width,height:frame.height},80)}
function focusThread(id,depth=1){if(!nodeById(id))return;runtime.focusRoot=id;runtime.focusDepth=clamp(depth,1,3);runtime.selectedNode=id;runtime.selectedEdge=null;runtime.selectedFrame=null;renderCanvas();requestAnimationFrame(()=>fitToView(115));toast('Thread Lens is showing this thought’s connected neighbourhood.')}
function exitFocus(){if(!runtime.focusRoot)return;runtime.focusRoot=null;runtime.focusDepth=1;renderCanvas();toast('Full canvas restored.')}
function adjustFocus(){if(!runtime.focusRoot)return;runtime.focusDepth=runtime.focusDepth<3?runtime.focusDepth+1:1;renderCanvas();requestAnimationFrame(()=>fitToView(115))}
function journeyNodes(current=board()){const ids=new Set(current.nodes.map(node=>node.id));current.journey=current.journey.filter(id=>ids.has(id));return current.journey.map(id=>current.nodes.find(node=>node.id===id)).filter(Boolean)}
function openJourneyEditor(){closePopover();renderJourneyEditor();$('#journeyEditorDialog').showModal()}
function renderJourneyEditor(){const current=board(),path=journeyNodes(current),chosen=new Set(path.map(node=>node.id)),query=$('#journeySearch')?.value.trim().toLowerCase()||'',available=current.nodes.filter(node=>!chosen.has(node.id)&&(!query||`${node.text} ${node.details} ${node.tags.join(' ')}`.toLowerCase().includes(query)));$('#journeySequence').innerHTML=path.length?path.map((node,index)=>`<article class="journey-item" data-journey-id="${esc(node.id)}"><span class="journey-step">${index+1}</span><span class="journey-item-text"><strong>${esc(node.text)}</strong><small>${KINDS[node.kind].label}${node.tags.length?' · #'+esc(node.tags.slice(0,2).join(' #')):''}</small></span><span class="journey-item-actions"><button data-journey-move="up" type="button" aria-label="Move earlier" ${index===0?'disabled':''}>↑</button><button data-journey-move="down" type="button" aria-label="Move later" ${index===path.length-1?'disabled':''}>↓</button><button data-journey-remove type="button" aria-label="Remove from journey">×</button></span></article>`).join(''):'<div class="journey-empty">Choose thoughts from the right to create a path through this space.</div>';$('#journeyCandidates').innerHTML=available.length?available.map(node=>`<article class="journey-item"><i class="frame-dot" style="--frame-color:${ENERGIES[node.energy]}"></i><span class="journey-item-text"><strong>${esc(node.text)}</strong><small>${KINDS[node.kind].label}</small></span><button class="journey-add" data-journey-add="${esc(node.id)}" type="button">Add</button></article>`).join(''):`<div class="journey-empty">${current.nodes.length?'Every matching thought is already in the path.':'Add thoughts to the canvas first.'}</div>`;$('#journeyCount').textContent=`${path.length} step${path.length===1?'':'s'}`;$('#startJourneyBtn').disabled=path.length===0;$('#clearJourneyBtn').disabled=path.length===0}
function addJourneyNode(id){const node=nodeById(id);if(!node||board().journey.includes(id))return;mutate(()=>board().journey.push(id),{activity:{type:'journey',label:`Added “${truncate(node.text,70)}” to the journey`,refId:id}});renderJourneyEditor();toast('Added to the journey path.')}
function removeJourneyNode(id){const node=nodeById(id);mutate(()=>board().journey=board().journey.filter(item=>item!==id),{activity:node?{type:'journey',label:`Removed “${truncate(node.text,70)}” from the journey`,refId:id}:null});renderJourneyEditor()}
function moveJourneyNode(id,direction){const list=board().journey,index=list.indexOf(id),target=index+(direction==='up'?-1:1);if(index<0||target<0||target>=list.length)return;mutate(()=>[list[index],list[target]]=[list[target],list[index]],{activity:{type:'journey',label:'Reordered the journey path'}});renderJourneyEditor()}
function clearJourney(){if(!board().journey.length||!confirm('Clear this journey path? Your thoughts will remain on the canvas.'))return;mutate(()=>board().journey=[],{activity:{type:'journey',label:'Cleared the journey path'}});renderJourneyEditor()}
function startJourney(index=0){const path=journeyNodes();if(!path.length){toast('Add at least one thought to the journey first.');return}runtime.journeyIndex=clamp(index,0,path.length-1);closeDialog('journeyEditorDialog');renderJourneyStep();$('#journeyDialog').showModal()}
function journeyRelation(from,to){if(!from||!to)return'';const edge=board().edges.find(item=>(item.from===from.id&&item.to===to.id)||(item.from===to.id&&item.to===from.id));return edge?(edge.label||EDGE_TYPES[edge.type]):''}
function renderJourneyStep(){const path=journeyNodes(),index=clamp(runtime.journeyIndex,0,Math.max(0,path.length-1)),node=path[index];if(!node){closeDialog('journeyDialog');return}runtime.journeyIndex=index;const previous=path[index-1],next=path[index+1],previousRelation=journeyRelation(previous,node),nextRelation=journeyRelation(node,next);$('#journeySpaceTitle').textContent=board().title;$('#journeyStage').innerHTML=`<article class="journey-card" style="--journey-color:${ENERGIES[node.energy]}">${coverArt(node.cover)}<span class="kind-badge">${node.done?'✓ Done':KINDS[node.kind].label}</span><h1>${esc(node.text)}</h1>${node.details?`<p class="journey-details">${esc(node.details)}</p>`:''}${node.tags.length?`<div class="node-tags">${node.tags.map(tag=>`<span>#${esc(tag)}</span>`).join('')}</div>`:''}${previous||next?`<div class="journey-context">${previous?`<div><small>Previous${previousRelation?' · '+esc(previousRelation):''}</small><strong>${esc(truncate(previous.text,80))}</strong></div>`:'<div><small>The beginning</small><strong>This is where the path starts.</strong></div>'}${next?`<div><small>Next${nextRelation?' · '+esc(nextRelation):''}</small><strong>${esc(truncate(next.text,80))}</strong></div>`:'<div><small>The destination</small><strong>This is where the path arrives.</strong></div>'}</div>`:''}</article>`;$('#journeyProgress').innerHTML=path.map((_,step)=>`<i class="${step<=index?'done':''}"></i>`).join('');$('#journeyPosition').textContent=`${index+1} of ${path.length}`;$('#journeyPrevBtn').disabled=index===0;$('#journeyNextBtn').textContent=index===path.length-1?'Finish':'Next →';$('#journeyNextBtn').disabled=false}
function navigateJourney(delta){const path=journeyNodes();if(delta>0&&runtime.journeyIndex>=path.length-1){closeDialog('journeyDialog');return}runtime.journeyIndex=clamp(runtime.journeyIndex+delta,0,path.length-1);renderJourneyStep()}
function derivedEvolutionEvents(current=board()){const events=[{id:'space-start',at:current.createdAt,type:'space',label:'This space began',refId:''}];current.nodes.forEach(node=>events.push({id:`node-${node.id}`,at:node.createdAt,type:'thought',label:`Added “${truncate(node.text,70)}”`,refId:node.id}));current.edges.forEach(edge=>{const from=current.nodes.find(node=>node.id===edge.from),to=current.nodes.find(node=>node.id===edge.to);if(from&&to)events.push({id:`edge-${edge.id}`,at:edge.createdAt,type:'connection',label:`Connected “${truncate(from.text,34)}” and “${truncate(to.text,34)}”`,refId:edge.id})});current.frames.forEach(frame=>events.push({id:`frame-${frame.id}`,at:frame.createdAt,type:'area',label:`Created the area “${frame.title}”`,refId:frame.id}));return events.concat(current.activity).filter(event=>Number.isFinite(event.at)).sort((a,b)=>a.at-b.at)}
function evolutionMoments(current=board()){const events=derivedEvolutionEvents(current),moments=[];events.forEach(event=>{const last=moments.at(-1);if(last&&Math.abs(last.events[0].at-event.at)<1500){last.events.push(event);last.at=event.at}else moments.push({at:event.at,events:[event]})});if(!moments.length)moments.push({at:current.createdAt,events:[]});if(current.updatedAt>moments.at(-1).at+1500)moments.push({at:current.updatedAt,events:[{id:'current',at:current.updatedAt,type:'current',label:'Current version'}]});return moments}
function evolutionStateAt(current,at){const nodes=current.nodes.filter(node=>node.createdAt<=at),ids=new Set(nodes.map(node=>node.id)),edges=current.edges.filter(edge=>edge.createdAt<=at&&ids.has(edge.from)&&ids.has(edge.to)),frames=current.frames.filter(frame=>frame.createdAt<=at);return{...current,nodes,edges,frames}}
function openEvolution(){closePopover();stopEvolutionPlay();runtime.evolutionMoments=evolutionMoments();runtime.evolutionIndex=Math.max(0,runtime.evolutionMoments.length-1);const range=$('#evolutionRange');range.max=String(Math.max(0,runtime.evolutionMoments.length-1));range.value=String(runtime.evolutionIndex);renderEvolution();$('#evolutionDialog').showModal()}
function renderEvolution(){const moments=runtime.evolutionMoments;if(!moments.length)return;runtime.evolutionIndex=clamp(runtime.evolutionIndex,0,moments.length-1);const moment=moments[runtime.evolutionIndex],state=evolutionStateAt(board(),moment.at),allEvents=derivedEvolutionEvents();$('#evolutionRange').value=String(runtime.evolutionIndex);$('#evolutionTime').textContent=new Date(moment.at).toLocaleString();$('#evolutionSummary').textContent=`${state.nodes.length} thought${state.nodes.length===1?'':'s'}, ${state.edges.length} connection${state.edges.length===1?'':'s'}, and ${state.frames.length} named area${state.frames.length===1?'':'s'} by this moment.`;$('#evolutionCanvas').innerHTML=state.nodes.length||state.frames.length?boardSvg(state):'<div class="evolution-empty"><strong>A quiet beginning</strong><span>The first thought has not arrived yet.</span></div>';$('#evolutionEvents').innerHTML=allEvents.slice(-80).reverse().map(event=>`<article class="evolution-event ${event.at>moment.at?'future':''}"><strong>${esc(event.label)}</strong><time>${new Date(event.at).toLocaleString()}</time></article>`).join('');$('#evolutionPrevBtn').disabled=runtime.evolutionIndex===0;$('#evolutionNextBtn').disabled=runtime.evolutionIndex===moments.length-1}
function stepEvolution(delta){stopEvolutionPlay();runtime.evolutionIndex=clamp(runtime.evolutionIndex+delta,0,runtime.evolutionMoments.length-1);renderEvolution()}
function toggleEvolutionPlay(){if(runtime.evolutionTimer){stopEvolutionPlay();return}if(runtime.evolutionIndex>=runtime.evolutionMoments.length-1)runtime.evolutionIndex=0;$('#evolutionPlayBtn').textContent='Pause';renderEvolution();runtime.evolutionTimer=setInterval(()=>{if(runtime.evolutionIndex>=runtime.evolutionMoments.length-1){stopEvolutionPlay();return}runtime.evolutionIndex++;renderEvolution()},1300)}
function stopEvolutionPlay(){if(runtime.evolutionTimer){clearInterval(runtime.evolutionTimer);runtime.evolutionTimer=null}const button=$('#evolutionPlayBtn');if(button)button.textContent='Play'}
function chooseCover(key){
  runtime.cover=key;
  $('#coverChoices').innerHTML=Object.entries({'':'None',...COVERS}).map(([value,name])=>
    `<button type="button" data-cover="${value}" title="${name}" aria-label="${name}" aria-pressed="${value===key}">${coverArt(value)||name}</button>`).join('');
}
function showView(view){
  runtime.view=view;
  const list=view==='outline';
  $('#app').classList.toggle('listing',list);
  $('#canvasView').setAttribute('aria-pressed',String(!list));
  $('#outlineView').setAttribute('aria-pressed',String(list));
  $('#outline').classList.toggle('hidden',!list);
  $('#world').inert=list;
  closeSearch();
  cancelBranch();
  cancelConnection();
  clearSelection();
  if(list)renderOutline();
  else {renderEdges();if(runtime.fitOnCanvas){fitToView();runtime.fitOnCanvas=false}else applyView()}
}
function renderOutline(){
  const current=board(),nodes=current.nodes;
  const actions=nodes.filter(n=>n.kind==='action'),done=actions.filter(n=>n.done);
  $('#outlineTitle').textContent=current.title;
  $('#outlineStats').textContent=`${nodes.length} thought${nodes.length===1?'':'s'} · ${current.edges.length} link${current.edges.length===1?'':'s'}`+
    (actions.length?` · ${done.length} of ${actions.length} actions done`:'');
  const filters={all:'All',action:'Actions',idea:'Ideas',question:'Questions',note:'Notes'};
  $('#outlineFilters').innerHTML=Object.entries(filters).map(([key,label])=>
    `<button type="button" aria-pressed="${runtime.outlineFilter===key}" data-outline-kind="${key}">${label}</button>`).join('');
  const links=new Map(nodes.map(n=>[n.id,[]]));
  current.edges.forEach(e=>{
    links.get(e.from)?.push(e.to);
    links.get(e.to)?.push(e.from);
  });
  const items=nodes.filter(n=>runtime.outlineFilter==='all'||runtime.outlineFilter===n.kind);
  $('#outlineList').innerHTML=items.length?items.map(n=>{
    const name=KINDS[n.kind].label;
    const related=links.get(n.id);
    return `<article class="outline-row ${n.done?'completed':''}" style="--node:${ENERGIES[n.energy]}">
      ${actionCheck(n)||`<span class="row-icon">${icon(n.kind)}</span>`}
      <div>
        <button type="button" class="row-copy" data-edit="${esc(n.id)}" aria-label="Edit ${esc(n.text)}">
          ${coverArt(n.cover)}
          <span class="row-kind">${n.done?'Done':name}</span>
          <strong>${esc(n.text)}</strong>
          ${n.details?`<span class="row-details">${esc(n.details)}</span>`:''}
        </button>
        ${related.length?`<div class="related">${related.map(id=>`<button type="button" data-jump="${esc(id)}" title="Show linked thought on canvas">↗ ${esc(truncate(nodeById(id).text,28))}</button>`).join('')}</div>`:''}
      </div>
      <button class="icon-button" data-jump="${esc(n.id)}" type="button" title="Show on canvas" aria-label="Show on canvas">${icon('jump')}</button>
    </article>`;
  }).join(''):'<p class="outline-empty">No matching thoughts. Add a thought or choose another filter.</p>';
}
function clearSelection(){
  runtime.selectedNode=null;
  runtime.selectedEdge=null;
  runtime.selectedFrame=null;
  updateSelection();
}

function toggleAction(id){
  const n=nodeById(id);
  if(!n||n.kind!=='action')return;
  const keyboard=document.activeElement?.dataset.check===id;
  mutate(()=>{n.done=!n.done;n.updatedAt=now()},{
    activity:()=>({type:'action',label:`${n.done?'Completed':'Reopened'} “${truncate(n.text,70)}”`,refId:id})
  });
  if(keyboard)$(`${runtime.view==='canvas'?'#nodeLayer':'#outlineList'} [data-check="${CSS.escape(id)}"]`)?.focus({preventScroll:true});
}

function setCaptureKind(kind){
  runtime.captureKind=kind;
  const labels={auto:'Auto',idea:'Idea',question:'Question',action:'Action',note:'Note'};
  $('#captureKind').innerHTML=icon(kind)+icon('down');
  $('#captureKind').title='Quick capture · '+labels[kind];
  $('#kindChoices').innerHTML=Object.entries(labels).map(([key,label])=>
    `<button type="button" data-capture-kind="${key}" aria-pressed="${key===kind}">${icon(key)}${label}</button>`).join('');
  toggleKinds(false);
}
function toggleKinds(show){
  $('#kindChoices').classList.toggle('hidden',!show);
  $('#captureKind').setAttribute('aria-expanded',String(show));
}
function branchFrom(id){
  const n=nodeById(id);
  if(!n)return;
  if(runtime.view!=='canvas')showView('canvas');
  cancelConnection();
  runtime.branchFrom=n.id;
  runtime.selectedNode=n.id;
  runtime.selectedEdge=null;
  runtime.selectedFrame=null;
  $('#branchInfo span').textContent='From “'+truncate(n.text,45)+'”';
  $('#branchInfo').classList.remove('hidden');
  $('#quickCaptureInput').placeholder='Add a connected thought…';
  $('#quickCaptureInput').focus();
  updateSelection();
}
function cancelBranch(){
  runtime.branchFrom=null;
  $('#branchInfo').classList.add('hidden');
  $('#quickCaptureInput').placeholder='Catch a thought…';
}
function prepareReveal(node){
  appState.settings.filters[node.kind]=true;
  runtime.selectedEdge=null;
  runtime.selectedFrame=null;
  if(runtime.focusRoot&&!activeFocusIds()?.has(node.id))runtime.focusRoot=null;
  if(runtime.view==='outline'&&runtime.outlineFilter!==node.kind)runtime.outlineFilter='all';
}
function revealAdded(){
  const n=nodeById(runtime.selectedNode);
  if(!n)return;
  if(runtime.view==='outline'){
    $('#outlineList article:last-child')?.scrollIntoView({block:'nearest'});
    return;
  }
  const el=$(`[data-node-id="${CSS.escape(n.id)}"]`),r=el.getBoundingClientRect(),b=canvasBox();
  if(r.left<b.left||r.top<b.top+$('#mindCanvas').getBoundingClientRect().top||
    r.right>b.right||r.bottom>b.bottom+$('#mindCanvas').getBoundingClientRect().top)focusNode(n.id);
}
function quickCapture(text,kind='auto',fromId=null){
  const cleaned=cleanText(text,240);
  if(!cleaned)return false;
  const from=nodeById(fromId);
  if(fromId&&!from){cancelBranch();return false}
  const type=kind==='auto'?guessKind(cleaned):kind;
  const pos=from?branchPosition(from,150):findOpenPosition();
  const node=normalizeNode({text:cleaned,kind:type,energy:KIND_COLORS[type],...pos});
  mutate(()=>{
    board().nodes.push(node);
    if(from)board().edges.push({id:uid('link'),from:from.id,to:node.id,type:'leads',label:'',createdAt:now()});
    runtime.selectedNode=node.id;
    prepareReveal(node);
  },{activity:{type:'thought',label:`${from?'Branched to':'Caught'} “${truncate(cleaned,70)}”`,refId:node.id}});
  cancelBranch();
  if(from){
    const bounds=getBounds([from,node]),b=canvasBox();
    if(b.width/bounds.width>=.62&&b.height/bounds.height>=.62){
      const v=board().view;
      v.zoom=Math.min(Math.max(.9,v.zoom),b.width/bounds.width,b.height/bounds.height);
      v.x=clamp(v.x,b.left-bounds.minX*v.zoom,b.right-bounds.maxX*v.zoom);
      v.y=clamp(v.y,b.top+20-bounds.minY*v.zoom,b.bottom-bounds.maxY*v.zoom);
      applyView();saveState();
    }else focusNode(node.id);
  }else revealAdded();
  return true;
}
function guessKind(text){if(/[?？]$/.test(text))return'question';if(/^(do|call|email|send|write|make|build|review|finish|ask|schedule|book|buy|plan|check|research|visit|decide)\b/i.test(text))return'action';return'idea'}
function duplicateNode(id){const source=nodeById(id);if(!source)return;mutate(()=>{const copy={...source,id:uid('thought'),text:`${source.text}`,...findOpenPosition({x:source.x+350,y:source.y},nodeDimensions(id).h),createdAt:now(),updatedAt:now()};board().nodes.push(copy);runtime.selectedNode=copy.id;prepareReveal(copy)},{activity:()=>({type:'thought',label:`Duplicated “${truncate(source.text,70)}”`,refId:runtime.selectedNode})});revealAdded()}
function deleteSelection(){if(runtime.selectedNode){const node=nodeById(runtime.selectedNode);if(!node)return;if(!confirm(`Delete “${node.text.slice(0,80)}${node.text.length>80?'…':''}”?`))return;mutate(()=>{board().nodes=board().nodes.filter(item=>item.id!==node.id);board().edges=board().edges.filter(edge=>edge.from!==node.id&&edge.to!==node.id);board().journey=board().journey.filter(id=>id!==node.id);if(runtime.focusRoot===node.id)runtime.focusRoot=null;runtime.selectedNode=null},{activity:{type:'delete',label:`Removed “${truncate(node.text,70)}”`}});toast('Thought deleted.')}else if(runtime.selectedEdge){const edge=edgeById(runtime.selectedEdge);if(!edge)return;mutate(()=>{board().edges=board().edges.filter(item=>item.id!==edge.id);runtime.selectedEdge=null},{activity:{type:'delete',label:'Removed a connection'}});toast('Connection deleted.')}else if(runtime.selectedFrame){const frame=frameById(runtime.selectedFrame);if(!frame)return;if(!confirm(`Delete the area “${frame.title}”? Thoughts inside it will stay on the canvas.`))return;mutate(()=>{board().frames=board().frames.filter(item=>item.id!==frame.id);runtime.selectedFrame=null},{activity:{type:'delete',label:`Removed the area “${frame.title}”`}});toast('Area removed. Its thoughts were kept.')}}
function startConnection(id){if(!nodeById(id))return;cancelBranch();runtime.tool='connect';runtime.connectFrom=id;setTool('connect');$('.thought-node[data-node-id="'+CSS.escape(id)+'"]')?.classList.add('connection-source');$('#connectionHint').classList.remove('hidden')}
function populateConnectionDialog(from,to,edge=null){$('#edgeId').value=edge?.id||'';$('#edgeFrom').value=from.id;$('#edgeTo').value=to.id;$('#edgeFromPreview').textContent=from.text;$('#edgeToPreview').textContent=to.text;$('#edgeType').value=edge?.type||'relates';$('#edgeLabel').value=edge?.label||'';$('#connectionEyebrow').textContent=edge?'Edit connection':'Connect thoughts';$('#connectionTitle').textContent=edge?'Refine the relationship':'What is the relationship?';$('#saveConnectionBtn').textContent=edge?'Save connection':'Create connection';$('#connectionDialog').showModal()}
function chooseConnectionTarget(id){if(!runtime.connectFrom){startConnection(id);return}if(id===runtime.connectFrom){cancelConnection();return}const exists=board().edges.some(edge=>(edge.from===runtime.connectFrom&&edge.to===id)||(edge.from===id&&edge.to===runtime.connectFrom));if(exists){toast('Those thoughts are already connected.');cancelConnection();return}populateConnectionDialog(nodeById(runtime.connectFrom),nodeById(id))}
function editConnection(id){const edge=edgeById(id);if(!edge)return;const from=nodeById(edge.from),to=nodeById(edge.to);if(from&&to)populateConnectionDialog(from,to,edge)}
function saveConnection(){const id=$('#edgeId').value,from=$('#edgeFrom').value,to=$('#edgeTo').value,wasExisting=Boolean(id),fromNode=nodeById(from),toNode=nodeById(to);if(!fromNode||!toNode)return false;mutate(()=>{const existing=id?edgeById(id):null;if(existing){existing.type=$('#edgeType').value;existing.label=cleanText($('#edgeLabel').value,80);runtime.selectedEdge=existing.id}else{board().edges.push({id:uid('link'),from,to,type:$('#edgeType').value,label:cleanText($('#edgeLabel').value,80),createdAt:now()});runtime.selectedEdge=board().edges.at(-1).id}runtime.selectedNode=null},{activity:()=>({type:'connection',label:`${wasExisting?'Refined the link between':'Connected'} “${truncate(fromNode.text,32)}” ${wasExisting?'and':'to'} “${truncate(toNode.text,32)}”`,refId:runtime.selectedEdge})});cancelConnection();return true}
function cancelConnection(){runtime.connectFrom=null;$('#connectionHint').classList.add('hidden');$$('.connection-source,.connection-target').forEach(el=>el.classList.remove('connection-source','connection-target'));setTool('select')}
function setTool(tool){if(tool!=='select')cancelBranch();runtime.tool=tool;$('#mindCanvas').classList.toggle('pan-mode',tool==='pan');$('#mindCanvas').classList.toggle('connect-mode',tool==='connect');[['selectTool','select'],['panTool','pan'],['connectTool','connect']].forEach(([id,name])=>{const active=tool===name;$('#'+id).classList.toggle('active',active);$('#'+id).setAttribute('aria-pressed',String(active))});if(tool==='connect')$('#connectionHint').innerHTML=(runtime.connectFrom?'Choose a second thought':'Choose the first thought')+' <button type="button" id="exitConnect">Cancel</button>';updateSelection()}

function trackPointerDown(event){if(runtime.view==='outline'||event.pointerType!=='touch')return;runtime.pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});if(runtime.pointers.size===2){const points=[...runtime.pointers.values()],center={x:(points[0].x+points[1].x)/2,y:(points[0].y+points[1].y)/2},rect=$('#mindCanvas').getBoundingClientRect(),view=board().view;runtime.drag=null;runtime.frameDrag=null;runtime.pan=null;$$('.thought-node.dragging').forEach(el=>el.classList.remove('dragging'));runtime.gesture={distance:Math.hypot(points[1].x-points[0].x,points[1].y-points[0].y),origin:{...view},anchor:{x:(center.x-rect.left-view.x)/view.zoom,y:(center.y-rect.top-view.y)/view.zoom}};runtime.gestureLocked=true;$('#mindCanvas').classList.add('panning');event.preventDefault()}}
function calculateGestureView(origin,anchor,center,distanceRatio,rect){const zoom=clamp(origin.zoom*distanceRatio,.2,2.5);return{zoom,x:center.x-rect.left-anchor.x*zoom,y:center.y-rect.top-anchor.y*zoom}}
function beginNodePointer(event,node){if(runtime.gestureLocked||runtime.tool==='pan')return;if(event.button!==0&&event.pointerType==='mouse')return;if(event.target.closest('button'))return;if(runtime.tool==='connect'){event.preventDefault();chooseConnectionTarget(node.id);return}$('#mindCanvas').focus({preventScroll:true});if(runtime.branchFrom!==node.id)cancelBranch();runtime.selectedNode=node.id;runtime.selectedEdge=null;runtime.selectedFrame=null;updateSelection();const start={x:event.clientX,y:event.clientY};runtime.drag={id:node.id,start,origin:{x:node.x,y:node.y},moved:false,historyPushed:false};event.preventDefault()}
function beginFramePointer(event,frame){if(runtime.tool==='pan'||runtime.gestureLocked||!frame||event.target.closest('button'))return;if(event.button!==0&&event.pointerType==='mouse')return;const mode=event.target.closest('.frame-resize')?'resize':'move';if(mode==='move'&&!event.target.closest('.frame-head'))return;$('#mindCanvas').focus({preventScroll:true});cancelBranch();runtime.selectedFrame=frame.id;runtime.selectedNode=null;runtime.selectedEdge=null;updateSelection();runtime.frameDrag={id:frame.id,mode,start:{x:event.clientX,y:event.clientY},origin:{x:frame.x,y:frame.y,width:frame.width,height:frame.height},nodes:mode==='move'?nodesInsideFrame(frame).map(node=>({id:node.id,x:node.x,y:node.y})):[],moved:false,historyPushed:false};event.preventDefault();event.stopPropagation()}
function beginCanvasPointer(event){if(runtime.gestureLocked)return;if(event.target.closest('button,input,.space-actions,.zoom-controls,.outline,.empty-state'))return;if(runtime.tool!=='pan'&&event.target.closest('.thought-node,.thought-frame,.edge-group,.canvas-bottom,.tool-rail,.search-panel,.selection-toolbar,.filter-status,.focus-status,.minimap'))return;$('#mindCanvas').focus({preventScroll:true});cancelBranch();runtime.selectedNode=null;runtime.selectedEdge=null;runtime.selectedFrame=null;updateSelection();if(runtime.tool==='connect'&&runtime.connectFrom){cancelConnection();return}runtime.pan={start:{x:event.clientX,y:event.clientY},origin:{x:board().view.x,y:board().view.y}};$('#mindCanvas').classList.add('panning');event.preventDefault()}
function pointerMove(event){if(event.pointerType==='touch'&&runtime.pointers.has(event.pointerId))runtime.pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});if(runtime.gesture&&runtime.pointers.size>=2){const points=[...runtime.pointers.values()].slice(0,2),center={x:(points[0].x+points[1].x)/2,y:(points[0].y+points[1].y)/2},distance=Math.max(1,Math.hypot(points[1].x-points[0].x,points[1].y-points[0].y)),rect=$('#mindCanvas').getBoundingClientRect(),next=calculateGestureView(runtime.gesture.origin,runtime.gesture.anchor,center,distance/runtime.gesture.distance,rect),view=board().view;view.zoom=next.zoom;view.x=next.x;view.y=next.y;applyView();event.preventDefault();return}if(runtime.frameDrag){const dx=(event.clientX-runtime.frameDrag.start.x)/board().view.zoom,dy=(event.clientY-runtime.frameDrag.start.y)/board().view.zoom;if(Math.hypot(dx,dy)>3){if(!runtime.frameDrag.historyPushed){pushHistory();runtime.frameDrag.historyPushed=true}runtime.frameDrag.moved=true;const frame=frameById(runtime.frameDrag.id);if(!frame)return;if(runtime.frameDrag.mode==='resize'){frame.width=clamp(runtime.frameDrag.origin.width+dx,320,3000);frame.height=clamp(runtime.frameDrag.origin.height+dy,220,3000)}else{frame.x=runtime.frameDrag.origin.x+dx;frame.y=runtime.frameDrag.origin.y+dy;runtime.frameDrag.nodes.forEach(item=>{const node=nodeById(item.id);if(node){node.x=item.x+dx;node.y=item.y+dy;node.updatedAt=now()}})}frame.updatedAt=now();const el=$(`[data-frame-id="${CSS.escape(frame.id)}"]`);if(el){el.style.left=`${frame.x}px`;el.style.top=`${frame.y}px`;el.style.width=`${frame.width}px`;el.style.height=`${frame.height}px`}runtime.frameDrag.nodes.forEach(item=>{const node=nodeById(item.id),nodeEl=node&&$(`[data-node-id="${CSS.escape(node.id)}"]`);if(nodeEl){nodeEl.style.left=`${node.x}px`;nodeEl.style.top=`${node.y}px`}});renderEdges();updateSelection();renderMinimap()}event.preventDefault()}else if(runtime.drag){const dx=(event.clientX-runtime.drag.start.x)/board().view.zoom,dy=(event.clientY-runtime.drag.start.y)/board().view.zoom;if(Math.hypot(dx,dy)>3){if(!runtime.drag.historyPushed){pushHistory();runtime.drag.historyPushed=true}runtime.drag.moved=true;const node=nodeById(runtime.drag.id);node.x=runtime.drag.origin.x+dx;node.y=runtime.drag.origin.y+dy;node.updatedAt=now();const el=$(`[data-node-id="${CSS.escape(node.id)}"]`);if(el){el.style.left=`${node.x}px`;el.style.top=`${node.y}px`;el.classList.add('dragging')}renderEdges();updateSelection();renderMinimap()}}else if(runtime.pan){board().view.x=runtime.pan.origin.x+event.clientX-runtime.pan.start.x;board().view.y=runtime.pan.origin.y+event.clientY-runtime.pan.start.y;applyView()}}
function pointerUp(event){
  if(event?.pointerType==='touch')runtime.pointers.delete(event.pointerId);
  if(runtime.gesture&&runtime.pointers.size<2){runtime.gesture=null;saveState()}
  const drag=runtime.drag,frameDrag=runtime.frameDrag;
  runtime.drag=null;runtime.frameDrag=null;
  if(drag)$('[data-node-id="'+CSS.escape(drag.id)+'"]')?.classList.remove('dragging');
  if(drag?.moved||frameDrag?.moved){board().updatedAt=now();saveState();renderCanvas()}
  else if(drag&&event?.pointerType==='touch'&&event.type==='pointerup'&&board().view.zoom<.75)focusNode(drag.id);
  if(runtime.pan){runtime.pan=null;saveState()}
  if(!runtime.pointers.size){runtime.gestureLocked=false;$('#mindCanvas').classList.remove('panning')}
}

function resetSpaceUI(){
  runtime.focusRoot=null;
  runtime.outlineFilter='all';
  $('#outline').scrollTop=0;
  $('#aiResult').replaceChildren();
  $('#aiResult').classList.add('hidden');
  $('#quickCaptureInput').value='';
  closeAllDrawers();
  showView('canvas');
}
function switchBoard(id){
  if(!appState.boards.some(item=>item.id===id))return;
  appState.activeBoardId=id;
  resetSpaceUI();
  renderAll();
  saveState(true);
}
function fromTemplate(template){
  const item=freshBoard(template.title),created=now();
  item.nodes=template.nodes.map(([text,kind,energy,x,y,tags,details='',cover=''])=>
    normalizeNode({text,kind,energy,x,y,tags,details,cover,createdAt:created}));
  item.edges=template.edges.map(([a,b,type,label=''])=>({
    id:uid('link'),from:item.nodes[a].id,to:item.nodes[b].id,type,label,createdAt:created
  }));
  item.journey=(template.journey||[]).map(i=>item.nodes[i].id);
  return item;
}
function applyTemplate(templateId,{welcome=false}={}){
  const template=TEMPLATES.find(item=>item.id===templateId);
  if(!template)return;
  const item=fromTemplate(template);
  if(welcome)appState.boards=[item];
  else appState.boards.push(item);
  closeDialog('templatesDialog');
  switchBoard(item.id);
  fitToView(80);
  if(canvasBox().phone){runtime.fitOnCanvas=true;showView('outline')}
  saveState(true);
}
function openBoardDialog(id=''){const existing=appState.boards.find(item=>item.id===id);$('#boardEditId').value=existing?.id||'';$('#boardTitleInput').value=existing?.title||'';$('#boardDialog').showModal();setTimeout(()=>$('#boardTitleInput').focus(),40)}
function saveBoardForm(){const title=cleanText($('#boardTitleInput').value,80);if(!title){toast('Give the space a name.','error');return false}const id=$('#boardEditId').value,existing=appState.boards.find(item=>item.id===id);if(existing){existing.title=title;existing.updatedAt=now()}else{const item=freshBoard(title);appState.boards.push(item);switchBoard(item.id);return true}saveState(true);renderAll();return true}
function deleteBoard(id){const item=appState.boards.find(board=>board.id===id);if(!item)return;if(appState.boards.length===1){toast('Keep at least one space. You can clear its thoughts instead.');return}if(!confirm(`Delete “${item.title}” and all of its thoughts? Export a backup first if you may need it.`))return;appState.boards=appState.boards.filter(board=>board.id!==id);if(appState.activeBoardId===id)switchBoard(appState.boards[0].id);saveState(true);renderAll();toast('Space deleted.')}
// Find a spanning tree for each connected component. Size branches from the
// leaves up, then balance them on both sides of the root. Keep cross-links.
function layoutByLink(nodes,edges,selected){
  const graph=new Map(nodes.map(n=>[n.id,{...n,links:[],children:[]}]));
  edges.forEach(({from,to})=>{
    const a=graph.get(from),b=graph.get(to);
    if(a&&b){a.links.push(b);b.links.push(a)}
  });
  const byDegree=(a,b)=>b.links.length-a.links.length;
  const candidates=[...graph.values()].sort(byDegree);
  if(graph.has(selected))candidates.unshift(graph.get(selected));
  const positions=new Map(),seen=new Set(),loose=[];
  const gap=56,step=NODE_W+156;
  let top=0;
  for(const root of candidates){
    if(seen.has(root.id))continue;
    seen.add(root.id);
    if(!root.links.length){loose.push(root);continue}
    const queue=[root];
    for(const n of queue){
      for(const child of n.links){
        if(seen.has(child.id))continue;
        seen.add(child.id);
        n.children.push(child);queue.push(child);
      }
    }
    const span=group=>group.reduce((s,n)=>s+n.span+gap,0)-(group.length?gap:0);
    for(let i=queue.length-1;i>0;i--){
      const n=queue[i];n.span=Math.max(n.h,span(n.children));
    }
    const left=[],right=[];
    let leftHeight=0,rightHeight=0;
    for(const branch of root.children.sort((a,b)=>b.span-a.span)){
      if(leftHeight<rightHeight){left.push(branch);leftHeight+=branch.span+gap}
      else{right.push(branch);rightHeight+=branch.span+gap}
    }
    const height=Math.max(root.h,span(left),span(right));
    const center=top+height/2;
    positions.set(root.id,{x:0,y:center-root.h/2});
    const stack=[{group:left,x:-step,y:center,dir:-1},{group:right,x:step,y:center,dir:1}];
    while(stack.length){
      const {group,x,y,dir}=stack.pop();
      let start=y-span(group)/2;
      for(const n of group){
        const mid=start+n.span/2;
        positions.set(n.id,{x,y:mid-n.h/2});
        stack.push({group:n.children,x:x+step*dir,y:mid,dir});
        start+=n.span+gap;
      }
    }
    top+=height+125;
  }
  const cols=Math.max(1,Math.ceil(Math.sqrt(loose.length*.66)));
  for(let i=0;i<loose.length;i+=cols){
    const row=loose.slice(i,i+cols);
    row.forEach((n,j)=>positions.set(n.id,{x:(j-(cols-1)/2)*(NODE_W+60),y:top}));
    top+=Math.max(...row.map(n=>n.h))+gap;
  }
  return positions;
}
function layoutByKind(nodes){
  const positions=new Map();
  let column=0;
  for(const kind of Object.keys(KINDS)){
    const group=nodes.filter(n=>n.kind===kind).sort((a,b)=>a.createdAt-b.createdAt);
    let y=0;
    for(const n of group){
      positions.set(n.id,{x:column*(NODE_W+150),y});
      y+=n.h+64;
    }
    if(group.length)column++;
  }
  return positions;
}
function arrangeableNodes(){
  const focus=activeFocusIds();
  return board().nodes.filter(n=>appState.settings.filters[n.kind]&&(!focus||focus.has(n.id)));
}
function organizeNodes(){
  closePopover();
  if(runtime.view==='outline')showView('canvas');
  const visible=arrangeableNodes();
  if(visible.length<2){toast('Show at least two thoughts to arrange them.');return}
  const selected=visible.find(n=>n.id===runtime.selectedNode);
  $('#arrangeHint').textContent=selected?'Branch out from “'+truncate(selected.text,52)+'”.':'Group linked thoughts around their most connected cards.';
  $('#arrangeScope').textContent=`Move ${visible.length} visible thoughts. `+
    (board().frames.length?'Area boundaries stay in place. Cards may move out of them. ':'')+
    'Undo restores the previous layout.';
  $('#arrangeDialog').showModal();
}
function applyLayout(by){
  const nodes=arrangeableNodes().map(n=>({...n,...nodeDimensions(n.id)}));
  const positions=by==='links'?layoutByLink(nodes,board().edges,runtime.selectedNode):layoutByKind(nodes);
  const original=getBounds(nodes);
  const moved=nodes.map(n=>({...n,...positions.get(n.id)}));
  const minX=Math.min(...moved.map(n=>n.x)),minY=Math.min(...moved.map(n=>n.y));
  // Keep filtered-out cards intact and clear of the arranged group.
  const fixed=board().nodes.filter(n=>!positions.has(n.id)).map(n=>({...n,...nodeDimensions(n.id)}));
  const dx=original.minX-minX;
  let dy=original.minY-minY;
  if(moved.some(n=>!clearBox(fixed,{x:n.x+dx,y:n.y+dy},n.w,n.h))){
    dy=Math.max(...fixed.map(n=>n.y+n.h))+90-minY;
  }
  closeDialog('arrangeDialog');
  mutate(()=>{
    for(const n of board().nodes){
      const p=positions.get(n.id);
      if(p){n.x=p.x+dx;n.y=p.y+dy}
    }
  },{activity:{type:'arrange',label:`Arranged ${nodes.length} thoughts by ${by==='links'?'connection':'kind'}`}});
  fitBounds(getBounds(arrangeableNodes()));
  toast('Thoughts arranged. Undo to go back.');
}

function openSearch(){closePopover();$('#searchPanel').classList.remove('hidden');$('#searchInput').focus();$('#searchInput').select();updateSearchResults()}
function closeSearch(){$('#searchPanel').classList.add('hidden');$('#searchInput').value='';updateSearchResults()}
function updateSearchResults(){const panel=$('#searchResults');if(!panel||$('#searchPanel').classList.contains('hidden'))return;const query=$('#searchInput')?.value.trim().toLowerCase()||'',nodes=board().nodes.filter(node=>!query||`${node.text} ${node.details} ${node.tags.join(' ')}`.toLowerCase().includes(query));runtime.searchIndex=clamp(runtime.searchIndex,0,Math.max(0,nodes.length-1));panel.innerHTML=nodes.length?nodes.map((node,index)=>`<button class="search-result ${index===runtime.searchIndex?'active':''}" data-search-node="${esc(node.id)}" type="button"><i style="--result-color:${ENERGIES[node.energy]}"></i><span><strong>${highlight(node.text,query)}</strong><small>${KINDS[node.kind].label}${node.tags.length?' · #'+esc(node.tags.join(' #')):''}</small></span><em>Focus</em></button>`).join(''):`<div class="search-empty">No thoughts match “${esc(query)}”.</div>`}
function highlight(text,query){if(!query)return esc(text);const safe=esc(text),needle=esc(query).replace(/[.*+?^${}()|[\]\\]/g,'\\$&');return safe.replace(new RegExp(`(${needle})`,'ig'),'<mark>$1</mark>')}

function localAnalysis(){const current=board(),counts=new Map(),tagCounts=new Map(),degree=new Map(current.nodes.map(node=>[node.id,0]));current.edges.forEach(edge=>{degree.set(edge.from,(degree.get(edge.from)||0)+1);degree.set(edge.to,(degree.get(edge.to)||0)+1)});current.nodes.forEach(node=>{node.tags.forEach(tag=>tagCounts.set(tag,(tagCounts.get(tag)||0)+2));`${node.text} ${node.details}`.toLowerCase().match(/[\p{L}\p{N}][\p{L}\p{N}'-]{2,}/gu)?.forEach(word=>{if(!STOPWORDS.has(word)&&!/^\d+$/.test(word))counts.set(word,(counts.get(word)||0)+1)})});const themes=[...new Set([...tagCounts.keys(),...counts.keys()])].map(word=>[word,(counts.get(word)||0)+(tagCounts.get(word)||0)]).sort((a,b)=>b[1]-a[1]).filter(([,count])=>count>1).slice(0,10),orphans=current.nodes.filter(node=>(degree.get(node.id)||0)===0),actions=current.nodes.filter(node=>node.kind==='action'&&!node.done),questions=current.nodes.filter(node=>node.kind==='question'),hubs=[...current.nodes].sort((a,b)=>(degree.get(b.id)||0)-(degree.get(a.id)||0)).filter(node=>(degree.get(node.id)||0)>1),similar=findSimilarPair(current.nodes,current.edges);return{themes,orphans,actions,questions,hubs,similar,degree}}
function tokenize(text){return new Set(text.toLowerCase().match(/[\p{L}\p{N}][\p{L}\p{N}'-]{2,}/gu)?.filter(word=>!STOPWORDS.has(word))||[])}
function findSimilarPair(nodes,edges){const linked=new Set(edges.flatMap(edge=>[`${edge.from}|${edge.to}`,`${edge.to}|${edge.from}`])),sets=new Map(nodes.map(node=>[node.id,tokenize(`${node.text} ${node.tags.join(' ')}`)])),pairs=[];for(let i=0;i<nodes.length;i++)for(let j=i+1;j<nodes.length;j++){if(linked.has(`${nodes[i].id}|${nodes[j].id}`))continue;const a=sets.get(nodes[i].id),b=sets.get(nodes[j].id),intersection=[...a].filter(word=>b.has(word)).length,union=new Set([...a,...b]).size,score=union?intersection/union:0;if(score>=.18)pairs.push({a:nodes[i],b:nodes[j],score})}return pairs.sort((x,y)=>y.score-x.score)[0]||null}
function renderInsights(){const analysis=localAnalysis(),current=board();$('#flowStats').innerHTML=`<div><strong>${current.nodes.length}</strong><span>Thoughts</span></div><div><strong>${current.edges.length}</strong><span>Links</span></div><div><strong>${analysis.orphans.length}</strong><span>Unlinked</span></div>`;$('#themeCloud').innerHTML=analysis.themes.length?analysis.themes.map(([word])=>`<button type="button">${esc(word)}</button>`).join(''):'<span class="drawer-intro">Themes will surface as this space grows.</span>';const insights=[];if(analysis.similar)insights.push({title:'Two thoughts may belong together',text:`“${truncate(analysis.similar.a.text,38)}” and “${truncate(analysis.similar.b.text,38)}” share language but are not linked.`,action:'connect-pair',ids:`${analysis.similar.a.id}|${analysis.similar.b.id}`,label:'Review connection'});if(analysis.orphans.length)insights.push({title:`${analysis.orphans.length} unlinked thought${analysis.orphans.length===1?'':'s'}`,text:'An isolated thought may be a seed, a distraction, or the missing center of this space.',action:'focus-local',ids:analysis.orphans[0].id,label:'Show one'});if(analysis.actions.length)insights.push({title:`${analysis.actions.length} action${analysis.actions.length===1?'':'s'} waiting`,text:analysis.questions.length?'Questions and actions are both present — check whether each action answers the right question.':'Try connecting each action to the idea it moves forward.',action:'filter-actions',ids:'',label:'Show actions'});if(analysis.hubs[0])insights.push({title:'A central thread is forming',text:`“${truncate(analysis.hubs[0].text,55)}” has the most connections in this space.`,action:'focus-local',ids:analysis.hubs[0].id,label:'Go to thread'});if(!insights.length&&current.nodes.length)insights.push({title:'Still taking shape',text:'Keep capturing without forcing a conclusion. Patterns become more useful after a few distinct thoughts.'});$('#localInsights').innerHTML=insights.length?insights.map(item=>`<article class="insight-card"><strong>${esc(item.title)}</strong><p>${esc(item.text)}</p>${item.action?`<button data-insight-action="${item.action}" data-insight-ids="${esc(item.ids)}" type="button">${esc(item.label)}</button>`:''}</article>`).join(''):'<article class="insight-card"><strong>Begin with one honest thought</strong><p>Reflection appears here as your space grows.</p></article>'}

function parseImportText(text){const cleaned=String(text||'').replace(/\r/g,'').trim();if(!cleaned)return[];let parts=cleaned.includes('\n\n')?cleaned.split(/\n\s*\n+/):cleaned.split(/\n+/);return parts.map(part=>part.replace(/^\s*(?:[-*+] |\d+[.)]\s*|#{1,6}\s*)/,'').trim()).filter(Boolean).slice(0,120)}
function importNotes(){const lines=parseImportText(runtime.importText||$('#importText').value);if(!lines.length){toast('Add some notes to import.','error');return false}const connect=$('#importConnect').checked,columns=Math.min(4,Math.ceil(Math.sqrt(lines.length))),rows=Math.ceil(lines.length/columns),center=findOpenCluster(columns,rows);mutate(()=>{const added=lines.map((text,index)=>({id:uid('thought'),text:cleanText(text,2000),details:'',kind:guessKind(text),energy:Object.keys(ENERGIES)[index%5],tags:[],x:center.x+(index%columns)*340,y:center.y+Math.floor(index/columns)*215,createdAt:now()+index,updatedAt:now()+index}));board().nodes.push(...added);if(connect)for(let i=1;i<added.length;i++)board().edges.push({id:uid('link'),from:added[i-1].id,to:added[i].id,type:'leads',label:'',createdAt:now()});runtime.selectedNode=added[0].id;added.forEach(prepareReveal)},{activity:{type:'import',label:`Imported ${lines.length} thought${lines.length===1?'':'s'}`}});runtime.importText='';requestAnimationFrame(()=>fitToView(70));toast(`${lines.length} thought${lines.length===1?'':'s'} imported.`);return true}
function download(name,content,type='text/plain'){const blob=new Blob([content],{type}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)}
function exportData(type){const current=board(),slug=current.title.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,50)||'mindflow';if(type==='json')download(`mindflow-backup-${new Date().toISOString().slice(0,10)}.json`,JSON.stringify({app:'Mindflow',version:APP_VERSION,exportedAt:new Date().toISOString(),state:appState},null,2),'application/json');if(type==='markdown')download(`${slug}.md`,boardMarkdown(current),'text/markdown');if(type==='svg')download(`${slug}.svg`,boardSvg(current),'image/svg+xml');if(type==='print'){closeDialog('exportDialog');printBoard(current);return}toast('Export created.')}
function printBoard(current){$('.print-sheet')?.remove();const sheet=document.createElement('section');sheet.className='print-sheet';sheet.innerHTML=`<h1>${esc(current.title)}</h1><p>Mindflow · ${new Date().toLocaleDateString()}</p>${boardSvg(current)}`;document.body.append(sheet);window.print();setTimeout(()=>sheet.remove(),1200)}
function boardMarkdown(current){const lines=[`# ${current.title}`,'',`_Exported from Mindflow on ${new Date().toLocaleString()}_`,''],path=journeyNodes(current);if(path.length){lines.push('## Journey path','');path.forEach((node,index)=>lines.push(`${index+1}. ${node.text}`));lines.push('')}if(current.frames.length){lines.push('## Named areas','');current.frames.forEach(frame=>{const inside=nodesInsideFrame(frame,current.nodes);lines.push(`### ${frame.title}`);inside.length?inside.forEach(node=>lines.push(`- ${node.text}`)):lines.push('- _No thoughts currently inside_');lines.push('')})}Object.keys(KINDS).forEach(kind=>{const nodes=current.nodes.filter(node=>node.kind===kind);if(!nodes.length)return;lines.push(`## ${KINDS[kind].label}s`,'');nodes.forEach(node=>{lines.push(`- ${node.kind==='action'?(node.done?'[x] ':'[ ] '):''}${node.text}${node.tags.length?` _(${node.tags.map(tag=>'#'+tag).join(' ')})_`:''}`);if(node.details)lines.push(`  ${node.details.replace(/\n/g,'\n  ')}`)});lines.push('')});if(current.edges.length){lines.push('## Connections','');current.edges.forEach(edge=>{const from=current.nodes.find(node=>node.id===edge.from),to=current.nodes.find(node=>node.id===edge.to);if(from&&to)lines.push(`- **${from.text}** — ${edge.label||EDGE_TYPES[edge.type]} → **${to.text}**`)});lines.push('')}return lines.join('\n')}
// Canvas exports use the same artwork and card geometry as the interactive board.
// Measure the actual text so languages without word separators also wrap.
function svgLines(ctx,value,width,limit){
  const lines=[];
  for(const paragraph of value.split('\n')){
    let line='';
    for(const token of paragraph.split(/(\s+)/u)){
      if(ctx.measureText(line+token).width>width&&line){
        lines.push(line.trimEnd());
        line='';
      }
      for(const ch of token){
        if(ctx.measureText(line+ch).width>width){
          lines.push(line);line='';
        }
        if(line||ch.trim())line+=ch;
      }
      if(lines.length>=limit)break;
    }
    if(line)lines.push(line);
    if(lines.length>limit)break;
  }
  if(lines.length>limit){
    lines.length=limit;
    let last=Array.from(lines.at(-1));
    while(last.length&&ctx.measureText(last.join('')+'…').width>width)last.pop();
    lines[limit-1]=last.join('')+'…';
  }
  return lines;
}
function boardSvg(current){
  const hasContent=current.nodes.length||current.frames.length;
  const bounds=hasContent?getVisualBounds(current.nodes,current.frames):{minX:0,minY:0,width:680,height:340};
  const width=Math.max(440,Math.ceil(bounds.width+120)),height=Math.ceil(bounds.height+165);
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
  const map=new Map(current.nodes.map(n=>[n.id,{...n,...nodeDimensions(n.id)}]));
  const text=(value,x,y,size,color,weight=400,anchor='start')=>
    `<text x="${x}" y="${y}" fill="${color}" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}">${esc(value)}</text>`;
  ctx.font='bold 14px Arial';
  const frames=current.frames.map(f=>{
    const title=svgLines(ctx,f.title,f.width-55,1)[0];
    return `<g transform="translate(${f.x} ${f.y})">
      <rect width="${f.width}" height="${f.height}" rx="20" fill="${ENERGIES[f.color]}" fill-opacity=".06"
        stroke="${ENERGIES[f.color]}" stroke-dasharray="8 7"/>
      <rect x="12" y="-14" width="${Math.ceil(ctx.measureText(title).width)+25}" height="28" rx="9" fill="white"/>
      ${text(title,23,5,14,'#242638',700)}</g>`;
  }).join('');
  ctx.font='12px Arial';
  const edges=current.edges.map(e=>{
    const a=map.get(e.from),b=map.get(e.to);
    if(!a||!b)return '';
    const p=routeCurve(a,b),color=ENERGIES[b.energy];
    const label=svgLines(ctx,e.label||EDGE_TYPES[e.type],Math.max(30,p.space-18),1)[0]||'';
    const w=ctx.measureText(label).width+10;
    const directed=['leads','supports','answers','part'].includes(e.type);
    return `<path d="${p.d}" fill="none" stroke="${color}" stroke-width="2" ${directed?'marker-end="url(#svg-arrow)"':''}/>
      ${p.space>50?`<rect x="${p.mx-w/2}" y="${p.my-10}" width="${w}" height="20" rx="6" fill="#f8f9fd"/>${text(label,p.mx,p.my+4,12,'#55596f',400,'middle')}`:''}`;
  }).join('');
  const cards=[...map.values()].map((n,i)=>{
    const art=coverArt(n.cover,'export-'+i).replace('<svg ', '<svg x="1" y="1" width="258" height="114" ');
    let y=art?144:28;
    const color=ENERGIES[n.energy],label=n.done?'✓ Done':KINDS[n.kind].label;
    let content=text(label,16,y,13,color,700);
    y+=27;
    ctx.font='bold 16px Arial';
    const title=svgLines(ctx,n.text,224,Math.max(1,Math.min(4,Math.floor((n.h-y-5)/21)+1)));
    title.forEach(line=>{content+=text(line,16,y,16,'#222639',700);y+=21});
    ctx.font='13px Arial';
    if(n.details&&y<n.h-6){
      const details=svgLines(ctx,n.details,222,Math.min(2,Math.ceil((n.h-y-6)/18)));
      details.forEach(line=>{content+=text(line,16,y,13,'#55596f');y+=18});
    }
    if(n.tags.length&&y<n.h-9){
      const tags=svgLines(ctx,n.tags.map(t=>'#'+t).join('   '),222,1);
      content+=text(tags[0],16,n.h-14,12,color,600);
    }
    return `<g transform="translate(${n.x} ${n.y})">
      <rect width="${n.w}" height="${n.h}" rx="15" fill="white" stroke="#d9dceb"/>
      ${art}${content}</g>`;
  }).join('');
  ctx.font='bold 22px Arial';
  const title=svgLines(ctx,current.title,width-60,1)[0];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" font-family="Arial, sans-serif" style="stroke:none">
    <defs><marker id="svg-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M1 1 9 5 1 9" stroke="#626779" fill="none" stroke-width="2"/></marker></defs>
    <rect width="100%" height="100%" fill="#f8f9fd"/>
    ${text(title,30,42,22,'#232639',700)}
    <g transform="translate(${60-bounds.minX} ${105-bounds.minY})">${frames}${edges}${cards}</g>
    </svg>`;
}
async function restoreBackup(file){if(!file)return;try{if(file.size>10_000_000)throw new Error('That backup is too large.');const parsed=JSON.parse(await file.text()),raw=parsed.state??parsed;if(!Array.isArray(raw?.boards)||!raw.boards.length||!raw.boards.every(b=>b&&(Array.isArray(b.nodes)||Array.isArray(b.thoughts))))throw new Error('This is not a complete Mindflow backup.');if(!confirm('Replace all current spaces with this backup?'))return;appState=normalizeState(raw);resetSpaceUI();runtime.history.clear();runtime.future.clear();const saved=saveState(true);applySettings();renderAll();closeDialog('exportDialog');toast(saved?'Backup restored.':'Backup opened in this tab only. It could not be saved locally.')}catch(error){toast(error instanceof SyntaxError?'That file is not valid JSON.':error.message,'error')}finally{$('#restoreFile').value=''}}

function keyName(provider){return`mindflow.api.key.${provider}`}
function getApiKey(provider){try{return sessionStorage.getItem(keyName(provider))||localStorage.getItem(keyName(provider))||''}catch{return''}}
function storeApiKey(provider,key,remember){try{sessionStorage.removeItem(keyName(provider));localStorage.removeItem(keyName(provider));if(key)(remember?localStorage:sessionStorage).setItem(keyName(provider),key)}catch{}}
function migrateLegacyKey(){try{const legacy=localStorage.getItem('mindflow_api_key');if(legacy&&!getApiKey('venice'))sessionStorage.setItem(keyName('venice'),legacy);localStorage.removeItem('mindflow_api_key');localStorage.removeItem('mindflow_model')}catch{}}
function providerProfile(){const provider=appState.settings.provider,model=appState.settings.models[provider]||'';if(provider==='venice')return{provider,endpoint:'https://api.venice.ai/api/v1/chat/completions',model:model||'qwen3-4b',key:getApiKey(provider)};if(provider==='openai')return{provider,endpoint:'https://api.openai.com/v1/chat/completions',model:model||'gpt-5-mini',key:getApiKey(provider)};if(provider==='custom')return{provider,endpoint:appState.settings.endpoint,model,key:getApiKey(provider)};return{provider:'local',endpoint:'',model:'',key:''}}
function safeEndpoint(value){try{const url=new URL(value);return url.protocol==='https:'||(url.protocol==='http:'&&['localhost','127.0.0.1','[::1]'].includes(url.hostname))}catch{return false}}
function updateProviderUI(){const profile=providerProfile(),labels={local:'Off — local analysis only',venice:`Venice.ai · ${profile.model}`,openai:`OpenAI API · ${profile.model}`,custom:`Compatible API · ${profile.model||'model needed'}`};$('#providerSummary').textContent=labels[profile.provider];$('#runAiBtn').textContent=profile.provider==='local'?'Configure optional AI':'Reflect on this space';$('#providerSelect').value=profile.provider;$('#apiFields').classList.toggle('hidden',profile.provider==='local');$('#customEndpointWrap').classList.toggle('hidden',profile.provider!=='custom');$('#endpointInput').value=appState.settings.endpoint;$('#modelInput').value=profile.model;$('#apiKeyInput').value=profile.key;try{$('#rememberKey').checked=Boolean(localStorage.getItem(keyName(profile.provider)))}catch{$('#rememberKey').checked=false}const warnings={venice:'Your space snapshot and key go directly to Venice.ai. The key is kept for this browser session unless you explicitly choose Remember.',openai:'OpenAI advises not exposing API keys in browser code. Use a restricted, revocable key if possible. API billing is separate from ChatGPT, and your snapshot is sent to OpenAI.',custom:'Only use an endpoint you trust. Remote endpoints must use HTTPS; HTTP is allowed only for localhost. This provider receives your key and space snapshot.'};$('#providerWarning').textContent=warnings[profile.provider]||''}
function saveProviderSettings({persist=true}={}){const provider=$('#providerSelect').value,model=cleanText($('#modelInput').value,120),endpoint=cleanText($('#endpointInput').value,500),key=$('#apiKeyInput').value.trim();if(provider!=='local'&&!model){toast('Enter a model name for this provider.','error');return false}if(provider==='custom'&&!safeEndpoint(endpoint)){toast('Use an HTTPS endpoint, or HTTP only on localhost.','error');return false}appState.settings.provider=provider;if(provider!=='local')appState.settings.models[provider]=model;if(provider==='custom')appState.settings.endpoint=endpoint;if(provider!=='local'&&key)storeApiKey(provider,key,$('#rememberKey').checked);if(persist)saveState(true);updateProviderUI();return true}
async function callProvider(messages,{test=false}={}){const profile=providerProfile();if(profile.provider==='local')throw new Error('Choose an API provider first.');if(!profile.key)throw new Error('Enter an API key in Settings.');if(!profile.model)throw new Error('Enter a model in Settings.');if(!safeEndpoint(profile.endpoint))throw new Error('The configured endpoint is not allowed.');const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),45000),body={model:profile.model,messages,max_completion_tokens:test?80:1400};if(profile.provider==='openai')body.store=false;try{const response=await fetch(profile.endpoint,{method:'POST',headers:{'Content-Type':'application/json','Authorization':`Bearer ${profile.key}`},body:JSON.stringify(body),signal:controller.signal});const data=await response.json().catch(()=>({}));if(!response.ok)throw new Error(data?.error?.message||`Provider returned ${response.status}.`);const content=data?.choices?.[0]?.message?.content;if(typeof content!=='string'||!content.trim())throw new Error('The provider returned no readable text.');return content}finally{clearTimeout(timer)}}
function aiSnapshot(){const current=board(),nodes=current.nodes.slice(0,80).map(node=>({id:node.id,text:node.text.slice(0,500),details:node.details.slice(0,500),kind:node.kind,done:node.done,tags:node.tags})),allowed=new Set(nodes.map(node=>node.id)),edges=current.edges.filter(edge=>allowed.has(edge.from)&&allowed.has(edge.to)).slice(0,140).map(edge=>({from:edge.from,to:edge.to,type:edge.type,label:edge.label})),areas=current.frames.slice(0,30).map(frame=>({title:frame.title,nodeIds:nodesInsideFrame(frame,current.nodes).map(node=>node.id).filter(id=>allowed.has(id))})),journey=current.journey.filter(id=>allowed.has(id));return{space:current.title,nodes,edges,areas,journey,truncated:current.nodes.length>nodes.length}}
function parseAiJson(text){const cleaned=text.replace(/```(?:json)?/gi,'').replace(/```/g,'').trim(),start=cleaned.indexOf('{'),end=cleaned.lastIndexOf('}');if(start<0||end<=start)throw new Error('The provider did not return the expected structured reflection.');return JSON.parse(cleaned.slice(start,end+1))}
async function runAiReflection(){if(appState.settings.provider==='local'){openSettings();return}if(board().nodes.length<2){toast('Add at least two thoughts before asking for a reflection.');return}const button=$('#runAiBtn'),original=button.textContent;button.disabled=true;button.textContent='Reflecting…';$('#aiResult').classList.add('hidden');try{const source=board(),snap=aiSnapshot(),system='You are a careful thinking partner. Analyze only the supplied spatial note data. Do not diagnose the person, overclaim, or invent facts. Return JSON only with this exact shape: {"summary":"2-4 sentences","themes":["short theme"],"questions":["useful open question"],"connections":[{"fromId":"existing id","toId":"existing id","reason":"short reason","type":"relates|supports|leads|challenges|answers|part"}]}. Suggest at most 5 themes, 4 questions, and 5 connections. Connection IDs must be copied exactly from supplied nodes and should not duplicate supplied edges.',content=await callProvider([{role:'system',content:system},{role:'user',content:JSON.stringify(snap)}]),parsed=parseAiJson(content);if(board()!==source)return;renderAiResult(parsed,snap);toast('Reflection ready — nothing was added automatically.')}catch(error){toast(error.name==='AbortError'?'The provider took too long to respond.':error.message,'error')}finally{button.disabled=false;button.textContent=original}}
function renderAiResult(raw,snap){const ids=new Set(snap.nodes.map(node=>node.id)),existing=new Set(snap.edges.flatMap(edge=>[`${edge.from}|${edge.to}`,`${edge.to}|${edge.from}`])),themes=(Array.isArray(raw.themes)?raw.themes:[]).map(value=>cleanText(value,80)).filter(Boolean).slice(0,5),questions=(Array.isArray(raw.questions)?raw.questions:[]).map(value=>cleanText(value,240)).filter(Boolean).slice(0,4),connections=(Array.isArray(raw.connections)?raw.connections:[]).map(item=>({fromId:cleanText(item.fromId,100),toId:cleanText(item.toId,100),reason:cleanText(item.reason,160),type:EDGE_TYPES[item.type]?item.type:'relates'})).filter(item=>ids.has(item.fromId)&&ids.has(item.toId)&&item.fromId!==item.toId&&!existing.has(`${item.fromId}|${item.toId}`)).slice(0,5),result=$('#aiResult');result.classList.remove('hidden');result.innerHTML=`<h3>A second perspective</h3><div class="ai-summary">${esc(cleanText(raw.summary,1000)||'The provider returned suggestions without a summary.')}</div>${themes.length?`<div class="ai-section"><div class="section-label">Possible themes</div><div class="theme-cloud">${themes.map(theme=>`<button type="button">${esc(theme)}</button>`).join('')}</div></div>`:''}${questions.length?`<div class="ai-section"><div class="section-label">Questions to sit with</div>${questions.map(question=>`<article class="ai-suggestion"><strong>${esc(question)}</strong><button class="button secondary" data-ai-question="${esc(question)}" type="button">Add as a thought</button></article>`).join('')}</div>`:''}${connections.length?`<div class="ai-section"><div class="section-label">Links to consider</div>${connections.map((item,index)=>`<article class="ai-suggestion"><strong>${esc(truncate(nodeById(item.fromId)?.text||'',45))} → ${esc(truncate(nodeById(item.toId)?.text||'',45))}</strong><span>${esc(item.reason||EDGE_TYPES[item.type])}</span><button class="button secondary" data-ai-link="${index}" data-from="${esc(item.fromId)}" data-to="${esc(item.toId)}" data-type="${item.type}" data-reason="${esc(item.reason)}" type="button">Add this connection</button></article>`).join('')}</div>`:''}${!themes.length&&!questions.length&&!connections.length?'<p class="drawer-intro">No usable structured suggestions were returned.</p>':''}`}
async function testProvider(){if(!saveProviderSettings({persist:false}))return;const button=$('#testProviderBtn'),original=button.textContent;button.disabled=true;button.textContent='Testing…';try{await callProvider([{role:'user',content:'Reply with only the word connected.'}],{test:true});toast('Provider connection works.')}catch(error){toast(error.name==='AbortError'?'The connection timed out.':error.message,'error')}finally{button.disabled=false;button.textContent=original}}

function openDrawer(id){closePopover();closeSearch();if(id==='insightsDrawer')renderInsights();['spacesDrawer','insightsDrawer'].filter(other=>other!==id).forEach(closeDrawer);$('#'+id).setAttribute('aria-hidden','false');$('#scrim').classList.remove('hidden')}
function closeDrawer(id){$('#'+id)?.setAttribute('aria-hidden','true');if($$('.drawer[aria-hidden=false]').length===0)$('#scrim').classList.add('hidden')}
function closeAllDrawers(){$$('.drawer').forEach(drawer=>drawer.setAttribute('aria-hidden','true'));$('#scrim').classList.add('hidden')}
function closePopover(){$('#moreMenu').classList.add('hidden')}
function closeDialog(id){const dialog=$('#'+id);if(dialog?.open)dialog.close()}
function openSettings(){closePopover();runtime.settingsBackup=JSON.stringify(appState.settings);$('#themeChoices').querySelectorAll('button').forEach(button=>button.classList.toggle('active',button.dataset.theme===appState.settings.theme));$('#reducedMotion').checked=appState.settings.reducedMotion;updateProviderUI();$('#settingsDialog').showModal()}
function revertSettingsDraft(){if(!runtime.settingsBackup)return;appState.settings=JSON.parse(runtime.settingsBackup);runtime.settingsBackup=null;applySettings();updateProviderUI()}
function toast(message,type=''){const el=document.createElement('div');el.className=`toast ${type}`;el.textContent=message;$('#toasts').append(el);setTimeout(()=>el.remove(),3600)}
function truncate(text,length){const value=String(text||'');return value.length>length?value.slice(0,length-1)+'…':value}
function relativeTime(timestamp){const seconds=Math.max(0,(now()-finite(timestamp,now()))/1000);if(seconds<60)return'just now';if(seconds<3600)return`${Math.floor(seconds/60)}m ago`;if(seconds<86400)return`${Math.floor(seconds/3600)}h ago`;if(seconds<604800)return`${Math.floor(seconds/86400)}d ago`;return new Date(timestamp).toLocaleDateString(undefined,{month:'short',day:'numeric'})}

function bindWorkspace(){
  $$('[data-cancel]').forEach(el=>el.addEventListener('click',()=>el.closest('dialog').close()));
  $('#canvasView').onclick=()=>showView('canvas');
  $('#outlineView').onclick=()=>showView('outline');
  $('#freshSpace').onclick=()=>openBoardDialog();
  $('#arrangeMobile').onclick=organizeNodes;
  $('#undoMobile').onclick=()=>{closePopover();undo()};
  $('#redoMobile').onclick=()=>{closePopover();redo()};
  $$('[data-arrange]').forEach(btn=>btn.onclick=()=>applyLayout(btn.dataset.arrange));
  $('#browseTemplates').onclick=()=>$('#templatesDialog').showModal();
  $('#outlineAdd').onclick=()=>openThought();
  $('#outlineFilters').onclick=e=>{
    const btn=e.target.closest('[data-outline-kind]');
    if(btn){runtime.outlineFilter=btn.dataset.outlineKind;renderOutline();$('[aria-pressed="true"]',$('#outlineFilters')).focus({preventScroll:true})}
  };
  $('#outlineList').onclick=e=>{
    const btn=e.target.closest('button');
    if(btn?.dataset.jump)focusNode(btn.dataset.jump);
    if(btn?.dataset.edit)openThought(btn.dataset.edit);
  };
  $('#coverChoices').onclick=e=>{
    const btn=e.target.closest('[data-cover]');
    if(btn){chooseCover(btn.dataset.cover);$('#coverChoices [aria-pressed="true"]').focus({preventScroll:true})}
  };
  $('#thoughtKind').onchange=e=>{
    if(!$('#thoughtId').value)$('#thoughtEnergy').value=KIND_COLORS[e.target.value];
  };
  $('#captureKind').onclick=()=>toggleKinds($('#kindChoices').classList.contains('hidden'));
  $('#kindChoices').onclick=e=>{
    const btn=e.target.closest('[data-capture-kind]');
    if(btn){setCaptureKind(btn.dataset.captureKind);$('#quickCaptureInput').focus()}
  };
  $('#cancelBranch').onclick=()=>{cancelBranch();updateSelection()};
  $('#quickCaptureForm').onsubmit=e=>{
    e.preventDefault();
    const input=$('#quickCaptureInput');
    if(quickCapture(input.value,runtime.captureKind,runtime.branchFrom)){input.value='';input.focus()}
    else input.focus();
  };
  $('#mindCanvas').addEventListener('click',e=>{
    const check=e.target.closest('[data-check]'),branch=e.target.closest('[data-branch]');
    if(check)toggleAction(check.dataset.check);
    if(branch)branchFrom(branch.dataset.branch);
  });
  $('#closeSearch').onclick=closeSearch;
  document.addEventListener('pointerdown',e=>{
    if(!e.target.closest('#kindChoices,#captureKind'))toggleKinds(false);
    if(!e.target.closest('#searchPanel,#searchBtn')&&!$('#searchPanel').classList.contains('hidden'))closeSearch();
  });
  $$('.theme-cloud').forEach(el=>el.addEventListener('click',e=>{
    const btn=e.target.closest('button');
    if(!btn)return;
    closeAllDrawers();
    openSearch();
    $('#searchInput').value=btn.textContent;
    runtime.searchIndex=0;
    updateSearchResults();
  }));
  $('#aiResult').addEventListener('click',e=>{
    if(!e.target.closest('.theme-cloud button'))return;
    closeAllDrawers();
    openSearch();
    $('#searchInput').value=e.target.textContent;
    updateSearchResults();
  });
  window.addEventListener('pagehide',()=>{if(runtime.saveTimer)saveState(true)});
  window.addEventListener('storage',event=>{
    if(storage&&event.storageArea===storage&&(!event.key||event.key===APP_KEY)&&storage.getItem(APP_KEY)!==runtime.saved){
      storageWarning('Changed elsewhere · export this tab');
    }
  });
  window.addEventListener('blur',()=>{
    if(runtime.spaceHeld){runtime.spaceHeld=false;setTool(runtime.toolBeforeSpace||'select')}
  });
}

function bind(){
 $('#spacesBtn').addEventListener('click',()=>openDrawer('spacesDrawer'));$('#insightsBtn').addEventListener('click',()=>openDrawer('insightsDrawer'));$$('[data-close]').forEach(button=>button.addEventListener('click',()=>closeDrawer(button.dataset.close)));$('#scrim').addEventListener('click',closeAllDrawers);
 $('#moreBtn').addEventListener('click',event=>{event.stopPropagation();$('#moreMenu').classList.toggle('hidden')});document.addEventListener('click',event=>{if(!event.target.closest('#moreMenu,#moreBtn'))closePopover()});$('#journeyBtn').addEventListener('click',openJourneyEditor);$('#evolutionBtn').addEventListener('click',openEvolution);
 $('#addThoughtBtn').addEventListener('click',()=>openThought());$('#addFrameBtn').addEventListener('click',()=>openFrame());$('#emptyState').addEventListener('click',event=>{if(event.target.closest('[data-action=empty-add]'))openThought()});
 $('#connectionHint').addEventListener('click',e=>{if(e.target.closest('button'))cancelConnection()});
 $('#selectTool').addEventListener('click',()=>{cancelConnection();setTool('select')});$('#panTool').addEventListener('click',()=>{cancelConnection();setTool('pan')});$('#connectTool').addEventListener('click',()=>{runtime.connectFrom=null;setTool('connect');$('#connectionHint').classList.remove('hidden')});$('#organizeBtn').addEventListener('click',organizeNodes);
 $('#mindCanvas').addEventListener('pointerdown',trackPointerDown,{capture:true});$('#mindCanvas').addEventListener('pointerdown',beginCanvasPointer);$('#nodeLayer').addEventListener('pointerdown',event=>{const el=event.target.closest('.thought-node');if(el)beginNodePointer(event,nodeById(el.dataset.nodeId))});$('#frameLayer').addEventListener('pointerdown',event=>{const el=event.target.closest('.thought-frame');if(el)beginFramePointer(event,frameById(el.dataset.frameId))});document.addEventListener('pointermove',pointerMove,{passive:false});document.addEventListener('pointerup',pointerUp);document.addEventListener('pointercancel',pointerUp);
 $('#nodeLayer').addEventListener('dblclick',event=>{const el=event.target.closest('.thought-node');if(el&&!event.target.closest('button')&&runtime.tool==='select'){event.stopPropagation();openThought(el.dataset.nodeId)}});$('#frameLayer').addEventListener('dblclick',event=>{const el=event.target.closest('.thought-frame');if(el){event.stopPropagation();openFrame(el.dataset.frameId)}});$('#mindCanvas').addEventListener('dblclick',event=>{if(runtime.tool!=='select'||event.target.closest('button,.thought-node,.thought-frame,.canvas-bottom,.edge-group,.search-panel,.outline,.selection-toolbar'))return;openThought(null,screenToWorld(event.clientX,event.clientY))});
 $('#nodeLayer').addEventListener('click',event=>{const edit=event.target.closest('[data-node-edit]');if(edit){event.stopPropagation();openThought(edit.dataset.nodeEdit)}});$('#frameLayer').addEventListener('click',event=>{const edit=event.target.closest('[data-frame-edit]');if(edit){event.stopPropagation();openFrame(edit.dataset.frameEdit)}});$('#edgeLayer').addEventListener('click',event=>{const group=event.target.closest('.edge-group');if(group){runtime.selectedEdge=group.dataset.edgeId;runtime.selectedNode=null;runtime.selectedFrame=null;updateSelection()}});$('#edgeLayer').addEventListener('dblclick',event=>{const group=event.target.closest('.edge-group');if(group)editConnection(group.dataset.edgeId)});
 $('#mindCanvas').addEventListener('wheel',event=>{if(event.target.closest('.outline,.search-panel,.canvas-bottom,.selection-toolbar'))return;if(event.ctrlKey||Math.abs(event.deltaY)>Math.abs(event.deltaX)){event.preventDefault();setZoom(board().view.zoom*Math.exp(-event.deltaY*.0015),{x:event.clientX,y:event.clientY})}else{board().view.x-=event.deltaX;board().view.y-=event.deltaY;applyView();saveState()}},{passive:false});
 $('#zoomInBtn').addEventListener('click',()=>setZoom(board().view.zoom*1.15));$('#zoomOutBtn').addEventListener('click',()=>setZoom(board().view.zoom/1.15));$('#zoomLevelBtn').addEventListener('click',()=>setZoom(1));$('#fitBtn').addEventListener('click',()=>fitToView());$('#mobileFitBtn').addEventListener('click',()=>fitToView(45));$('#minimap').addEventListener('click',navigateFromMinimap);$('#filterStatus').addEventListener('click',()=>{Object.keys(KINDS).forEach(kind=>appState.settings.filters[kind]=true);saveState();renderAll();toast('All thought types are visible.')});$('#focusStatus').addEventListener('click',event=>{const action=event.target.dataset.focusAction;if(action==='widen')adjustFocus();if(action==='exit')exitFocus()});
 $('#selectionToolbar').addEventListener('click',event=>{const action=event.target.closest('button')?.dataset.selectionAction;if(action==='branch')branchFrom(runtime.selectedNode);if(action==='edit')openThought(runtime.selectedNode);if(action==='focus')focusThread(runtime.selectedNode);if(action==='journey'){if(board().journey.includes(runtime.selectedNode))openJourneyEditor();else addJourneyNode(runtime.selectedNode)}if(action==='edit-edge')editConnection(runtime.selectedEdge);if(action==='edit-frame')openFrame(runtime.selectedFrame);if(action==='fit-frame')fitFrame(runtime.selectedFrame);if(action==='connect')startConnection(runtime.selectedNode);if(action==='duplicate')duplicateNode(runtime.selectedNode);if(action==='delete')deleteSelection()});
 $('#thoughtText').addEventListener('input',updateThoughtCount);$('#thoughtForm').addEventListener('submit',event=>{event.preventDefault();if(event.submitter?.value==='cancel'){closeDialog('thoughtDialog');return}if(saveThoughtForm())closeDialog('thoughtDialog')});
 $('#connectionForm').addEventListener('submit',event=>{event.preventDefault();if(event.submitter?.value==='cancel'){closeDialog('connectionDialog');cancelConnection();return}if(saveConnection())closeDialog('connectionDialog')});$('#connectionDialog').addEventListener('close',()=>{if(!runtime.connectFrom)return;cancelConnection()});
 $('#frameForm').addEventListener('submit',event=>{event.preventDefault();if(event.submitter?.value==='cancel'){closeDialog('frameDialog');return}if(saveFrameForm())closeDialog('frameDialog')});
 $('#journeySearch').addEventListener('input',renderJourneyEditor);$('#journeySequence').addEventListener('click',event=>{const item=event.target.closest('[data-journey-id]');if(!item)return;if(event.target.closest('[data-journey-remove]'))removeJourneyNode(item.dataset.journeyId);const move=event.target.closest('[data-journey-move]');if(move)moveJourneyNode(item.dataset.journeyId,move.dataset.journeyMove)});$('#journeyCandidates').addEventListener('click',event=>{const button=event.target.closest('[data-journey-add]');if(button)addJourneyNode(button.dataset.journeyAdd)});$('#clearJourneyBtn').addEventListener('click',clearJourney);$('#startJourneyBtn').addEventListener('click',()=>startJourney());$('#journeyPrevBtn').addEventListener('click',()=>navigateJourney(-1));$('#journeyNextBtn').addEventListener('click',()=>navigateJourney(1));$('#exitJourneyBtn').addEventListener('click',()=>closeDialog('journeyDialog'));
 $('#evolutionRange').addEventListener('input',event=>{stopEvolutionPlay();runtime.evolutionIndex=Number(event.target.value);renderEvolution()});$('#evolutionPrevBtn').addEventListener('click',()=>stepEvolution(-1));$('#evolutionNextBtn').addEventListener('click',()=>stepEvolution(1));$('#evolutionPlayBtn').addEventListener('click',toggleEvolutionPlay);$('#exitEvolutionBtn').addEventListener('click',()=>closeDialog('evolutionDialog'));$('#evolutionDialog').addEventListener('close',stopEvolutionPlay);
 $('#newBoardBtn').addEventListener('click',()=>openBoardDialog());$('#boardList').addEventListener('click',event=>{const choose=event.target.closest('[data-board]'),rename=event.target.closest('[data-rename-board]'),remove=event.target.closest('[data-delete-board]');if(choose)switchBoard(choose.dataset.board);if(rename)openBoardDialog(rename.dataset.renameBoard);if(remove)deleteBoard(remove.dataset.deleteBoard)});$('#boardForm').addEventListener('submit',event=>{event.preventDefault();if(event.submitter?.value==='cancel'){closeDialog('boardDialog');return}if(saveBoardForm())closeDialog('boardDialog')});
 $('#kindFilters').addEventListener('click',event=>{const button=event.target.closest('[data-filter-kind]');if(!button)return;appState.settings.filters[button.dataset.filterKind]=!appState.settings.filters[button.dataset.filterKind];saveState();renderFilters();renderCanvas()});
 $('#templatesBtn').addEventListener('click',()=>{$('#templatesDialog').showModal();closeDrawer('spacesDrawer')});$('#templateGrid').addEventListener('click',event=>{const card=event.target.closest('[data-template]');if(card)applyTemplate(card.dataset.template)});
 $('#searchBtn').addEventListener('click',openSearch);$('#searchInput').addEventListener('input',()=>{runtime.searchIndex=0;updateSearchResults()});$('#searchResults').addEventListener('click',event=>{const result=event.target.closest('[data-search-node]');if(result)focusNode(result.dataset.searchNode)});
 $('#localInsights').addEventListener('click',event=>{const button=event.target.closest('[data-insight-action]');if(!button)return;const action=button.dataset.insightAction;if(action==='focus-local')focusNode(button.dataset.insightIds);if(action==='connect-pair'){closeDrawer('insightsDrawer');const [from,to]=button.dataset.insightIds.split('|');startConnection(from);chooseConnectionTarget(to)}if(action==='filter-actions'){showView('canvas');Object.keys(KINDS).forEach(kind=>appState.settings.filters[kind]=kind==='action');saveState();renderAll();closeDrawer('insightsDrawer');fitToView()}});
 $('#runAiBtn').addEventListener('click',runAiReflection);$('#openProviderBtn').addEventListener('click',()=>{closeDrawer('insightsDrawer');openSettings()});$('#aiResult').addEventListener('click',event=>{const question=event.target.closest('[data-ai-question]'),link=event.target.closest('[data-ai-link]');if(question){quickCapture(question.dataset.aiQuestion);question.disabled=true;question.textContent='Added'}if(link){const from=link.dataset.from,to=link.dataset.to;if(!nodeById(from)||!nodeById(to))return;mutate(()=>board().edges.push({id:uid('link'),from,to,type:link.dataset.type,label:cleanText(link.dataset.reason,80),createdAt:now()}));link.disabled=true;link.textContent='Connection added'}});
 $('#importBtn').addEventListener('click',()=>{$('#importDialog').showModal();closePopover()});$$('[data-import-tab]').forEach(button=>button.addEventListener('click',()=>{$$('[data-import-tab]').forEach(item=>item.classList.toggle('active',item===button));$('#pasteImportPanel').classList.toggle('hidden',button.dataset.importTab!=='paste');$('#fileImportPanel').classList.toggle('hidden',button.dataset.importTab!=='file');runtime.importText=button.dataset.importTab==='paste'?'':runtime.importText}));$('#importFile').addEventListener('change',async event=>{const file=event.target.files?.[0];if(!file)return;if(file.size>2_000_000){toast('That notes file is too large.','error');return}try{let text=await file.text();if(file.name.toLowerCase().endsWith('.json')){const parsed=JSON.parse(text);const nodes=Array.isArray(parsed)?parsed:Array.isArray(parsed.nodes)?parsed.nodes:null;if(!nodes)throw new Error('For a complete backup, use Export & backup → Restore.');text=nodes.map(item=>typeof item==='string'?item:item.text||item.content||'').filter(Boolean).join('\n')}runtime.importText=text;$('#importFileName').textContent=`Ready: ${file.name}`}catch(error){toast(error.message||'The file could not be read.','error')}});$('#importForm').addEventListener('submit',event=>{event.preventDefault();if(event.submitter?.value==='cancel'){closeDialog('importDialog');return}if(importNotes())closeDialog('importDialog')});
 $('#exportBtn').addEventListener('click',()=>{$('#exportDialog').showModal();closePopover()});$$('[data-export]').forEach(button=>button.addEventListener('click',()=>exportData(button.dataset.export)));$('#restoreFile').addEventListener('change',event=>restoreBackup(event.target.files?.[0]));
 $('#settingsBtn').addEventListener('click',openSettings);$('#providerSelect').addEventListener('change',()=>{const value=$('#providerSelect').value;appState.settings.provider=value;updateProviderUI()});$('#themeChoices').addEventListener('click',event=>{const button=event.target.closest('[data-theme]');if(!button)return;appState.settings.theme=button.dataset.theme;applySettings();$$('#themeChoices button').forEach(item=>item.classList.toggle('active',item===button))});$('#settingsForm').addEventListener('submit',event=>{event.preventDefault();if(event.submitter?.value==='cancel'){revertSettingsDraft();closeDialog('settingsDialog');return}appState.settings.reducedMotion=$('#reducedMotion').checked;if(saveProviderSettings()){runtime.settingsBackup=null;applySettings();saveState(true);closeDialog('settingsDialog');toast('Settings saved.')}});$('#settingsDialog').addEventListener('close',revertSettingsDraft);$('#testProviderBtn').addEventListener('click',testProvider);$('#forgetKeysBtn').addEventListener('click',()=>{['venice','openai','custom'].forEach(provider=>storeApiKey(provider,'',false));$('#apiKeyInput').value='';$('#rememberKey').checked=false;toast('Saved API keys forgotten.')});
 $('#shortcutsBtn').addEventListener('click',()=>{$('#shortcutsDialog').showModal();closePopover()});$('#aboutBtn').addEventListener('click',()=>{$('#aboutDialog').showModal();closePopover()});$$('[data-dialog-close]').forEach(button=>button.addEventListener('click',()=>closeDialog(button.dataset.dialogClose)));
 $('#wallets').addEventListener('click',async event=>{const button=event.target.closest('[data-wallet]');if(!button)return;try{await navigator.clipboard.writeText(button.dataset.wallet);toast('Address copied.')}catch{toast('Copy was blocked.','error')}});
 $('#undoBtn').addEventListener('click',undo);$('#redoBtn').addEventListener('click',redo);window.addEventListener('resize',()=>{updateSelection();renderMinimap()});document.addEventListener('keydown',handleKeys);document.addEventListener('keyup',event=>{if(event.code==='Space'&&runtime.spaceHeld){runtime.spaceHeld=false;setTool(runtime.toolBeforeSpace||'select');runtime.toolBeforeSpace=null}});
}
function updateThoughtCount(){$('#thoughtCount').textContent=$('#thoughtText').value.length}
function handleKeys(event){
  if(event.isComposing)return;
  const key=event.key,lower=key.toLowerCase(),el=event.target,mod=event.ctrlKey||event.metaKey;
  const typing=el.matches('input,textarea,select')||el.isContentEditable;
  if($('#journeyDialog').open){
    if(['ArrowRight','PageDown',' '].includes(key)){event.preventDefault();navigateJourney(1)}
    else if(['ArrowLeft','PageUp'].includes(key)){event.preventDefault();navigateJourney(-1)}
    else if(key==='Home'){event.preventDefault();runtime.journeyIndex=0;renderJourneyStep()}
    else if(key==='End'){event.preventDefault();runtime.journeyIndex=Math.max(0,journeyNodes().length-1);renderJourneyStep()}
    return;
  }
  if($('#evolutionDialog').open){
    if(key==='ArrowRight'){event.preventDefault();stepEvolution(1)}
    else if(key==='ArrowLeft'){event.preventDefault();stepEvolution(-1)}
    else if(key===' '){event.preventDefault();toggleEvolutionPlay()}
    return;
  }
  if($('dialog[open]')){
    if(mod&&key==='Enter'&&$('#thoughtDialog').open){event.preventDefault();$('#thoughtForm').requestSubmit($('#saveThoughtBtn'))}
    return;
  }
  if(key==='Escape'){
    if($('.drawer[aria-hidden=false]')){closeAllDrawers();return}
    if(!$('#moreMenu').classList.contains('hidden')){closePopover();return}
    if(!$('#kindChoices').classList.contains('hidden')){toggleKinds(false);return}
    if(!$('#searchPanel').classList.contains('hidden')){closeSearch();return}
    if(runtime.branchFrom){cancelBranch();updateSelection();el.blur();return}
    if(typing){el.blur();return}
    if(runtime.focusRoot)exitFocus();
    cancelConnection();clearSelection();return;
  }
  if(typing){
    if(el.id==='searchInput'){
      if(key==='ArrowDown'||key==='ArrowUp'){
        event.preventDefault();runtime.searchIndex+=key==='ArrowDown'?1:-1;
        updateSearchResults();$('.search-result.active')?.scrollIntoView({block:'nearest'});
      }
      if(key==='Enter'){
        const active=$('.search-result.active');
        if(active){event.preventDefault();focusNode(active.dataset.searchNode)}
      }
    }
    return;
  }
  if($('.drawer[aria-hidden=false]')||event.altKey)return;
  if(mod){
    if(lower==='z'){event.preventDefault();event.shiftKey?redo():undo()}
    if(lower==='y'){event.preventDefault();redo()}
    return;
  }
  if(el.matches('button,a')&&['Enter',' '].includes(key))return;
  if(key==='/'){event.preventDefault();openSearch()}
  else if(lower==='q'){event.preventDefault();$('#quickCaptureInput').focus()}
  else if(lower==='n')openThought();
  else if(lower==='o')showView(runtime.view==='canvas'?'outline':'canvas');
  else if(lower==='j')openJourneyEditor();
  else if(lower==='t')openEvolution();
  else if(runtime.view==='outline')return;
  else if(key==='Enter'&&el.matches('[data-node-id]')){
    if(runtime.tool==='connect')chooseConnectionTarget(el.dataset.nodeId);
    else openThought(el.dataset.nodeId);
  }
  else if(key==='Enter'&&el.matches('[data-edge-id]'))editConnection(el.dataset.edgeId);
  else if(key==='Enter'&&el.matches('.frame-head'))openFrame(el.closest('[data-frame-id]').dataset.frameId);
  else if(lower==='b'){event.preventDefault();branchFrom(el.closest('[data-node-id]')?.dataset.nodeId||runtime.selectedNode)}
  else if(lower==='a')openFrame();
  else if(lower==='f'){
    if(event.shiftKey)exitFocus();
    else if(runtime.selectedNode)focusThread(runtime.selectedNode);
    else toast('Select a thought before opening Thread Lens.');
  }
  else if(lower==='v')cancelConnection();
  else if(lower==='h'){cancelConnection();setTool('pan')}
  else if(lower==='c')$('#connectTool').click();
  else if(key==='0')fitToView();
  else if(key==='+'||key==='=')setZoom(board().view.zoom*1.15);
  else if(key==='-')setZoom(board().view.zoom/1.15);
  else if(key==='Delete'||key==='Backspace')deleteSelection();
  else if(event.code==='Space'&&!runtime.spaceHeld){
    event.preventDefault();runtime.spaceHeld=true;runtime.toolBeforeSpace=runtime.tool;setTool('pan');
  }
}

function init(){
  storage=probeStorage();
  migrateLegacyKey();
  appState=loadState();
  applySettings();
  $('#wallets').innerHTML=WALLETS.map(([name,address])=>`<div class="wallet"><strong>${name}</strong><code>${address}</code><button data-wallet="${address}" type="button">Copy</button></div>`).join('');
  $('#templateGrid').innerHTML=TEMPLATES.map(t=>`<button class="template-card" data-template="${t.id}" type="button">${coverArt(t.nodes[0][6]||({project:'river',decision:'night',reflection:'dawn'})[t.id])}<strong>${esc(t.title)}</strong><span>${esc(t.description)}</span></button>`).join('');
  bind();
  bindWorkspace();
  setCaptureKind('auto');
  if(runtime.firstRun){
    applyTemplate('kyoto',{welcome:true});
    try{storage?.setItem(ONBOARD_KEY,'1')}catch{}
  }else{
    renderAll();
    if(canvasBox().phone){runtime.fitOnCanvas=true;showView('outline')}
    saveState(true);
  }
  if(storageMode!=='local')setTimeout(()=>toast('Persistent storage is unavailable. Export backups before closing.'),500);
}
document.addEventListener('DOMContentLoaded',init);
