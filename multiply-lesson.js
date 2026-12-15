function fractionizeText(input){
 const t=String(input).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
 return t.replace(/([−-]?)(\d+)\/(\d+)/g,(_,s,n,d)=>'<span class="fraction-set" dir="ltr" role="math" aria-label="'+(s?'سالب ':'')+n+' على '+d+'">'+(s?'<span class="minus" aria-hidden="true">−</span>':'')+'<span class="fraction" aria-hidden="true"><span>'+n+'</span><span>'+d+'</span></span></span>');
}
document.querySelectorAll('.math, bdi').forEach(e=>{if(e.textContent.includes('/'))e.innerHTML=fractionizeText(e.textContent)});

(()=>{
const $=id=>document.getElementById(id), ns='http://www.w3.org/2000/svg', svg=$('grid'), x0=42,y0=28,step=59;
let x=1,y=1, a=false,b=false,last=null, solved=false;
function el(tag,attrs,text){const n=document.createElementNS(ns,tag);Object.entries(attrs).forEach(([k,v])=>n.setAttribute(k,v));if(text)n.textContent=text;return n}
const cells=[]; for(let j=0;j<4;j++)for(let i=0;i<3;i++){let n=el('rect',{x:x0+i*step,y:y0+j*step,width:step-4,height:step-4,rx:9});cells.push([n,i,j]);svg.append(n)}
const handles={}; for(const axis of ['x','y']){
 const horizontal=axis==='x', h=el('g',{tabindex:0,role:'slider','aria-label':horizontal?'عدد الأعمدة':'عدد الصفوف','aria-valuemin':0,'aria-valuemax':horizontal?3:4,'aria-orientation':horizontal?'horizontal':'vertical',class:'m-handle','data-axis':axis});
 h.append(el('line',{x1:0,y1:0,x2:horizontal?0:-200,y2:horizontal?-247:0,class:'m-guide'}),el('circle',{r:21}),el('text',{'text-anchor':'middle',dy:5},horizontal?'↔':'↕')); handles[axis]=h;svg.append(h);
 const move=e=>{const pt=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());set(axis,Math.round((horizontal?pt.x-x0:pt.y-y0)/step));};
 h.onpointerdown=e=>{e.preventDefault();h.setPointerCapture(e.pointerId);last=e.pointerId;move(e)};
 h.onpointermove=e=>{if(last===e.pointerId)move(e)};
 h.onpointerup=e=>{if(last===e.pointerId){move(e);last=null}};
 h.onpointercancel=()=>{last=null};
 h.onkeydown=e=>{const v=horizontal?x:y;const off=['ArrowRight','ArrowDown'].includes(e.key)?1:['ArrowLeft','ArrowUp'].includes(e.key)?-1:0;
 if(off||e.key==='Home'||e.key==='End'){e.preventDefault();set(axis,e.key==='Home'?0:e.key==='End'?(horizontal?3:4):v+off)}};
}
function set(axis,n){if(axis==='x')x=Math.min(3,Math.max(0,n));else y=Math.min(4,Math.max(0,n));solved=false;$('hint').textContent='';render()}
function render(){cells.forEach(([n,i,j])=>n.setAttribute('class',i<x&&j<y?'both':i<x?'only-x':j<y?'only-y':'empty'));handles.x.setAttribute('transform','translate('+(x0+x*step)+' 282)');handles.y.setAttribute('transform','translate(262 '+(y0+y*step)+')');handles.x.setAttribute('aria-valuenow',x);handles.y.setAttribute('aria-valuenow',y);
 $('selection').innerHTML='الأعمدة: '+fractionizeText(x+'/3')+' · الصفوف: '+fractionizeText(y+'/4');
 $('progress').textContent='الخانات المشتركة: '+(x*y)+' من 12.';
 $('product').innerHTML=fractionizeText(x+'/3 × '+y+'/4'+(solved?' = 6/12 = 1/2':' = ؟'));
}
for(const axis of ['x','y'])for(const [k,d] of [['inc',1],['dec',-1]])$(k+'-'+axis).onclick=()=>set(axis,(axis==='x'?x:y)+d);
$('clear').onclick=()=>{set('x',1);set('y',1)};
$('check').onclick=()=>{solved=x===2&&y===3;render();$('hint').textContent=solved?'تمام! ست خانات بنفسجية من أصل اثنتي عشرة. اقسم البسط والمقام على 6 لتحصل على النصف.':x!==2?'اضبط المقبض الأخضر على عمودين.':'اضبط المقبض البرتقالي على ثلاثة صفوف.'};
function signs(){const neg=a!==b;$('signed').innerHTML=fractionizeText('('+(a?'−':'')+'2/3) × ('+(b?'−':'')+'3/4) = '+(neg?'−':'')+'1/2');
 $('sign-rule').textContent=neg?'الإشارتان مختلفتان، فالجداء سالب.':'الإشارتان متماثلتان، فالجداء موجب.';
 for(const [id,v,t] of [['sign-a',a,'الأول'],['sign-b',b,'الثاني']]){$(id).setAttribute('aria-pressed',v);$(id).textContent='العامل '+t+': '+(v?'سالب':'موجب')} }
$('sign-a').onclick=()=>{a=!a;signs()};$('sign-b').onclick=()=>{b=!b;signs()};
const qs=[['3/4 × 1/2',['3/8','4/6','3/4'],0,'اضرب 3 في 1، و4 في 2. نحن لا نجمع البسطين والمقامين.'],['−2/3 × 3/5',['2/5','−2/5','−6/5'],1,'عامل واحد سالب، وبالقيمة المطلقة 6/15 تختصر إلى 2/5.'],['−2/7 × 0 × −3/5',['6/35','−6/35','0'],2,'وجود عامل صفر يجعل الجداء صفراً.']];
const answers=new Map();
function score(){$('m-score').textContent='الصحيح الآن: '+Array.from(answers).filter(([i,k])=>qs[i][2]===k).length+' من 3.'}
function quiz(){const host=$('m-quiz');host.replaceChildren();qs.forEach(([eq,opts,correct,note],i)=>{const box=document.createElement('fieldset'), legend=document.createElement('legend'), msg=document.createElement('p');legend.dir='ltr';legend.innerHTML=fractionizeText(eq);box.append(legend);msg.setAttribute('role','status');const btns=opts.map((v,k)=>{const n=document.createElement('button');n.dir='ltr';n.innerHTML=fractionizeText(v);n.setAttribute('aria-pressed','false');n.onclick=()=>{answers.set(i,k);btns.forEach((o,j)=>o.setAttribute('aria-pressed',j===k));msg.innerHTML=(k===correct?'صحيح. ':'جرّب مرة ثانية. ')+fractionizeText(note);score()};box.append(n);return n});box.append(msg);host.append(box)});score()}
$('m-reset').onclick=()=>{answers.clear();quiz()};render();signs();quiz();
})();
(()=>{
const by=s=>document.getElementById(s), host=by('graded'), total=by('graded-total'); if(!host)return;
const data=[
 ['رتّب الخطوات','order','8/15 × 9/14', ['حدّد قاسمين مشتركين: ٨ مع ١٤، و٩ مع ١٥.','اقسم الزوج الأول على ٢ والثاني على ٣.','اضرب لتحصل على 12/35.'],[2,0,1],'ابدأ بالاختصار قبل حساب الجداء.'],
 ['رتّب الخطوات','order','−3(2x − 5)', ['اكتب العامل −3 بجانب كل حد.','احسب (−3) × 2x و(−3) × (−5).','اجمع الحدّين فتحصل على −6x + 15.'],[1,2,0],'حدّد الحدّين مع إشاراتهما قبل ضربهما.'],
 ['اكتب الناتج','write','−6 × 5/9','−10/3','اكتب −6 على شكل −6/1.'],
 ['اكتب الناتج','write','−7/12 × 18/5','−21/10','اختصر ١٨ مع ١٢ على ٦.'],
 ['اكتب الناتج','write','(−1.4) × (−0.3)','0.42','الجداء موجب. احسب ١٤ × ٣، ثم ارجع منزلتين عشريتين.'],
 ['اكتب الناتج','write','1/2 × 2/3 × 21','7','احسب ثلثَي ٢١، بعدين خذ نصف الناتج.'],
 ['اكتب الناتج','write','(−8) × 7','−56','احسب ٨ × ٧ ذهنياً، وحدّد الإشارة.'],
 ['اكتب الناتج','algebra','−7 × (−3y)','21y','اضرب المعاملين العدديين، واترك الحرف.'],
 ['اكتب الناتج','algebra','11x − 3x','8x','أخرج x، ثم اطرح المعاملين.'],
 ['اختَر الإشارة أو الصيغة','choice','(−2.2) × 7 × (−5) × (−1)', ['موجب','سالب','صفر'],1,'فيه ٣ عوامل سالبة، وهو عدد فردي.'],
 ['اختَر الإشارة أو الصيغة','choice','(−6) × 0 × (−2)', ['موجب','سالب','صفر'],2,'العامل صفر أهم من عدّ الإشارات.'],
 ['اختَر الإشارة أو الصيغة','choice','حلّل: 12x − 18', ['6(2x + 3)','6(2x − 3)','3(4x − 3)'],1,'جرّب تعيد النشر. لازم تسترجع 12x − 18.'],
 ['اكتشف الغلط','choice','2/5 × 3/4 = 5/9', ['جمع البسطين والمقامين بدل الضرب.','نسي يحوّل العدد الصحيح لكسر.','الجواب صحيح.'],0,'جداء البسطين ٦، وجِداء المقامين ٢٠؛ النتيجة 3/10.'],
 ['اكتشف الغلط','choice','−2(3x − 5) = −6x − 10', ['الضرب لازم يوصل للحدّين، وناتج الحدّ التاني موجب.','النتيجة لازم تكون −6x فقط.','الجواب صحيح.'],0,'ضرب (−2) × (−5) يعطي +10.'],
 ['اكتشف الغلط','choice','3/4 × 2/3 = 3/4 × 4/6 = 1', ['الكسر 4/6 ما بيساوي 2/3.','الكسران متكافئان، بس الناتج الصحيح نصف.','ما بصير نكتب كسر مكافئ قبل الضرب.'],1,'تغيير الشكل ما بيغيّر القيمة. الجداء 12/24 = 1/2.']
];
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