const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),target=path.join(root,'ssit/plays.js');
const environment={window:{}};
vm.runInNewContext(fs.readFileSync(target,'utf8'),environment,{filename:target,timeout:3000});
const plays=environment.window.PLAYBOOK_PLAYS||[];
const errors=[],ids=new Set();
let nFrames=0,nPpt=0,nRich=0;
const assert=(ok,msg)=>{if(!ok)errors.push(msg)};
assert(plays.length===18,'SSIT expected 18 tactics');
for(const p of plays){
 assert(!ids.has(p.id),'Duplicate ID '+p.id);ids.add(p.id);
 const snapshot=!!p.steps[0]?.legacy;snapshot?nPpt++:nRich++;
 if(snapshot)assert(p.steps.every(s=>s.legacy&&s.snapshot),'PPT frames must stay snapshots '+p.id);
 const url=p.sourceUrl||'';
 if(url.startsWith('/basketball/')){
  const rel=url.slice('/basketball/'.length);
  const disk=path.join(root,rel.endsWith('/')?rel+'index.html':rel);
  assert(fs.existsSync(disk),'Broken source link '+p.id+' '+rel);
 }
 for(let i=0;i<p.steps.length;i++){
  const st=p.steps[i],label=p.id+' #'+(i+1);nFrames++;
  assert(Array.isArray(st.pos)&&st.pos.length===5,'Five players '+label);
  assert(st.ball>=1&&st.ball<=5,'Holder index '+label);
  if(!Array.isArray(st.pos)||st.pos.length!==5)continue;
  if(snapshot){
   assert(st.ballPosition?.length===2,'Exact PPT ball marker '+label);
   assert(Array.isArray(st.arrows),'Original PPT arrows '+label);
  }
  for(let no=0;no<5;no++){
   const pos=st.pos[no];
   if(!Array.isArray(pos)||pos.length!==2||pos.some(x=>!Number.isFinite(x))){errors.push('Invalid position '+label+' p'+(no+1));continue;}
   const outside=pos[0]<0||pos[0]>500||pos[1]<0||pos[1]>510;
   assert(!outside||st.outside?.includes(no+1),'Out of court without inbound exception '+label+' p'+(no+1));
   assert(pos[0]>=-34&&pos[0]<=500&&pos[1]>=-34&&pos[1]<=510,'SVG clipping risk '+label+' p'+(no+1));
   for(let no2=no+1;no2<5;no2++){
    const b=st.pos[no2];if(!Array.isArray(b)||!b.every(Number.isFinite))continue;
    const d=Math.hypot(pos[0]-b[0],pos[1]-b[1]);
    assert(d>=34,'Player overlap '+label+' p'+(no+1)+'/'+(no2+1)+' d='+d.toFixed(1));
   }
  }
  if(st.ballPosition)assert(st.ballPosition.every(Number.isFinite),'Ball position invalid '+label);
  for(const n of st.screen||[]){
   assert(n>=1&&n<=5,'Invalid screener '+label);
   if(st.screenAt?.[n])assert(st.screenAt[n].every(Number.isFinite),'Invalid screenAt '+label);
  }
  if(st.branch)assert(Number.isInteger(st.branchFrom)&&st.branchFrom<i&&st.branchFrom>=0,'Bad option '+label);
 }
}
for(const p of plays.filter(p=>p.steps[0].legacy)){
 if(['basic','elevator'].includes(p.id))assert(p.steps.every(s=>s.outside?.includes(1)&&s.pos[0][1]<0),'Inbounder outside baseline '+p.id);
 if(p.id==='side-line')assert(p.steps.every(s=>s.outside?.includes(1)&&s.pos[0][0]<0),'Inbounder outside sideline');
}
const corners=[['horn-up-ppt',4,'left'],['horn-up-ppt',5,'right'],['horn-up',2,'left'],['horn-up',3,'right'],['horns-flare',2,'left'],['horns-flare',3,'right'],['horns-pin-down',2,'right'],['horns-pin-down',3,'left'],['post-flare',3,'left'],['horn-down',2,'right'],['horn-down',3,'left'],['fiveout-one',4,'left'],['fiveout-one',5,'right'],['fiveout-two',4,'left'],['fiveout-two',5,'right']];
for(const [id,num,side] of corners){
 const play=plays.find(x=>x.id===id);
 const [x,y]=play.steps[0].pos[num-1];
 assert((side==='left'?x<=30:x>=470)&&y>=25&&y<=130,'Corner must be beyond 3 point line '+id+' '+num+' '+x+','+y);
}
// Preserve the distinct original PPT and detailed HTML versions.
const pptUp=plays.find(p=>p.id==='horn-up-ppt'),htmlUp=plays.find(p=>p.id==='horn-up');
assert(pptUp?.steps.length===2&&pptUp.steps.every(s=>s.legacy&&s.snapshot),'Original PPT Horn UP missing');
assert(htmlUp?.steps.length===7&&htmlUp.steps.every(s=>!s.legacy),'Detailed HTML Horn UP missing');
assert(pptUp?.steps[0].pos[3][0]===28&&pptUp?.steps[0].pos[4][0]===471,'PPT Horn UP original corner players changed');
assert(pptUp?.steps[0].arrows.length===2&&pptUp?.steps[1].arrows.length===4,'PPT Horn UP original arrows changed');
assert(nPpt===10&&nRich===8&&nFrames===93,'Unexpected SSIT library composition');
const zone=plays.find(p=>p.id==='zone-2-3');
assert(zone?.title==='더블 갭 (2-3 존 공략)'&&zone.call==='갭','Double Gap name and court call');
assert(zone?.cat==='지역방어'&&zone.steps.length===23,'Zone read stages');
assert(zone.steps.slice(0,4).map(s=>s.ball).join(',')==='1,1,3,3','Realistic entry ball ownership');
assert(zone.steps[1].motionRoutes[1]&&zone.steps[1].motionRoutes[2]&&zone.steps[2].ballRoute&&zone.steps[3].sourceScreenLines?.map(m=>m.s).join(',')==='2,5','Entry and screens');
assert(zone.steps.every(s=>s.defenders?.length===5&&s.defenders.every(p=>p.length===2&&p.every(Number.isFinite))),'Five defenders');
assert(zone.readOptions?.decision===3&&zone.readOptions.choices.length===5&&zone.readOptions.choices[0].id==='B'&&zone.readOptions.choices[0].primary,'Primary midrange read');
for(const o of zone.readOptions.choices){const st=zone.steps[o.start];assert(st.branch===o.id&&st.branchFrom===3,'Wrong shared branch source '+o.id);}
assert(zone.steps[4].defenders[3][1]>zone.steps[3].defenders[3][1]&&zone.steps[6].ball===4&&zone.steps[6].ballRoute,'A central help');
assert(zone.steps[8].defenders[3].join(',')===zone.steps[3].defenders[3].join(',')&&zone.steps[9].ball===3&&zone.steps[9].actionPaths[0].kind==='shot','B primary midrange');
assert(zone.steps[10].motionRoutes[2]&&zone.steps[11].ball===2&&zone.steps[13].ball===4,'C high-low');
assert(zone.steps[16].pos[4].join(',')===zone.steps[3].pos[4].join(',')&&zone.steps[17].motionRoutes[5]&&zone.steps[18].ball===5,'D delayed 5 release');
assert(zone.steps[20].defenseRoutes[3]&&zone.steps[20].defenders[3].join(',')===zone.steps[3].defenders[3].join(',')&&zone.steps[22].ball===4,'E wing help, pass to 4');
for(let i=1;i<zone.steps.length;i++){const s=zone.steps[i],prev=zone.steps[s.branchFrom??i-1];for(const [n,r] of Object.entries(s.motionRoutes||{})){assert(Math.hypot(...r[0].map((x,k)=>x-prev.pos[n-1][k]))<.05,'Zone route start '+i);assert(Math.hypot(...r.at(-1).map((x,k)=>x-s.pos[n-1][k]))<.05,'Zone route end '+i);}if(s.ballRoute){assert(Math.hypot(...s.ballRoute[0].map((x,k)=>x-prev.ballPosition[k]))<.05,'Zone ball route start '+i);assert(Math.hypot(...s.ballRoute.at(-1).map((x,k)=>x-s.ballPosition[k]))<.05,'Zone ball route end '+i);}}
const hl=plays.find(p=>p.id==='zone-high-low');
assert(hl?.cat==='지역방어'&&hl.steps.length===6,'High-low six stages');
assert(hl.steps.map(s=>s.ball).join(',')==='1,3,3,4,4,5','High-low ball sequence');
assert(hl.steps.every(s=>s.defenders.length===5&&s.pos.every((p,i)=>p.join(',')===hl.steps[0].pos[i].join(','))&&!s.screen.length&&!s.sourceScreenLines?.length),'High-low fixed offense, five defenders, no invented screens');
assert(hl.steps[2].defenders[2][1]>hl.steps[1].defenders[2][1]&&hl.steps[4].defenders[3][0]<hl.steps[3].defenders[3][0],'High-low correct defensive reactions');
assert(hl.steps.every((s,i)=>i===0?s.actionPaths.length===0:s.actionPaths.length===1&&s.actionPaths[0].kind===([1,3,5].includes(i)?'pass':'defense')),'High-low action sequence');
assert(hl.steps[5].ball===5&&!hl.steps[5].shot&&!hl.steps[5].actionPaths.some(a=>a.kind==='shot'),'No invented finish');
const source=fs.readFileSync(path.join(root,'shared/playbook.js'),'utf8');
assert(source.includes('!st.legacy&&!prior.legacy'),'PPT frames should not animate a movement between diagrams');
assert(source.includes('st.ballPosition'),'Independent original PPT ball marks lost');

