function fractionizeText(input){
 const t=String(input).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
 return t.replace(/([−-]?)(\d+)\/(\d+)/g,(_,s,n,d)=>'<span class="fraction-set" dir="ltr" role="math" aria-label="'+(s?'سالب ':'')+n+' على '+d+'">'+(s?'<span class="minus" aria-hidden="true">−</span>':'')+'<span class="fraction" aria-hidden="true"><span>'+n+'</span><span>'+d+'</span></span></span>');
}
document.querySelectorAll('.math, bdi').forEach(e=>{if(e.textContent.includes('/'))e.innerHTML=fractionizeText(e.textContent)});

