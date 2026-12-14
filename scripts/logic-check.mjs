import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const root=new URL('../',import.meta.url),source=await readFile(new URL('src/app.js',root),'utf8');
const memory=()=>{const data=new Map();return{setItem:(key,value)=>data.set(key,String(value)),getItem:key=>data.get(key)??null,removeItem:key=>data.delete(key)}};
const documentStub={addEventListener(){}};
const expose='\nreturn {freshState,normalizeNode,normalizeFrame,normalizeBoard,normalizeState,parseImportText,tokenize,findSimilarPair,focusNeighborhood,derivedEvolutionEvents,evolutionMoments,evolutionStateAt,safeEndpoint,guessKind,svgLines,fromTemplate,TEMPLATES,layoutByLink,layoutByKind,routeCurve,branchSpot,clearBox,boardMarkdown,calculateGestureView};';
const logic=new Function('document','localStorage','sessionStorage','crypto','CSS',source+expose)(documentStub,memory(),memory(),{randomUUID:()=>`test-${Math.random()}`},{escape:value=>value});
const state=logic.freshState();assert.equal(state.boards.length,1);assert.equal(state.settings.provider,'local');
assert.equal(logic.normalizeNode({content:'Legacy thought',energy:'creative',tags:['Hello'],x:10,y:20}).energy,'violet');
const board=logic.normalizeBoard({title:'Test',createdAt:1000,nodes:[{id:'a',text:'First',x:0,y:0,createdAt:10000},{id:'b',text:'Second',x:10,y:10,createdAt:20000}],edges:[{from:'a',to:'b',createdAt:30000},{from:'b',to:'a'},{from:'a',to:'missing'}],journey:['b','missing','a','b'],activity:[{at:40000,type:'journey',label:'Set the path'}]});assert.equal(board.nodes.length,2);assert.equal(board.edges.length,1);assert.deepEqual(board.journey,['b','a']);
const frame=logic.normalizeFrame({name:'Possibilities',color:'green',x:5,y:6,width:40,height:9000});assert.equal(frame.title,'Possibilities');assert.equal(frame.width,320);assert.equal(frame.height,3000);
const focusNodes=['a','b','c','d'].map(id=>({id})),focusEdges=[{from:'a',to:'b'},{from:'b',to:'c'},{from:'c',to:'d'}];assert.deepEqual([...logic.focusNeighborhood('a',1,focusNodes,focusEdges)].sort(),['a','b']);assert.deepEqual([...logic.focusNeighborhood('a',2,focusNodes,focusEdges)].sort(),['a','b','c']);
const moments=logic.evolutionMoments(board);assert.ok(moments.length>=3);const early=logic.evolutionStateAt(board,15000);assert.deepEqual(early.nodes.map(node=>node.id),['a']);assert.equal(early.edges.length,0);
assert.deepEqual(logic.parseImportText('- First\n- Second\n3. Third'),['First','Second','Third']);
assert.equal(logic.guessKind('What now?'),'question');assert.equal(logic.guessKind('Build the prototype'),'action');assert.equal(logic.guessKind('Blue sky'),'idea');
assert.equal(logic.safeEndpoint('https://example.com/v1/chat/completions'),true);assert.equal(logic.safeEndpoint('http://example.com/api'),false);assert.equal(logic.safeEndpoint('http://127.0.0.1:9000/v1/chat/completions'),true);
const similar=logic.findSimilarPair([{id:'a',text:'design research insight',tags:[]},{id:'b',text:'design research question',tags:[]}],[]);assert.equal(similar.a.id,'a');
const measure={measureText:s=>({width:[...s].length})};
assert.deepEqual(logic.svgLines(measure,'one two three four',7,6),['one two','three','four']);
assert.deepEqual(logic.svgLines(measure,'日本語の長い文字列',4,2),['日本語の','長い文…']);
const pinched=logic.calculateGestureView({x:100,y:50,zoom:1},{x:200,y:150},{x:500,y:350},2,{left:0,top:0});assert.deepEqual(pinched,{x:100,y:50,zoom:2});
const roundTrip=logic.normalizeState(JSON.parse(JSON.stringify(state)));assert.equal(roundTrip.boards[0].id,state.boards[0].id);assert.equal(JSON.stringify(roundTrip).includes('apiKey'),false);
console.log('Logic checks passed: migration, journeys, evolution history, areas, Thread Lens, imports, endpoints, inference, touch zoom, and backup round-trip.');

const kyoto=logic.fromTemplate(logic.TEMPLATES.find(t=>t.id==='kyoto'));
kyoto.nodes.find(n=>n.kind==='action').done=true;
const restored=logic.normalizeBoard(JSON.parse(JSON.stringify(kyoto)));
assert.equal(restored.nodes[0].cover,'dusk');
assert.equal(restored.journey.length,6);
assert.match(logic.boardMarkdown(restored),/- \[x\] Book a machiya/);
assert.match(logic.boardMarkdown(restored),/- \[ \] Pack the film camera/);
assert.equal(logic.normalizeNode({text:'Hello',kind:'note',done:true,cover:'invalid'}).done,false);
assert.equal(logic.normalizeNode({text:'Hello',cover:'invalid'}).cover,'');
assert.equal(logic.guessKind('どこですか？'),'question');
const large=logic.normalizeBoard({nodes:Array.from({length:520},(_,i)=>({id:String(i),text:'N'+i})),edges:[{from:'0',to:'519'}]});
assert.equal(large.nodes.length,520);
assert.equal(large.edges[0].to,'519');
const grouped=logic.normalizeBoard({createdAt:1000,updatedAt:1250,nodes:[{text:'A',createdAt:1100},{text:'B',createdAt:1200}]});
const lastMoment=logic.evolutionMoments(grouped).at(-1);
assert.equal(logic.evolutionStateAt(grouped,lastMoment.at).nodes.length,2);

const boxes=Array.from({length:19},(_,i)=>({id:String(i),x:0,y:0,w:260,h:100+(i*37%240),
  kind:['note','idea','action','question'][i%4],createdAt:i}));
const links=[[0,1],[1,2],[2,3],[3,0],[3,4],[3,5],[2,6],[7,8],[7,9],[7,10],[10,11],[7,12],[7,13],[13,14]]
  .map(([a,b])=>({from:String(a),to:String(b)}));
for(const layout of [logic.layoutByLink(boxes,links),logic.layoutByLink(boxes,links,'2'),logic.layoutByKind(boxes)]){
  assert.equal(layout.size,boxes.length);
  const moved=boxes.map(n=>({...n,...layout.get(n.id)}));
  for(const [i,node] of moved.entries()){
    assert.ok(Number.isFinite(node.x)&&Number.isFinite(node.y));
    assert.ok(logic.clearBox(moved.slice(i+1),node,node.w,node.h),'Arranged cards must not overlap');
  }
}
assert.equal(logic.layoutByLink(boxes,links,'2').get('2').x,0);
const originBox=boxes[0],other={...boxes[1],x:420,y:0},third={...boxes[2],x:-420,y:0};
const spot=logic.branchSpot(originBox,[originBox,other,third],150,false);
assert.equal(spot.x,0);
assert.ok(spot.y>originBox.h);
const path=logic.routeCurve(originBox,other);
assert.equal(path.sx,originBox.x+originBox.w);
assert.ok(path.tx<other.x);
console.log('Workspace checks passed: action status, cover and link retention, SVG wrapping, branches and layout of disconnected and cyclic maps.');