// Screens that are explicitly specified by the SSIT play definitions must be visible.
// Generic movement diagrams without verified screener roles must NOT gain invented screens.
const requiredSource={
 basic:[2,0,0],elevator:[2,0],"horn-down":[2,0],"spain-pnr":[1,1,0],"horn-zoom":[1,1,0],"side-line":[1,1]
};
let restored=0;
for(const [id,counts] of Object.entries(requiredSource)){
 const p=plays.find(p=>p.id===id);
 counts.forEach((n,i)=>{
  const lines=p.steps[i].sourceScreenLines||[];
  assert(lines.length===n,'Source screen count '+id+'/'+i);
  for(const l of lines){assert(l.from?.length===2&&l.to?.length===2,'Missing source endpoints '+id+'/'+i);if(!l.inferred)restored++;}
 });
}
assert(restored===11,'Expected 11 recovered PPT screen bars');
assert(plays.find(p=>p.id==='horn-zoom').steps[1].sourceScreenLines[0].inferred===true,'DHO inferred contact must be distinguished');
const screenGeometry=fs.readFileSync(path.join(root,'shared/screen-geometry.js'),'utf8');
assert(source.includes('window.PlaybookScreenGeometry?.layoutScreens'),'Visual renderer must use the shared screen layout');
assert(screenGeometry.includes('stage.screenLabels?.[no]'),'Shared geometry must render screen labels');

console.log('SSIT GEOMETRY AUDIT',JSON.stringify({plays:plays.length,originalPpt:nPpt,detailed:nRich,stages:nFrames,issues:errors}));
if(errors.length)process.exit(1);
