
  'use strict';
  const $=id=>document.getElementById(id);
  const textbookUrl = 'https://jc.pep.com.cn/?filed=高中&subject=物理';
  const plot=Array.from({length:401},(_,i)=>(i?'L':'M')+(32+i)+' '+(100-64*Math.cos(Math.PI*i/100)).toFixed(2)).join('');
  $('signal').innerHTML=`<defs><pattern id="mesh" width="25" height="16" patternUnits="userSpaceOnUse" x="32" y="4"><path d="M25 0H0V16" stroke="#93bed7" stroke-width="1" opacity=".24" fill="none"/></pattern></defs><rect x="32" y="20" width="400" height="160" fill="url(#mesh)"/><path d="M32 20V180M32 100H448" fill="none" stroke="#86b6ca" stroke-width="1.2"/><path d="${plot}" stroke="#8ee1d2" stroke-width="3.2" fill="none"/><path d="M232 36V179" stroke-dasharray="5 5" stroke="#e2ba72"/><circle cx="232" cy="36" r="7" stroke="#154568" stroke-width="2" fill="#ffcf8c"/><g fill="#c9e3ed" font-family="Georgia" font-style="italic" font-size="16" text-anchor="middle"><text x="15" y="40">A</text><text x="14" y="168">−A</text><text x="30" y="201">0</text><text x="232" y="201">T</text><text x="432" y="201">2T</text><text x="460" y="105">t</text><text x="32" y="13">x</text></g>`;
  $('experimentGrid').innerHTML=PHYSICS_EXPERIMENTS.map(e=>`<article class="card"><div class="label"><span>${e.section}</span><b>${e.formula}</b></div><h3><a href="${e.href}">${e.title}</a></h3><p>${e.desc}</p><div class="actionrow"><a href="${e.href}">进入实验　→</a><a href="exports/${e.title}-独立离线版.html" target="_blank" rel="noopener">打开离线版 ↗</a></div></article>`).join('');
  function show(){
    const q=$('find').value.replace(/\s/g,''), group=$('series').value;
    const matches=s=>s.replace(/\s/g,'').includes(q);
    const html=PHYSICS_BOOKS.map((b,i)=>{
      if(group!=='all'&&group!==(i<3?'b':'s'))return '';
      const all=matches(b.n+b.topic);
      const rows=b.chapters.map((title,j)=>{
        const extra=i===3&&j===1?PHYSICS_EXPERIMENTS.map(x=>x.title+x.desc).join(''):'';
        if(!all&&!matches(title+extra))return '';
        return `<div class="chapter"><span>${title}</span><small>第 ${b.pages[j]-b.offset} 页</small></div>`;
      }).join('');
      if(!rows)return '';
      return `<article class="book"><div class="label"><span>${b.topic}</span></div><h3>${b.n}</h3><div class="chapters">${rows}</div><div class="resources"><a href="${textbookUrl}" target="_blank" rel="noopener">人教社教材目录 ↗</a></div></article>`;
    }).join('');
    $('bookGrid').innerHTML=html;$('empty').hidden=!!html;
  }
  $('find').oninput=show;$('series').onchange=show;$('clear').onclick=()=>{$('find').value='';$('series').value='all';show()};show();

