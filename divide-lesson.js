function fractionizeText(input){
 const t=String(input).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
 return t.replace(/([−-]?)(\d+)\/(\d+)/g,(_,s,n,d)=>'<span class="fraction-set" dir="ltr" role="math" aria-label="'+(s?'سالب ':'')+n+' على '+d+'">'+(s?'<span class="minus" aria-hidden="true">−</span>':'')+'<span class="fraction" aria-hidden="true"><span>'+n+'</span><span>'+d+'</span></span></span>');
}
document.querySelectorAll('.math, bdi').forEach(e=>{if(e.textContent.includes('/'))e.innerHTML=fractionizeText(e.textContent)});

(()=>{
const $=id=>document.getElementById(id),svg=$('division-line'),ns='http://www.w3.org/2000/svg';const start=24,w=312;let n=4, available=3,placed=0,pid=null,flip=false;
function shape(tag,attrs,label){const node=document.createElementNS(ns,tag);Object.entries(attrs).forEach(([k,v])=>node.setAttribute(k,v));if(label)node.textContent=label;return node}
const base=shape('g',{}), handle=shape('g',{id:'d-handle',tabindex:0,role:'slider','aria-label':'عدد المجموعات','aria-valuemin':0,'aria-orientation':'horizontal'});
handle.append(shape('line',{x1:0,x2:0,y1:19,y2:57}),shape('circle',{cy:83,r:19}),shape('text',{y:88,'text-anchor':'middle'},'↔'));svg.append(base,handle);
function render(){const step=w/n; base.replaceChildren();
 for(let j=0;j<n;j++)base.append(shape('rect',{x:start+j*step,y:21,width:step-3,height:35,rx:5,class:j<placed?'d-used':j<available?'d-ready':'d-none'}));
 for(let j=0;j<=n;j++){const x=start+j*step;
 if(j===0||j===n)base.append(shape('text',{x,y:118,'text-anchor':'middle',class:'d-tick'},j===0?'0':'1'));
 else {base.append(shape('text',{x,y:111,'text-anchor':'middle',class:'d-tick'},String(j)),shape('line',{x1:x-5,x2:x+5,y1:114,y2:114,stroke:'#e4edf9'}),shape('text',{x,y:126,'text-anchor':'middle',class:'d-tick'},String(n)));}
 }
 handle.setAttribute('transform','translate('+(start+placed*step)+' 0)');handle.setAttribute('aria-valuemax',available);handle.setAttribute('aria-valuenow',placed);
 const ready=placed===available; $('d-question').innerHTML=fractionizeText((n===4?'3/4':'1/2')+' ÷ 1/'+n+(ready?' = '+placed:' = ؟'));
 $('d-status').textContent=ready?'وصلت للنهاية: '+placed+' مجموعات من الحجم نفسه. عددها هو خارج القسمة.':'عدّينا '+placed+' مجموعات. ضلّ '+(available-placed)+' لتغطية المنطقة الملوّنة.';
 $('d-less').disabled=placed===0;$('d-more').disabled=ready;
}
const set=v=>{placed=Math.min(available,Math.max(0,v));render()};
const move=e=>{const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());set(Math.round((p.x-start)*n/w))};
handle.onpointerdown=e=>{e.preventDefault();pid=e.pointerId;handle.setPointerCapture(pid);move(e)};
handle.onpointermove=e=>{if(e.pointerId===pid)move(e)};
handle.onpointerup=e=>{if(e.pointerId===pid){move(e);pid=null}};handle.onpointercancel=()=>pid=null;
handle.onkeydown=e=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();set(e.key==='Home'?0:e.key==='End'?available:placed+(e.key==='ArrowRight'?1:-1))}};
function mode(i){n=i;available=i===4?3:4;set(0);$('quarters').setAttribute('aria-pressed',i===4);$('eighths').setAttribute('aria-pressed',i===8)}
$('quarters').onclick=()=>mode(4);$('eighths').onclick=()=>mode(8);$('d-less').onclick=()=>set(placed-1);$('d-more').onclick=()=>set(placed+1);$('d-reset').onclick=()=>set(0);
function inv(){$('d-flip').setAttribute('aria-pressed',flip);$('d-flip').textContent=flip?'ارجع إلى القسمة':'اقلِب المقسوم عليه';$('d-inv').innerHTML=fractionizeText(flip?'3/5 × 10/9 = 2/3':'3/5 ÷ 9/10');$('d-hint').textContent=flip?'بقي 3/5 كما هو، وصرنا نضرب بمقلوب المقسوم عليه.':'لا تقلب الكسر الأول. اضغط لتشوف كتابة العملية كضرب.'}
$('d-flip').onclick=()=>{flip=!flip;inv()};render();inv();
})();
(()=>{
const box=document.getElementById('far-near');if(!box)return;
const $=id=>document.getElementById(id), buttons=[...box.querySelectorAll('button[data-index]')], targets=[[0,3],[1,2]];let phase=0, chosen=[];
function state(text){$('far-status').textContent=text}
function repaint(){buttons.forEach((b,i)=>{const used=(phase>=1&&targets[0].includes(i))||(phase>=2&&targets[1].includes(i));b.disabled=used;b.setAttribute('aria-pressed',chosen.includes(i));b.dataset.mark=used?(targets[0].includes(i)?'outside':'inside'):'';});
$('far-prompt').textContent=phase===0?'بلّش بالبسط: اضغط العددين البعيدين عن الخط العريض.':phase===1?'هلأ المقام: اضغط العددين الأقرب للخط العريض.':'ركّبت الجواب! ١٨ على ١٢ تختصر لـ٣ على ٢.';
$('far-result').innerHTML=phase===0?'':phase===1?fractionizeText('18/؟').replace('18/؟','<span class="fraction"><span>18</span><span>؟</span></span>'):fractionizeText('18/12 = 3/2');}
buttons.forEach((b,i)=>b.onclick=()=>{if(phase>=2)return;if(!targets[phase].includes(i)){state(phase===0?'هاد العدد قريب من الخط العريض. اختَر العدد اللي عالطرف.':'اختَر العدد الملاصق للخط العريض.');return}
if(chosen.includes(i)){chosen=chosen.filter(v=>v!==i);state('');repaint();return}chosen.push(i);if(chosen.length===2){phase++;chosen=[];state(phase===1?'صح! ٢ × ٩ = ١٨ في البسط.':'صح! ٣ × ٤ = ١٢ في المقام.');repaint();return}state('اختَر العدد الثاني من نفس الزوج.');repaint()});
$('far-reset').onclick=()=>{phase=0;chosen=[];state('');repaint()};repaint();
})();
(()=>{
const by=s=>document.getElementById(s), host=by('graded'), total=by('graded-total'); if(!host)return;
const data=[["رتّب الخطوات","order","3/5 ÷ 9/10",["اترك الكسر الأول كما هو.","حوّل القسمة إلى ضرب واقلب الكسر الثاني.","اضرب واختصر لتحصل على 2/3."],[2,0,1],"المقلوب يُستعمل للمقسوم عليه فقط."],["رتّب الخطوات","order","1 + (3/4 − 1/4) ÷ 1/4",["احسب ما داخل القوس: 1/2.","احسب القسمة لتحصل على 2.","أضف 1، فالناتج 3."],[1,2,0],"الأقواس أولاً، والقسمة قبل الجمع."],["اكتب الناتج","write","2/3 ÷ 4/9","3/2","اضرب 2/3 في 9/4."],["اكتب الناتج","write","−5/6 ÷ 4/3","−5/8","اقلب 4/3 إلى 3/4 وحدّد الإشارة."],["اكتب الناتج","write","3/5 ÷ 1/2","6/5","المقسوم عليه نصف؛ اضرب في ٢."],["اكتب الناتج","write","4 ÷ 0.4","10","0.4 يساوي 2/5؛ مقلوبه 5/2."],["اكتب الناتج","write","3 ÷ 4","3/4","فيك تعطي القيمة التامة ككسر أو كعدد عشري منتهٍ."],["اكتب الناتج","write","1 + 3/4 ÷ 1/2","5/2","احسب خارج القسمة قبل إضافة الواحد."],["اكتب الناتج","write","ما مقلوب −3/7؟","−7/3","حافظ على السالب وبدّل البسط والمقام."],["اختَر الإشارة أو الصيغة","choice","(−3/7) ÷ (−1/2)",["سالب","موجب","صفر"],1,"الإشارتان متماثلتان والعددان غير صفر."],["اختَر الإشارة أو الصيغة","choice","5 ÷ 0",["صفر","5","غير معرّف"],2,"ما في عدد ضربه بصفر بيعطي خمسة."],["اختَر الإشارة أو الصيغة","choice","قرّب 2/3 إلى منزلتين عشريتين",["0.67","0.66","0.70"],0,"الرقم الثالث بعد الفاصلة ٦؛ زيد الرقم التاني واحد."],["اكتشف الغلط","choice","2/3 ÷ 4/5 = 3/2 × 4/5",["لازم نقلب المقسوم عليه، مو المقسوم.","لازم نقلب الكسرين.","التحويل صحيح."],0,"نترك 2/3 ونضربه في 5/4."],["اكتشف الغلط","choice","كتب طالب: القيمة التامة لـ 1/6 تساوي 0.17",["0.17 قيمة تامة.","0.17 تقريب، والكسر 1/6 قيمة تامة.","ما فينا نقرّب 1/6."],1,"قبل التقريب القيمة العشرية دورية."],["اكتشف الغلط","choice","1 + 1/2 ÷ 1/4 = (1 + 1/2) ÷ 1/4",["الأقواس كانت بالمطلوب من البداية.","لازم نجمع قبل القسمة.","لازم نقسم 1/2 على 1/4 أولاً."],2,"ما في أقواس بالمطلوب. خارج القسمة ٢، وبعده نضيف ١."]];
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
  const box=el('fieldset','','extra-exercise'),leg=el('legend','تمرين '+(i+1)),expr=el('p','','math practice-prompt'),control=el('div','','row'),msg=el('p','','practice-status');msg.setAttribute('role','status');expr.dir=kind==='choice'&&q.startsWith('حلّل')?'rtl':'ltr';html(expr,q);box.append(leg,expr,control,msg);section.append(box);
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