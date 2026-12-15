const cases=[
 {x:'1/2 + 1/3',end:'3/6 + 2/6 = 5/6',intro:'الشريطان نفس الطول، بس أجزاؤهما مو بنفس الحجم.',msg:'النصف صار 3 من 6، والثلث 2 من 6. الكمية المظلّلة نفسها، بس هلق القطع بنفس الحجم.',a:[1,2],b:[1,3],l:6},
 {x:'−3/4 + 1/4',end:'−2/4 = −1/2',intro:'ابدأ عند ثلاثة أرباع يسار الصفر. بأي اتجاه رح تتحرّك؟',msg:'أضفنا ربعاً موجباً، فتحركنا خطوة يميناً من −3/4 إلى −2/4. بعد الاختزال: −1/2.',start:-.75,finish:-.5,s:'−3/4',f:'−2/4'},
 {x:'1/2 − (−1/4)',end:'1/2 + 1/4 = 3/4',intro:'طرح عدد سالب يعني جمع مقابله. بأي اتجاه رح تتحرّك؟',msg:'طرح −1/4 يعني جمع +1/4. نتحرك يميناً من 1/2 إلى 3/4.',start:.5,finish:.75,s:'1/2',f:'3/4'}
];
const quiz=[
 {eq:'2/3 + 1/6',options:['3/9','5/6','3/6'],key:1,why:['هون جمعت المقامين. المقام المشترك هون 6 وما بيتجمع.','صح. ثلثين يساووا 4/6. زيد عليهم 1/6 لتحصل على 5/6.','لما توحّد المقام، لازم تغيّر البسط كمان: 2/3 تساوي 4/6.']},
 {eq:'−3/5 + 1/5',options:['2/5','−4/5','−2/5'],key:2,why:['بعد التحرك خطوة يمين من −3 بتبقى يسار الصفر.','أضفت عدداً موجباً. يعني تتحرّك يمين، مو يسار.','صح. −3 + 1 = −2 والمقام المشترك 5.']},
 {eq:'1/3 − (−1/6)',options:['1/2','1/6','2/9'],key:0,why:['صح. طرح السالب صار جمعاً: 2/6 + 1/6 = 3/6 = 1/2.','انتبه: طرحت عدداً سالباً، يعني هون بتجمع +1/6.','حوّل العملية لجمع، ووحّد المقام إلى 6. لا تجمع المقامات.']},
 {eq:'−2/3 + 1/4',options:['−1/7','−5/12','5/12'],key:1,why:['ما منجمع المقامين. أصغر مقام مشترك لـ3 و4 هو 12.','صح. −2/3 = −8/12 و1/4 = 3/12، فالناتج −5/12.','الناتج سالب لأن مقدار 2/3 أكبر من 1/4.']}
];
const $=id=>document.getElementById(id);let active=0,on=true,phase=0;
function bar(label,n,d,kind,second=0){
 const cells=Array.from({length:d},(_,i)=>'<i class="'+(i<n?kind:i<n+second?'b':'')+'"></i>').join('');
 return '<div class="barrow"><small class="math">'+label+'</small><div class="bar" style="grid-template-columns:repeat('+d+',1fr)" aria-hidden="true">'+cells+'</div></div>';
}
function wedge(i,n,r=55){
 const a=i*2*Math.PI/n,b=(i+1)*2*Math.PI/n,p=(t)=>[70+r*Math.sin(t),70-r*Math.cos(t)];
 const [x,y]=p(a),[u,v]=p(b);
 return 'M70 70L'+x+' '+y+'A'+r+' '+r+' 0 0 1 '+u+' '+v+'Z';
}
function sector(i,n,kind,attrs=''){
 const c=(i+.5)*2*Math.PI/n;
 const points=[33,46,25].map((r,j)=>[70+r*Math.sin(c+(j-1)*.18),70-r*Math.cos(c+(j-1)*.18)]);
 const actual=kind!=='empty'; const mint=kind==='b';
 const fill=actual?(mint?'#8ce7c4':'#ffbe59'):'#e7eaf4',outer=actual?(mint?'#2b9b82':'#d47628'):'#b6c1db';
 return '<g '+attrs+'><path class="sector-shape" d="'+wedge(i,n,61)+'" fill="'+outer+'" stroke="#1d2852" stroke-width="1.4"/>'+
 '<path class="sector-face" d="'+wedge(i,n)+'" fill="'+fill+'"/>'+(actual?points.map(([x,y],j)=>'<circle cx="'+x+'" cy="'+y+'" r="'+(j===1?2.5:4.4)+'" fill="'+(mint?(j===1?'#1f654c':'#f5f6cb'):'#a83940')+'" opacity=".89"/>').join(''):'')+'</g>';
}
function drawDisc(n, label, section, make, id=''){
 return '<figure class="disc '+section+'" '+(id?'id="'+id+'"':'')+'><svg viewBox="0 0 140 140" aria-label="'+label+'"><circle cx="70" cy="70" r="66" fill="#fbfcff" stroke="#bbc9e1" stroke-width="1.1"/>'+Array.from({length:n},(_,i)=>make(i)).join('')+'</svg><figcaption>'+fractionizeText(label)+'</figcaption></figure>';
}
let moved=[], boardGeneration=0, gesture=null, lastPointer=0;
const allPieces=['a0','a1','a2','b0','b1'];
function drawBoard(){
 const board=$('pizzas'); if(!on){
  board.innerHTML=drawDisc(2,'نصف: 1/2','source a',i=>sector(i,2,i===0?'a':'empty'))+drawDisc(3,'ثلث: 1/3','source b',i=>sector(i,3,i===0?'b':'empty'))+
  drawDisc(6,'صحن الجمع','target',i=>sector(i,6,'empty'),'pizza-target');
  $('lab-status').textContent='البيتزتان نفس الحجم. اضغط «قسّم إلى أسداس» لقصّ الحصتين إلى قطع متساوية.';return}
 function source(tag,total){
  const remaining=allPieces.filter(k=>k[0]===tag&&!moved.includes(k)).length;
  return drawDisc(6,(tag==='a'?'النصف':'الثلث')+' · بقي '+remaining+'/6','source '+tag,i=>{
   const key=tag+i;
   return i<total&&!moved.includes(key)?sector(i,6,tag,'class="slice" role="button" tabindex="0" data-piece="'+key+'" aria-label="انقل قطعة سدس من '+(tag==='a'?'النصف':'الثلث')+'"'):sector(i,6,'empty');
  });
 }
 board.innerHTML=source('a',3)+source('b',2)+drawDisc(6,'صحن الجمع · '+moved.length+'/6','target',i=>sector(i,6,moved[i]?.[0]??'empty'),'pizza-target');
 const controls=$('move-controls');if(controls){controls.hidden=false;controls.querySelector('[data-move="a"]').disabled=!allPieces.some(k=>k[0]==='a'&&!moved.includes(k));controls.querySelector('[data-move="b"]').disabled=!allPieces.some(k=>k[0]==='b'&&!moved.includes(k));}
 $('lab-status').textContent=moved.length===5?'وصلت القطع الخمس! صار عندك خمسة أسداس من بيتزا كاملة.':'اسحب قطعة ملوّنة على صحن الجمع، أو اضغط عليها لتنقلها. نقلت '+moved.length+' من 5 قطع.';
 $('expr').innerHTML=fractionizeText(moved.length===5?'1/2 + 1/3 = 3/6 + 2/6 = 5/6':'1/2 + 1/3 = 3/6 + 2/6');
}
function cancelGesture(){
 if(gesture){gesture.ghost?.remove();gesture=null}
}
function makeGhost(key,x,y){
 const ghost=document.createElement('div');ghost.className='ghost';
 ghost.innerHTML='<svg viewBox="59 3 76 76" aria-hidden="true">'+sector(0,6,key[0])+'</svg>';
 document.body.append(ghost);placeGhost(ghost,x,y);return ghost;
}
function placeGhost(g,x,y){g.style.left=x+'px';g.style.top=y+'px';}
function transfer(key,point,ghost,keyboard=false){
 if(moved.includes(key)||!on||active!==0){ghost?.remove();return}
 const from=document.querySelector('[data-piece="'+key+'"]');
 const old=from?.getBoundingClientRect(); const dst=$('pizza-target')?.querySelector('svg')?.getBoundingClientRect();
 if(!dst){ghost?.remove();return}
 const v=boardGeneration,x=point?.x??(old.left+old.width/2),y=point?.y??(old.top+old.height/2);
 const g=ghost??makeGhost(key,x,y);placeGhost(g,x,y);moved.push(key);drawBoard();
 if(keyboard){const next=document.querySelector('.slice')??$('step');next.focus();}
 const theta=((moved.length-.5)*Math.PI)/3,dx=dst.left+dst.width*(.5+.27*Math.sin(theta)),dy=dst.top+dst.height*(.5-.27*Math.cos(theta));
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){g.remove();return}
 const a=g.animate([{left:x+'px',top:y+'px',scale:1,opacity:1},{left:dx+'px',top:dy+'px',scale:.58,opacity:.35}],{duration:320,easing:'cubic-bezier(.2,.7,.2,1)'});
 a.finished.catch(()=>{}).then(()=>{g.remove();if(v===boardGeneration)$('pizza-target')?.animate([{scale:1},{scale:1.045},{scale:1}],{duration:270});});
}
const playboard=$('pizzas');
$('move-controls').addEventListener('click',e=>{const tag=e.target.closest('[data-move]')?.dataset.move;if(!tag)return;const key=allPieces.find(k=>k[0]===tag&&!moved.includes(k));if(key)transfer(key,null,null);});
playboard.addEventListener('pointerdown',e=>{
 const t=e.target.closest('.slice');if(!t||!e.isPrimary||e.button!==0)return;
 e.preventDefault();let key=t.dataset.piece;gesture={key,id:e.pointerId,x:e.clientX,y:e.clientY,ghost:null,drag:false};
 playboard.setPointerCapture(e.pointerId);
});
playboard.addEventListener('pointermove',e=>{
 if(gesture?.id!==e.pointerId)return;
 if(Math.hypot(e.clientX-gesture.x,e.clientY-gesture.y)>8)gesture.drag=true;
 if(gesture.drag){gesture.ghost??=makeGhost(gesture.key,e.clientX,e.clientY);placeGhost(gesture.ghost,e.clientX,e.clientY);const r=$('pizza-target').getBoundingClientRect();$('pizza-target').classList.toggle('over',e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom);}
});
playboard.addEventListener('pointerup',e=>{
 if(gesture?.id!==e.pointerId)return;
 const q=gesture,r=$('pizza-target').getBoundingClientRect();gesture=null;lastPointer=performance.now();$('pizza-target').classList.remove('over');
 if(!q.drag||(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom))transfer(q.key,{x:e.clientX,y:e.clientY},q.ghost);
 else{q.ghost?.remove();$('lab-status').textContent='خلي القطعة جوّا صحن الجمع أو اضغط عليها لتنقلها.';}
});
playboard.addEventListener('pointercancel',()=>{cancelGesture();$('pizza-target')?.classList.remove('over');});
playboard.addEventListener('keydown',e=>{
 const t=e.target.closest('.slice');if(!t||!['Enter',' '].includes(e.key))return;
 e.preventDefault();transfer(t.dataset.piece,null,null,true);
});
playboard.addEventListener('click',e=>{
 const t=e.target.closest('.slice');if(t&&performance.now()-lastPointer>450)transfer(t.dataset.piece,null,null,e.detail===0);
});
function tickFrac(label,x){
 if(!label.includes('/'))return '<text x="'+x+'" y="118">'+label+'</text>';
 const [n,d]=label.split('/');return '<text x="'+x+'" y="105">'+n+'</text><path d="M'+(x-11)+' 110h22" stroke="#193962"/><text x="'+x+'" y="130">'+d+'</text>';
}
const pointLabels=['−1','−3/4','−1/2','−1/4','0','1/4','1/2','3/4','1'];
let pointDrag=null;
function say(v){$('lab-status').innerHTML=fractionizeText(v);}
function renderLine(){
 const c=cases[active], x=(n)=>300+n*256;
 const location=phase===0?300:phase===3?x(c.finish):x(c.start);
 const ticks=pointLabels.map((n,i)=>'<path d="M'+(44+i*64)+' 56v25" stroke="#5874bc" stroke-width="'+(i===4?'3':'1.5')+'"/>'+tickFrac(n,44+i*64)).join('');
 const svg='<div class="line-legend"><span>يسار الصفر · أصغر</span><span>يمين الصفر · أكبر</span></div><svg id="track" viewBox="0 0 600 144" direction="ltr" aria-label="بين كل علامتين ربع"><rect x="15" y="49" width="570" height="39" rx="20" fill="#e4ecff"/><path d="M36 69H564" stroke="#3958a3" stroke-width="2"/><g fill="#193962" text-anchor="middle" font-size="17">'+ticks+'</g>'+
 (phase===3?'<path d="M'+x(c.start)+' 40H'+(x(c.finish)-5)+'m-10 -7l10 7 -10 7" fill="none" stroke="#aa4e20" stroke-width="4"/>':'')+
 '<circle id="walker" class="'+(phase===2?'draggable':'')+'" cx="'+location+'" cy="69" r="13" stroke="white" stroke-width="3" fill="#9e2f61"/><text x="'+location+'" y="26" fill="#6b255e" text-anchor="middle" font-size="19">'+(phase===0?'صفر':phase===3?'وصلت':'البداية')+'</text></svg>';
 const btn=(text,k)=>'<button type="button" data-line="'+k+'">'+fractionizeText(text)+'</button>';
 const p=active===1?'−3/4':'1/2',wrong=active===1?'3/4':'−1/2';
 const condition=active===1?'وأضاف ربعاً موجباً. هل هذا يزيد أم ينقص؟':'طرح −1/4 يعني جمع مقابله +1/4. بأي اتجاه؟';
 const stages=[
  '<p>حدد العدد الأول على الخط. السالب يسار الصفر والموجب يمينه.</p><div class="row">'+btn(p,'start')+btn(wrong,'bad-start')+'</div>',
  '<p>'+fractionizeText(condition)+'</p><div class="row">'+btn('يمين','right')+btn('يسار','wrong-dir')+'</div>',
  '<p>اسحب النقطة البنفسجية للعلامة اللي بعدها مباشرة عاليمين، أو اضغط زر الخطوة.</p>'+btn('حرّك ربعاً يمين','move'),
  '<p>'+fractionizeText(active===1?'وصلنا إلى −2/4. منقسم البسط والمقام على 2، فالناتج −1/2.':'وصلنا إلى 3/4. الناتج بأبسط صورة.')+'</p>'
 ];
 $('line').innerHTML=svg+'<ol class="line-steps">'+['حدّد البداية','اختر الاتجاه','تحرّك ربعاً'].map((label,i)=>'<li '+(Math.min(phase,2)===i?'aria-current="step"':'')+'>'+label+'</li>').join('')+'</ol><div class="line-question">'+stages[phase]+'</div>';
 const messages=['كل مسافة بين علامتين = ربع. وين لازم نوقف أول شي؟','ثبتنا البداية عند '+p+'. فكّر بالاتجاه قبل الحركة.','ربع واحد = مسافة علامة واحدة. حرّك النقطة بإيدك.',c.msg];say(messages[phase]);
}
function stepLine(k){
 if(k==='bad-start')return say('راجع الإشارة. العدد المقابل على الجهة الثانية من الصفر مو نفس القيمة.');
 if(k==='wrong-dir')return say('اليسار ينقص القيمة. إضافة ربع موجب بتمشّيك يمين.');
 if(phase===0&&k==='start')phase=1;
 else if(phase===1&&k==='right')phase=2;
 else if(phase===2&&k==='move')phase=3;
 else return;
 render();$('line').querySelector('button')?.focus({preventScroll:true});
}
$('line').addEventListener('click',e=>{const b=e.target.closest('[data-line]');if(b)stepLine(b.dataset.line);});
$('line').addEventListener('pointerdown',e=>{
 if(phase!==2||e.target.id!=='walker'||!e.isPrimary||e.button!==0)return;
 const track=$('track');e.preventDefault();pointDrag={id:e.pointerId,rect:track.getBoundingClientRect(),w:e.target,start:e.target.getAttribute('cx')};track.setPointerCapture(e.pointerId);
});
const trackX=(e,r)=>600*(e.clientX-r.left)/r.width;
$('line').addEventListener('pointermove',e=>{const p=pointDrag;if(p?.id===e.pointerId)p.w.setAttribute('cx',String(Math.max(44,Math.min(556,trackX(e,p.rect)))));});
$('line').addEventListener('pointerup',e=>{
 const p=pointDrag;if(p?.id!==e.pointerId)return;pointDrag=null;
 if(Math.abs(trackX(e,p.rect)-(300+cases[active].finish*256))<=27){stepLine('move');return}
 p.w.setAttribute('cx',p.start);say('جرّب من جديد: المقصود أول علامة يمين نقطة البداية.');
});
$('line').addEventListener('pointercancel',()=>{if(pointDrag){pointDrag.w.setAttribute('cx',pointDrag.start);pointDrag=null;}});
function render(){
 const c=cases[active];$('expr').innerHTML=fractionizeText(!c.a&&phase===3?c.x+' = '+c.end:c.x);
 $('pizzas').hidden=!c.a;$('move-controls').hidden=!c.a;$('line').hidden=!!c.a;$('bars').hidden=true;
 $('lab').querySelector('h2').textContent=c.a?'حرّك قطع البيتزا بإيدك':'امشِ على مستقيم الأعداد';
 $('scene-help').textContent=c.a?'بلّش بالسحب فوراً: خذ قطعة من البيتزتين للصحن المنقّط. كل بيتزا مقسّمة لست قطع متساوية.':'حدّد البداية، اختر الاتجاه، وبعدين حرّك النقطة مقدار ربع واحد.';
 $('step').textContent=c.a?'صفّر صحن الجمع':'أعد تجربة مستقيم الأعداد';
 if(c.a){$('line').replaceChildren();drawBoard();}else{$('pizzas').replaceChildren();renderLine();}
}
document.querySelectorAll('[data-case]').forEach(b=>b.addEventListener('click',()=>{active=Number(b.dataset.case);on=false;moved=[];boardGeneration++;cancelGesture();document.querySelectorAll('[data-case]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));render();}));
$('step').addEventListener('click',()=>{on=true;phase=0;moved=[];boardGeneration++;cancelGesture();render();});render();
let answers=Array(quiz.length).fill(-1);
const resetButtons=()=>{document.querySelectorAll('[data-answer]').forEach(x=>x.setAttribute('aria-pressed','false'));document.querySelectorAll('.q .feedback').forEach(x=>{x.textContent='';delete x.dataset.state;});};
function score(){const n=answers.reduce((s,a,i)=>s+Number(a===quiz[i].key),0);$('score').textContent='الصحيح الآن: '+n+' من '+quiz.length+'.';}
quiz.forEach((q,i)=>{const card=document.createElement('div');card.className='q';card.innerHTML='<h3><span class="math">'+fractionizeText(q.eq)+'</span></h3><div class="row" role="group" aria-label="خيارات السؤال '+(i+1)+'">'+q.options.map((a,j)=>'<button type="button" data-answer aria-pressed="false">'+fractionizeText(a)+'</button>').join('')+'</div><p class="feedback" aria-live="polite"></p>';
const choices=card.querySelectorAll('button'), fb=card.querySelector('.feedback');choices.forEach((b,j)=>b.addEventListener('click',()=>{answers[i]=j;choices.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));fb.dataset.state=j===q.key?'correct':'wrong';fb.innerHTML=fractionizeText(q.why[j]);score();}));$('quiz').append(card);});
$('reset').addEventListener('click',()=>{answers.fill(-1);resetButtons();score();$('quiz').querySelector('button').focus();});

(()=>{
const by=s=>document.getElementById(s), host=by('graded'), total=by('graded-total'); if(!host)return;
const data=[["رتّب الخطوات","order","3/8 − 1/6",["حدّد أصغر مضاعف مشترك لـ٨ و٦: العدد ٢٤.","حوّل إلى 9/24 و4/24.","اطرح البسطين: 5/24."],[2,0,1],"المقام المشترك لازم يقبل القسمة على ٨ و٦."],["اكتب الناتج","write","2/5 − 3/4 − 2/5","−3/4","جمّع العددين المتعاكسين مع الحفاظ على إشارة كل حد."],["اكتب الناتج","write","−3/4 + 0.5","−1/4","حوّل 0.5 إلى 1/2، ثم وحّد المقام على ٤."],["اكتب الناتج","write","2 − 3/5","7/5","العدد الصحيح ٢ هو 10/5 بعد توحيد المقام."],["اكتب الناتج","write","1/2 − (1/3 + 1/6)","0","احسب داخل القوس أولاً، أو اطرح كل حد في القوس."],["اكتب الناتج","write","1/4 − 1/6 + 2/9","11/36","المضاعف المشترك الأصغر لـ٤ و٦ و٩ هو ٣٦."],["اكتب الناتج","write","وعاء سعته لتر ونصف. فيه 2/5 لتر ماء و1/4 لتر عصير. كم لتر بقي؟","17/20","حوّل لتر ونصف إلى 3/2، ثم اطرح الكميتين."]];
const solved=new Set(), clean=t=>t.trim().replace(/[−–]/g,'-').replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)-(c<='٩'?1632:1776))).replace(/[٫,]/g,'.').replace(/\s+/g,'').replace(/^\+/,'').toLowerCase();
function number(s){const t=clean(s);if(/^[+-]?\d+\/[+-]?\d+$/.test(t)){const [a,b]=t.split('/').map(Number); return b?a/b:NaN}if(/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(t))return Number(t);return NaN}
function html(node,t){node.innerHTML=fractionizeText(t)}
function el(tag,t,cls){const e=document.createElement(tag);if(t)e.textContent=t;if(cls)e.className=cls;return e}
function btn(t,f){const e=el('button',t);e.type='button';e.onclick=f;return e}
function show(){total.textContent='تم حل '+solved.size+' من '+data.length+' تمرين.'}
function render(){
 host.replaceChildren();let section,last='';
 data.forEach((d,i)=>{
  const [group,kind,q,o,key,hint]=d;
  if(group!==last){last=group;section=el('div','','practice-group');section.append(el('h3',group));host.append(section)}
  const box=el('fieldset','','extra-exercise'),leg=el('legend','تمرين '+(i+1)),expr=el('p','','math practice-prompt'),control=el('div','','row'),msg=el('p','','practice-status');msg.setAttribute('role','status');expr.dir=/^[\u0600-\u06ff]/.test(q)?'rtl':'ltr';html(expr,q);box.append(leg,expr,control,msg);section.append(box);
  function feedback(ok,extra){if(ok)solved.add(i);else solved.delete(i);html(msg,(ok?'صح! ': 'مو هيك بعد. ')+extra);msg.dataset.verdict=ok?'good':'retry';show()}
  if(kind==='choice')o.forEach((val,k)=>{const b=btn(val,()=>{[...control.children].forEach(n=>n.removeAttribute('aria-pressed'));b.setAttribute('aria-pressed','true');feedback(k===key,k===key?hint:'شوف التلميح وجرّب من جديد.')});b.setAttribute('aria-pressed','false');control.append(b)});
  if(kind==='write'||kind==='algebra'){
   const form=el('form'), inp=el('input'), go=el('button','تحقّق');inp.setAttribute('aria-label','إجابة تمرين '+(i+1));inp.autocomplete='off';inp.dir='ltr';inp.placeholder=kind==='algebra'?'مثال: 3x':'مثال: 3/4';go.type='submit';form.append(inp,go);control.append(form);
   form.onsubmit=e=>{e.preventDefault();if(!inp.value.trim()){msg.textContent='اكتب إجابتك أولاً.';return}const v=number(inp.value);const ok=kind==='algebra'?clean(inp.value).replace(/[×*]/g,'')===clean(o):Number.isFinite(v)&&Math.abs(v-number(o))<1e-10;feedback(ok,ok?hint:'راجع الإشارة أو طريقة الاختصار؛ الكسور المكافئة بتنقبل.')};
  }
  if(kind==='order'){
   let picked=[];let bts=[];
   const reset=()=>{picked=[];bts.forEach(b=>b.disabled=false);msg.textContent='اختَر أول خطوة.';delete msg.dataset.verdict};
   bts=key.map(k=>{const b=btn('',()=>{if(picked.length===3)return;picked.push(k);b.disabled=true;if(picked.length===3){const ok=picked.every((v,j)=>v===j);feedback(ok,ok?'رتّبت الخطوات صح.':'اضغط «أعد الترتيب» وابدأ من أول خطوة.')}else msg.textContent='اخترت '+picked.length+' من 3 خطوات.'});html(b,o[k]);control.append(b);return b});
   control.append(btn('أعد الترتيب',()=>{solved.delete(i);reset();show()}));
  }
  const tips=el('details'), summary=el('summary','تلميح'), body=el('p');html(body,hint);tips.append(summary,body);box.append(tips);
 });show();
}
by('graded-reset').onclick=()=>{solved.clear();render()};render();
})();
