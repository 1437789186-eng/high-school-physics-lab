function mountLab(mode,initial={},standalone=false){
  function physicalModel(mode, p) {
  const PI=Math.PI,D=PI/180,tau=2*PI;
  if (mode==='spring') {
    const w=tau/p.T, k=p.m*w*w, E=k*(p.A/100)**2/2;
    return {T:p.T,w,k,E,amp:p.A,scale:[20,20*w,20*w*w],
      at(t){
        const theta=w*t+p.phi*D,x=p.A*Math.cos(theta),v=-w*p.A*Math.sin(theta),a=-w*w*x;
        return {x,v,a,f:p.m*a/100,kin:p.m*(v/100)**2/2,pot:k*(x/100)**2/2};
      }};
  }
  if(mode==='pendulum'){
    // 单摆方程 q'' = -(g/L) sin q。以弧度积分，图上换算为角度。
    const angle=p.beta*D,b=p.g/p.L,T0=tau/Math.sqrt(b);
    let ag=1,bg=Math.cos(angle/2);
    for(let i=0;i<9;i++) [ag,bg]=[(ag+bg)/2,Math.sqrt(ag*bg)];
    const T=T0/ag, E=p.m*p.g*p.L*(1-Math.cos(angle));
    const steps=2048,h=T/steps,Q=[angle],U=[0];
    let q=angle,u=0;
    const accel=s=>-b*Math.sin(s);
    for(let i=0;i<steps;i++){
      const a=accel(q), v2=u+h*a/2, a2=accel(q+h*u/2);
      const v3=u+h*a2/2, a3=accel(q+h*v2/2);
      const v4=u+h*a3, a4=accel(q+h*v3);
      q+=h*(u+2*v2+2*v3+v4)/6;u+=h*(a+2*a2+2*a3+a4)/6;
      Q.push(q);U.push(u);
    }
    let range=p.beta<=10?10:p.beta<=30?30:60;
    return {T,T0,E,amp:p.beta,scale:[range,range*Math.sqrt(b),range*b],
      at(t){
        const j=(t/T%1+1)%1*steps, i=Math.min(steps-1,Math.floor(j)),s=j-i;
        function interp(y0,y1,d0,d1){return y0+s*(h*d0+s*(3*(y1-y0)-h*(2*d0+d1)+s*(2*(y0-y1)+h*(d0+d1))))}
        const th=interp(Q[i],Q[i+1],U[i],U[i+1]),v=interp(U[i],U[i+1],accel(Q[i]),accel(Q[i+1]));
        return {x:th/D,v:v/D,a:accel(th)/D,theta:th,
          f:-p.m*p.g*Math.sin(th),kin:p.m*(p.L*v)**2/2,pot:p.m*p.g*p.L*(1-Math.cos(th))};
      }};
  }
  const w0=tau*p.f0,w=tau*p.fd,m=.5,k=m*w0*w0;
  const ampAt=f=>p.force/Math.hypot(1-(f/p.f0)**2,2*p.zeta*f/p.f0);
  const amp=ampAt(p.fd),delta=Math.atan2(2*p.zeta*p.fd/p.f0,1-(p.fd/p.f0)**2);
  const peak=p.f0*Math.sqrt(1-2*p.zeta*p.zeta);
  return {T:1/p.fd,amp,peak,ampAt,delta,k,F0:p.force*k/100,scale:[18,18*w,18*w*w],
    at(t){
      const x=amp*Math.cos(w*t-delta),v=-w*amp*Math.sin(w*t-delta),a=-w*w*x;
      return {x,v,a,drive:p.force*k/100*Math.cos(w*t),kin:m*(v/100)**2/2,pot:k*(x/100)**2/2};
    }};
}
function labData(mode) {
  const spring=mode==='spring',pend=mode==='pendulum';
  const common=[['振幅','振动物体离开平衡位置的最大距离。两端点之间的距离是振幅的两倍。'],['全振动','从任一状态出发，运动状态第一次完整重复，物体就完成了一次全振动。'],['周期 T','完成一次全振动所用的时间，单位为秒。'],['频率 f','每秒完成的全振动次数，f = 1/T，单位为赫兹（Hz）。']];
  if(spring)return {
    title:'简谐运动',slug:'simple-harmonic-motion',page:35,section:'第 1—3 节',pages:'31、34—37、41—43',scene:'水平弹簧振子',
    question:'改变振幅时，周期会跟着变吗？',hint:'拖动滑块，观察绿色位移箭头。它从平衡位置 O 指向滑块中心在标尺上的位置，向右为正，向左为负。',
    controls:[['A','振幅 A',2,20,1,10,'cm',0],['T','周期 T',1,4,.1,2,'s',1],['phi','初相位 φ',0,360,15,0,'°',0],['m','质量 m',.1,1.5,.05,.5,'kg',2]],
    presets:[['默认条件',{}],['振幅加倍',{A:20}],['周期减半',{T:1}],['从平衡位置向右',{phi:270}]],
    formula:'x = A cos(ωt + φ)　　ω = 2π/T',
    conditions:'水平光滑轨道，轻弹簧在弹性限度内运动。指定 T 与 m 后，按 k = m(2π/T)² 确定劲度系数。',
    theory:'用相同的周期对比 10 cm 和 20 cm。两次到达平衡位置的时刻相同，后一次的最大速度是前一次的 2 倍，总能量是 4 倍。',
    defs:[['机械振动','物体或其一部分在某一位置附近往复运动。'],['平衡位置','本实验中弹簧处于自然长度、振子所受合力为零的位置，记为 O。'],['弹簧振子','忽略弹簧质量和阻力，把弹簧及与它相连的物体看作一个理想振动系统。'],['简谐运动','位移随时间按正弦或余弦规律变化的振动。初相位滑块以余弦形式为基准，初相位为零时从右端点出发；运动表达式可等价化简为正弦或余弦形式。'],...common,['相位','ωt + φ 表示振子处于一个周期中的哪一阶段。计算时角度先换成弧度。'],['初相位','计时起点的相位。表达式在正弦和余弦之间等价换算时，相位与系数符号可变，但运动状态不变。'],['回复力','使振子趋向平衡位置的力。理想弹簧振子的回复力满足 F = −kx。'],['机械能','动能与弹性势能之和。无阻尼时 E = kA²/2，计算能量时长度用米。']]};
  if(pend)return {
    title:'单摆与重力加速度',slug:'pendulum',page:48,section:'第 4—5 节',pages:'44—49',scene:'单摆运动',
    question:'摆长变成原来的 4 倍，周期怎么变？',hint:'拖动摆球改变起始角度。试试 5° 和 45°，比较周期公式的误差。',
    controls:[['L','摆长 L',.2,2,.01,1,'m',2],['beta','初始摆角',1,60,1,5,'°',0],['g','重力加速度 g',1,15,.01,9.8,'m/s²',2],['m','质量 m',.05,.5,.05,.1,'kg',2]],
    presets:[['默认条件',{}],['短摆 0.25 m',{L:.25}],['大摆角 45°',{beta:45}],['月面重力',{g:1.62}]],
    formula:'θ″ = −(g/L) sin θ　　小角度下 T₀ ≈ 2π√(L/g)',
    conditions:'细线不可伸长，忽略线的质量和空气阻力。仿真按完整单摆方程计算，从右端静止释放，向右为正。',
    theory:'保持小摆角，把摆长从 0.25 m 调至 1.00 m，周期变为原来的 2 倍。再换成 45°，观察用小角度公式反算的 g 为何偏小。',
    defs:[['单摆','理想化为一个质点与一根不可伸长的无质量细线，摆球绕固定悬点在竖直面内运动。'],['摆长 L','从悬点量到摆球球心的距离。实测时要把摆球半径计入。'],['摆角 θ','摆线与竖直向下方向的夹角。本页角度读数用度，方程计算用弧度。'],['切向回复力','重力沿圆弧切线的分力 F = −mg sin θ，指向最低点。'],['小角度近似','角度很小时 sin θ ≈ θ（弧度）。此时单摆近似做简谐运动，周期近似与振幅无关。'],['累积法','测量 n 次全振动的总时间，再除以 n 得到周期。起止时应选择同一个位置、同一个运动方向。'],...common.slice(2)]};
  return {
    title:'受迫振动与共振',slug:'resonance',page:54,section:'第 6 节',pages:'50—53',scene:'周期驱动的弹簧振子',
    question:'驱动频率接近固有频率时，振幅为什么增大？',hint:'拖动共振曲线的标线改变驱动频率，观察绿色位移箭头的大小与正负，并比较不同阻尼下的峰值。',
    controls:[['fd','驱动频率 f',.2,3,.01,.6,'Hz',2],['f0','固有频率 f₀',.5,2,.05,1,'Hz',2],['zeta','阻尼比 ζ',.05,.4,.01,.12,'',2],['force','静态位移 F₀/k',.2,1.6,.1,1.4,'cm',1]],
    presets:[['低频驱动',{}],['接近共振',{fd:1,zeta:.05}],['较强阻尼',{fd:1,zeta:.3}],['高频驱动',{fd:1.8}]],
    formula:'F = F₀ cos(2πft)　　r = f / f₀',
    conditions:'展示有阻尼、外力周期驱动下的稳态运动，忽略起振过程。质量 0.50 kg，F₀/k 是等效静力产生的位移。',
    theory:'把驱动频率从低到高缓慢扫过固有频率，观察振幅先增后减。阻尼越弱，峰越高、越窄，峰值频率也越接近固有频率。',
    defs:[['固有频率 f₀','由系统自身的质量和劲度系数决定的无阻尼自由振动频率。'],['阻尼','使振动能量逐渐耗散的作用。本模型取阻力与速度成正比，并用阻尼比 ζ 表示其强弱。'],['驱动力','按周期变化、持续作用于振动系统的外力。本实验使用余弦驱动力。'],['受迫振动','物体在驱动力作用下发生的振动。稳态振动频率等于驱动频率。'],['共振','驱动频率接近固有频率时振幅显著增大的现象。弱阻尼下，峰值频率近似等于固有频率。'],['稳态振幅','A = (F₀/k) / √[(1−r²)² + (2ζr)²]。本模型中位移峰值出现在 f = f₀√(1−2ζ²)。'],['相位滞后','稳态位移相对驱动力落后的相位角。驱动频率等于固有频率时相差 90°。'],['能量交换','稳态下驱动力每周期做的功补偿阻尼耗散的能量。振子自身的机械能可以随时间变化。']]};
}
  const meta=labData(mode),pend=mode==='pendulum',spring=mode==='spring',drive=mode==='resonance';
  const version=spring?'0.3.3':pend?'0.3.0':'0.3.1';
  const $=id=>document.getElementById(id),num=(n,d=2)=>Math.abs(n)<.5*10**(-d)?(0).toFixed(d):n.toFixed(d);
  const PI=Math.PI,tau=2*PI,clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,n));
  const defaults=Object.fromEntries(meta.controls.map(d=>[d[0],d[5]]));
  const p={...defaults,...initial}, COLORS=['#007d78','#2857bb','#bc531f'], vars=pend?['摆角 θ','角速度','角加速度']:['位移 x','速度 v','加速度 a'], units=pend?['°','°/s','°/s²']:['cm','cm/s','cm/s²'];
  let model=physicalModel(mode,p),t=0,running=true,last=performance.now(),rate=1,tab=drive?'response':'time',dragging=false;
  const records=[];
  const skin=$('labStyle').textContent;
  const app=$('app');
  const button=(x,i)=>`<button class="choice" data-jump="${i}" title="跳到 ${x}">${x}</button>`;
  app.innerHTML=`
  <header><div class="head-shell"><div class="brand"><span class="phi">Φ</span>${standalone?'高中物理数字实验室':`<a href="../../index.html">返回实验室</a>`}<i></i><span class="crumb">机械振动　/　${meta.section}</span></div>
  <nav>${standalone?'':`<a class="reference" href="https://jc.pep.com.cn/?filed=高中&amp;subject=物理" target="_blank" rel="noopener">人教社教材目录 ↗</a>`}<button id="exportHtml" class="quiet">导出 HTML</button><button id="exportZip" class="quiet">导出 ZIP</button></nav></div></header>
  <main><div class="intro"><div><h1>${meta.title}</h1><p>${meta.question}</p></div>
  <div class="presets">${meta.presets.map(([title],i)=>`<button data-preset="${i}">${title}</button>`).join('')}</div></div>
  <div class="viewport"><section class="surface primary"><div class="subhead"><h2>${meta.scene}</h2><output id="timeLabel"></output></div>
  <div class="stage"><svg id="oscillator" viewBox="0 0 650 260" aria-label="${meta.scene}"></svg></div>
  <div class="stagehint">${meta.hint}</div>
  <div class="controls"><button id="play" class="action">暂停</button><button id="stepBack" title="后退 0.05 秒">−0.05 s</button><button id="stepForward" title="前进 0.05 秒">+0.05 s</button><button id="reset">复位</button>
  <select id="rate" aria-label="播放速度"><option value=".25">0.25 倍</option><option value=".5">0.5 倍</option><option value="1" selected>1 倍速</option><option value="2">2 倍速</option></select></div>
  <div class="seek"><span>0 s</span><input id="time" aria-label="选择时刻" type="range" min="0" max="1" step="any" value="0"><span id="timeOut"></span></div>
  <div class="jumps">${['起点','T/4','T/2','3T/4','T','2T'].map((a,i)=>button(a,[0,.25,.5,.75,1,2][i])).join('')}</div>
  <div class="params">${meta.controls.map(([key,label,min,max,step,v,u])=>`<label><span>${label}<output id="${key}Out"></output></span><input id="${key}" type="range" min="${min}" max="${max}" step="${step}" value="${p[key]}" aria-label="${label}"></label>`).join('')}</div>
  <div class="context"><b id="constants"></b><div>${meta.conditions}</div></div></section>
  <section class="surface right"><div class="subhead"><h2>运动图像</h2><div class="tabs"><button id="timeTab">时间图像</button><button id="altTab">${drive?'共振曲线':pend?'周期比较':'加速度与位移'}</button></div></div>
  <div class="readings">${vars.map((nm,i)=>`<div style="--v:${COLORS[i]}"><small>${nm} <span>(${units[i]})</span></small><b id="read${i}"></b></div>`).join('')}</div>
  <div id="plots"></div><p id="caption" class="caption"></p></section></div>
  <div class="lower"><section class="surface"><div class="subhead"><h2>机械能分析</h2><span class="minor">${drive?'驱动力做功与阻尼耗能':'无阻力模型'}</span></div>
  <div id="energyRows">${['动能',pend?'重力势能':'弹性势能','机械能'].map((x,i)=>`<div class="energy-row"><span>${x}</span><div><i id="bar${i}" style="background:${[COLORS[1],COLORS[2],COLORS[0]][i]}"></i></div><output id="energy${i}"></output></div>`).join('')}</div>
  <p class="caption" id="energyNote"></p></section>
  <section class="surface explain"><h2>课堂探究</h2><div class="equation">${spring?'<div id="motionEquation"></div><div id="angularFrequency"></div>':meta.formula}</div><p>${spring?'式中 t 以秒为单位，相位以弧度表示。初相位滑块以余弦式为基准，按当前状态自动化简。':''}</p><p>${meta.theory}</p></section></div>
  ${pend?`<section class="surface measurement"><div class="subhead"><h2>用单摆测量重力加速度</h2><span class="minor">T = t/n　　g ≈ 4π²L/T²</span></div>
  <p>摆长取悬点到球心的距离。先选全振动次数，可采用仿真时间，也可输入课堂实测总时间。摆角越大，小角度公式偏差越明显。</p>
  <div class="measure-controls"><label>次数 n <select id="cycles"><option>10</option><option selected>20</option><option>30</option><option>50</option></select></label>
  <label>总时间 (s) <input id="duration" type="number" step="0.001" min="0.001" max="9999"></label><button id="sample">取仿真值</button><button class="action" id="record">记入表格</button><button id="csv">导出 CSV</button><button id="clear">清空记录</button></div>
  <div id="expected"></div><div class="scroll"><table><thead><tr><th>数据</th><th>摆长 (m)</th><th>摆角</th><th>次数</th><th>总时间 (s)</th><th>周期 (s)</th><th>估算 g (m/s²)</th><th>相对偏差</th></tr></thead><tbody id="records"></tbody></table></div></section>`:''}
  <section class="surface lessons"><div class="subhead"><h2>本实验涉及的核心定义</h2><span class="minor">人教版选择性必修第一册　第 ${meta.pages} 页</span></div>
  <dl>${meta.defs.map(([name,text])=>`<div><dt>${name}</dt><dd>${text}</dd></div>`).join('')}</dl></section>
  <footer>高中物理数字实验室　/　选择性必修第一册　第二章　机械振动<span>本地版 ${version}</span></footer></main><div id="toast" role="status" hidden></div>`;
  const btns=q=>Array.from(app.querySelectorAll(q));
  function notice(s){$('toast').textContent=s;$('toast').hidden=false;clearTimeout(notice.timer);notice.timer=setTimeout(()=>$('toast').hidden=true,3500)}
  
  const path=(d,color,w=1,dash='')=>`<path d="${d}" stroke="${color}" fill="none" stroke-width="${w}" stroke-dasharray="${dash||'none'}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const txt=(x,y,str,col='#456078',sz=14,anchor='middle')=>`<text x="${x}" y="${y}" fill="${col}" font-size="${sz}" text-anchor="${anchor}">${str}</text>`;
  const line=(x,y,X,Y,c,w,d)=>path(`M${x} ${y}L${X} ${Y}`,c,w,d);
  const points=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n,i)).join('');
  const grad=`<defs><linearGradient id="steel" x1="0" y1="0" x2=".8" y2="1"><stop stop-color="#378dc2"/><stop offset="1" stop-color="#113e73"/></linearGradient><radialGradient id="bob" cx="30%" cy="22%" r="80%"><stop stop-color="#fff6c4"/><stop offset=".38" stop-color="#e5ae60"/><stop offset="1" stop-color="#a35218"/></radialGradient><pattern id="mesh" width="26" height="26" patternUnits="userSpaceOnUse"><path d="M26 0H0V26" fill="none" stroke="#e3ecf0" stroke-width="1"/></pattern></defs><rect width="650" height="260" fill="#f5f9fb"/><rect width="650" height="260" fill="url(#mesh)"/>`;
  const vec=(x,y,dx,col,name)=>{
    if(Math.abs(dx)<2)return '';
    const X=x+dx,side=Math.sign(dx);
    return line(x,y,X,y,col,3)+path(`M${X-side*7} ${y-5}L${X} ${y}l${-side*7} 5`,col,2.6)+txt(x+dx/2,y-10,name,col,16);
  };
  const origin=325,pxPerCm=12;
  function displacementArrow(cm){
    // 位移从平衡位置量起，箭尖与滑块中心始终共用同一横坐标。
    const zero=Math.abs(cm)<.005, x=zero?origin:origin+pxPerCm*cm;
    const y=204,c=COLORS[0],dir=Math.sign(x-origin),len=Math.abs(x-origin);
    const value=(dir>0?'+':'')+num(cm);
    let out=`<g id="displacement" fill="${c}" font-weight="700" aria-label="位移 ${value} 厘米">`+
      txt(17,28,`位移 x = ${value} cm`,c,17,'start');
    if(!zero){
      const head=Math.min(14,len*.64), edge=x-dir*head, wing=Math.min(8,head*.72), half=Math.min(2.6,wing*.45);
      out+=line(x,177,x,224,c,1.6,'4 3')+
        `<path id="displacement-arrow" d="M${origin} ${y-half} H${edge} V${y-wing} L${x} ${y} L${edge} ${y+wing} V${y+half} H${origin} Z"/>`+
        txt(x+dir*16,y+6,'x',c,18);
    }
    return out+`<circle cx="${origin}" cy="${y}" r="${zero?5:Math.min(4.5,len*.25)}" fill="${c}" stroke="white" stroke-width="1.2"/></g>`;
  }
  const pgLen=()=>55+73*p.L;
  const arm=(a,r)=>[325+r*Math.sin(a),27+r*Math.cos(a)];
  function stageBase(){
    if(pend){
      const r=pgLen(),a=p.beta*PI/180;
      const [x1,y1]=arm(-a,r),[x2,y2]=arm(a,r);
      $('oscillator').innerHTML=grad+
      line(325,25,325,r+51,'#82aaa4',1.5,'5 4')+line(275,17,375,17,'#3d5667',9)+
      line(325,27,x1,y1,'#aac3cc',1.5,'4 4')+line(325,27,x2,y2,'#aac3cc',1.5,'4 4')+
      path(`M${x1} ${y1} A${r} ${r} 0 0 0 ${x2} ${y2}`,'#149180',2.6)+
      txt(21,32,`L = ${num(p.L)} m`,'#35536b',16,'start')+txt(21,57,`θ₀ = ${p.beta}°`,'#35536b',16,'start')+
      txt(628,32,'向右为正 →','#47677a',15,'end')+txt(325,Math.min(r+68,252),'O','#107c72',16)+`<g id="mover"></g>`;
    }else{
      const ruler=223;
      $('oscillator').innerHTML=grad+line(origin,40,origin,ruler+7,'#168c7c',1.7,'5 4')+
        txt(origin,27,'平衡位置 O','#077368',15)+''+
        txt(632,27,'向右为正 →','#547085',15,'end')+
        `<rect x="29" y="69" width="17" height="111" rx="2" fill="#6b8395"/>`+
        points(7,(_,j)=>line(30,74+j*14,17,87+j*14,'#849aa9',2))+
        line(29,179,626,179,'#617e90',3)+line(29,184,626,184,'#c0d2dc',4)+
        points(8,(_,j)=>{const cm=j*5-20,at=origin+cm*pxPerCm;return line(at,ruler,at,ruler+8,'#9badbb',1.4)+txt(at,ruler+27,cm,'#426178',14)})+txt(628,ruler+27,'cm')+
        `<g id="mover"></g>`;
    }
  }
  function showScene(z){
    if(pend){
      const [x,y]=arm(z.theta,pgLen()), [xx,yy]=arm(z.theta,39);
      $('mover').innerHTML=line(325,27,x,y,'#314d61',2.5)+
        path(`M325 66 A39 39 0 0 ${z.x>0?0:1} ${xx} ${yy}`,'#ad5a21',2)+
        `<circle cx="325" cy="27" r="6" fill="#122f4a"/><circle cx="${x}" cy="${y}" r="${10+7*p.m}" fill="url(#bob)" stroke="#96521f" stroke-width="1.3"/>`+
        txt(628,244,`θ = ${num(z.x,1)}°`,'#9e5019',16,'end');
    }else{
      const x=origin+pxPerCm*z.x,w=30;
      let d='M46 149 H54';
      for(let i=0;i<37;i++)d+=` L${54+(x-w-59)*(i+.5)/37} ${149+(i%2?12:-12)}`;
      d+=`L${x-w-2} 149H${x-w}`;
      const arrow=(y,delta,col,cap)=>vec(x,y,clamp(delta,15-x,635-x),col,cap);
      $('mover').innerHTML=path(d,'#557487',3)+
        `<rect x="${x-w}" y="118" width="60" height="59" rx="9" fill="url(#steel)" stroke="#184368" stroke-width="1.5"/>`+
        txt(x,154,'m','white',21)+displacementArrow(z.x)+
        arrow(71,z.v/model.scale[1]*98,COLORS[1],'v')+arrow(106,drive?z.drive/model.F0*87:z.a/model.scale[2]*98,COLORS[2],drive?'F':'a');
    }
  }

  function axes(w,h,x1,x2,y1,y2,unitX,unitY,countX,countY,dx=2,dy=1){
    const l=80,r=w-27,top=32,b=h-30;
    const X=x=>l+(x-x1)/(x2-x1)*(r-l),Y=y=>b-(y-y1)/(y2-y1)*(b-top);
    let html=txt(l-6,18,unitY,'#34536b',15,'start')+txt(r,18,unitX,'#496477',14,'end');
    const fmt=(n,d)=>Number(num(n,d)).toString().replace('-','−');
    html+=points(countX,(s)=>{const x=x1+s*(x2-x1);return line(X(x),top,X(x),b,'#dce7ed',1,s===0?'':'3 4')+txt(X(x),h-8,fmt(x,dx),'#587085',14)});
    html+=points(countY,s=>{const y=y1+s*(y2-y1);return line(l,Y(y),r,Y(y),y===0?'#9fb4c0':'#dce7ed',1)+txt(l-10,Y(y)+5,fmt(y,dy),'#587085',14,'end')});
    const curve=(fn,color,pattern='')=>path(points(400,(s,i)=>{const x=x1+s*(x2-x1);return (i?'L':'M')+num(X(x),2)+' '+num(Y(fn(x)),2)}),color,2.6,pattern);
    return {X,Y,html,curve,top,b,l,r};
  }
  let drawMark=()=>{};
  const svg=(h,body,i)=>`<svg id="plot${i}" viewBox="0 0 650 ${h}" aria-label="实验图像 ${i+1}">${body}</svg>`;
  const point=(i,col)=>`<g id="point${i}"><path id="marker${i}" stroke="#526c7d" stroke-dasharray="4 4" stroke-width="1.2"/><circle id="dot${i}" r="6" stroke="white" stroke-width="2" fill="${col}"/></g>`;
  const mark=(i,a,x,y)=>{
    $('marker'+i).setAttribute('d',`M${a.X(x)} ${a.top} V${a.b}`);
    $('dot'+i).setAttribute('cx',a.X(x));$('dot'+i).setAttribute('cy',a.Y(y));
  };
  function buildPlots(){
    $('timeTab').setAttribute('aria-pressed',String(tab==='time'));$('altTab').setAttribute('aria-pressed',String(tab!=='time'));
    if(tab==='time'){
      const theAxes=[],keys=['x','v','a'];
      $('plots').innerHTML=keys.map((key,i)=>{
        const max=model.scale[i], a=axes(650,170,0,2*model.T,-max,max,'t / s',vars[i]+'   ('+units[i]+')',4,2,2,1);
        theAxes.push(a);
        return svg(170,a.html+a.curve(time=>model.at(time)[key],COLORS[i])+point(i,COLORS[i]),i);
      }).join('');
      drawMark=z=>theAxes.forEach((a,i)=>mark(i,a,t,z[keys[i]]));
      $('caption').textContent='点击或拖动任一图像选取时刻。横轴显示两个周期，纵轴按标注的物理量读数。';
    }else if(spring){
      const a=axes(650,415,-20,20,-model.scale[2],model.scale[2],'x / cm','a / (cm/s²)',4,4,0,1);
      $('plots').innerHTML=svg(415,a.html+line(a.X(0),a.top,a.X(0),a.b,'#73909e',1.4)+a.curve(x=>-(model.w**2)*x,COLORS[2],'5 6')+
        line(a.X(-p.A),a.Y(model.w**2*p.A),a.X(p.A),a.Y(-1*model.w**2*p.A),COLORS[2],3.8)+point(0,COLORS[0]),0);
      drawMark=z=>mark(0,a,z.x,z.a);$('caption').textContent=`a = −ω²x，直线斜率为 −${num(model.w**2)} s⁻²。实线对应当前振幅内可到达的位置，虚线是延长线。`;
    }else if(pend){
      const a=axes(650,405,0,2*model.T,-p.beta*1.15,p.beta*1.15,'t / s','摆角 θ / °',4,4,2,2);
      $('plots').innerHTML=svg(405,a.html+a.curve(x=>model.at(x).x,COLORS[0])+a.curve(x=>p.beta*Math.cos(tau*x/model.T0),COLORS[2],'6 7')+point(0,COLORS[0]),0)+
        `<div class="comparison"><span>完整方程　${num(model.T,4)} s</span><span>小角度近似　${num(model.T0,4)} s</span></div>`;
      drawMark=z=>mark(0,a,t,z.x);$('caption').textContent=`实线为完整方程，虚线为小角度近似。实际周期比近似值长 ${num((model.T/model.T0-1)*100,3)}%。`;
    }else{
      const max=Math.max(2,Math.ceil(model.ampAt(model.peak)*1.16));
      const a=axes(650,405,0,3,0,max,'驱动频率 f / Hz','振幅 A / cm',6,4,1,2);
      $('plots').innerHTML=svg(405,a.html+a.curve(model.ampAt,COLORS[0])+line(a.X(p.f0),a.top,a.X(p.f0),a.b,COLORS[2],1.6,'4 5')+point(0,COLORS[1]),0)+
        `<div class="comparison"><span>峰值 ${num(model.ampAt(model.peak))} cm　${num(model.peak,3)} Hz</span><span>固有频率 ${num(p.f0)} Hz</span></div><button class="to-peak" id="toPeak">调到最接近峰值的频率</button>`;
      $('toPeak').onclick=()=>setParams({fd:+num(model.peak)},true);
      drawMark=()=>mark(0,a,p.fd,model.amp);$('caption').textContent=`蓝点为当前驱动频率，橙色虚线表示固有频率。位移落后驱动力 ${num(model.delta*180/PI,1)}°。`;
    }
  }

  
  function draw(){
    const z=model.at(t);
    $('time').value=t;$('timeLabel').textContent=`t = ${num(t,3)} s`;
    [z.x,z.v,z.a].forEach((v,i)=>$('read'+i).textContent=num(v));
    const ref=drive ? 0.5*(model.amp/100)**2*Math.max(model.k,.5*(tau*p.fd)**2):model.E;
    [z.kin,z.pot,z.kin+z.pot].forEach((v,i)=>{
      $('bar'+i).style.width=clamp(100*v/ref,0,100)+'%';
      $('energy'+i).textContent=(v>ref*1e-13&&v<.00001?v.toExponential(2):num(v,5))+' J';
    });
    showScene(z);drawMark(z);
  }
  function play(on){running=on;last=performance.now();$('play').textContent=on?'暂停':'继续'}
  function seek(v){play(false);t=clamp(v,0,2*model.T);draw()}
  function tick(now){
    const elapsed=clamp((now-last)/1000,0,.15);last=now;
    if(running){t=(t+elapsed*rate)%(2*model.T);draw()}
    requestAnimationFrame(tick);
  }
  // 用滑块的精确十进制步长构造 π 的有理系数，避免四舍五入改变运动表达式。
  function springEquation(){
    function gcd(a,b){while(b){[a,b]=[b,a%b]}return a}
    function piFraction(n,d){if(n===0)return "0";const g=gcd(n,d);n/=g;d/=g;return (n===1?"":n)+"π"+(d===1?"":"/"+d)}
    const w=piFraction(20,Math.round(p.T*10));
    const wt=(w.includes("/")?"("+w+")":w)+"t";
    // cos(θ+q+r) = sign * fn(θ+r)，q 为 0/90/180/270°。
    const phi=((Math.round(p.phi)%360)+360)%360;
    const choices=[{q:0,fn:"cos",sign:1},{q:90,fn:"sin",sign:-1},{q:180,fn:"cos",sign:-1},{q:270,fn:"sin",sign:1}];
    choices.forEach(c=>c.r=((phi-c.q+540)%360)-180);
    choices.sort((a,b)=>Math.abs(a.r)-Math.abs(b.r)||b.sign-a.sign||Number(a.fn==="sin")-Number(b.fn==="sin"));
    const c=choices[0],offset=c.r===0?"":(c.r>0?" + ":" − ")+piFraction(Math.abs(c.r),180);
    return {motion:"x = "+(c.sign<0?"−":"")+p.A+" "+c.fn+"("+wt+offset+") cm",frequency:"ω = "+w+" rad/s ≈ "+num(model.w,3)+" rad/s"};
  }
  function setParams(updates,start=false){
    Object.assign(p,updates);
    for(const [id,,lo,hi,step,,unit,digits] of meta.controls){
      p[id]=clamp(+num(lo+Math.round((p[id]-lo)/step)*step,digits),lo,hi);
      $(id).value=p[id];$(id+'Out').textContent=num(p[id],digits)+(unit==='°'?'':' ')+unit;
    }
    model=physicalModel(mode,p);t=start?0:Math.min(2*model.T,t);
    $('time').max=2*model.T;$('timeOut').textContent=num(2*model.T,2)+' s';
    $('constants').textContent=spring?`f = ${num(1/p.T,3)} Hz　　ω = ${num(model.w)} rad/s　　k = ${num(model.k)} N/m`:pend?
      `周期 T = ${num(model.T,4)} s　　频率 f = ${num(1/model.T,3)} Hz`:
      `振幅 A = ${num(model.amp)} cm　　周期 T = ${num(model.T,3)} s　　F₀ = ${num(model.F0,3)} N`;
    $('energyNote').textContent=drive?'各能量条以本周期机械能最大值为满格。绿色箭头表示位移 x，蓝色表示速度 v，橙色表示驱动力 F。':pend?'取最低点为重力势能零点。摆球经过最低点时动能最大。':'取平衡位置为弹性势能零点。绿色箭头表示位移 x，蓝色表示速度 v，橙色表示加速度 a。';
    if(spring){const eq=springEquation();$('motionEquation').textContent=eq.motion;$('angularFrequency').textContent=eq.frequency;}
    stageBase(); buildPlots();draw();if(pend){if($('duration').dataset.kind==='实测')estimate();else sample()}
    btns('[data-preset]').forEach(b=>{const target={...defaults,...meta.presets[+b.dataset.preset][1]};b.setAttribute('aria-pressed',String(Object.keys(target).every(k=>target[k]===p[k])))});
    last=performance.now();
  }
  function graphSelect(e){
    const rc=$('plot0').getBoundingClientRect();
    const f=clamp(((e.clientX-rc.left)/rc.width*650-80)/543,0,1);
    if(tab==='time'||pend)seek(2*model.T*f);
    else if(drive)setParams({fd:clamp(3*f,.2,3)},true);
    else {const x=clamp((f*40-20)/p.A,-1,1);seek(((Math.acos(x)-p.phi*PI/180+tau)%tau)/model.w)}
  }
  function track(el,fn,isBody=false){
    let active=false,prior=false;
    el.onpointerdown=e=>{
      if(e.button!==0||(!isBody&&!e.target.closest('svg')))return;
      el.setPointerCapture(e.pointerId);active=true;prior=running;if(isBody)play(false);fn(e);
    };
    el.onpointermove=e=>{if(active)fn(e)};
    el.onlostpointercapture=el.onpointerup=el.onpointercancel=()=>{if(active&&isBody)play(prior);active=false};
  }
  function position(e){
    const rc=$('oscillator').getBoundingClientRect();
    const x=(e.clientX-rc.left)*650/rc.width-325,y=(e.clientY-rc.top)*260/rc.height-27;
    if(spring)setParams({A:clamp(Math.abs(x)/pxPerCm,2,20),phi:x>=0?0:180},true);
    if(pend){setParams({beta:clamp(Math.abs(Math.atan2(x,Math.max(1,y)))*180/PI,1,60)},true);if(x<0){t=model.T/2;draw()}}
  }
  function sample(){
    $('duration').value=num(model.T*(+$('cycles').value),3);$('duration').dataset.kind='仿真';estimate();
  }
  function estimate(){
    const n=+$('cycles').value,d=+$('duration').value;
    if(!Number.isFinite(d)||d<.001||d>9999){$('expected').textContent='请填写有效的总时间（0.001 至 9999 秒）。';return null}
    const g=4*PI*PI*p.L/(d/n)**2,err=Math.abs(g/p.g-1)*100;
    $('expected').textContent=`估算 g = ${num(g,4)} m/s²，和设定值 ${p.g} m/s² 的相对偏差为 ${num(err,3)}%。${p.beta>5?' 当前摆角偏大，可用 5° 以内的摆角再试一次。':''}`;
    return [$('duration').dataset.kind,num(p.L),p.beta+'°',n,num(d,3),num(d/n,5),num(g,4),num(err,3)+'%'];
  }
  function table(){
    $('records').innerHTML=records.map(row=>`<tr>${row.map(val=>`<td>${val}</td>`).join('')}</tr>`).join('')||'<tr><td colspan="8">调整摆长并记录第一组数据</td></tr>';
    $('csv').disabled=$('clear').disabled=!records.length;
  }
  function setup(){
    for(const [key] of meta.controls)$(key).oninput=()=>setParams({[key]:+$(key).value});
    btns('[data-preset]').forEach(b=>b.onclick=()=>{setParams({...defaults,...meta.presets[+b.dataset.preset][1]},true)});
    $('play').onclick=()=>play(!running);$('time').oninput=()=>seek(+$('time').value);
    $('reset').onclick=()=>seek(0);$('stepBack').onclick=()=>seek(t-.05);$('stepForward').onclick=()=>seek(t+.05);
    $('rate').onchange=()=>rate=+$('rate').value;
    btns('[data-jump]').forEach(b=>b.onclick=()=>seek(+b.dataset.jump*model.T));
    $('timeTab').onclick=()=>{tab='time';buildPlots();draw()};$('altTab').onclick=()=>{tab='response';buildPlots();draw()};
    if(!drive)track($('oscillator'),position,true);else $('oscillator').style.cursor='default';
    track($('plots'),graphSelect);
    if(pend){
      $('sample').onclick=sample;$('cycles').onchange=()=>{if($('duration').dataset.kind==='实测')estimate();else sample()};
      $('duration').oninput=()=>{$('duration').dataset.kind='实测';estimate()};
      $('record').onclick=()=>{const row=estimate();if(row){records.push(row);table()}};
      $('csv').onclick=()=>download(new Blob(['\ufeff来源,摆长(m),摆角,次数,总时间(s),周期(s),估算g(m/s²),相对偏差\r\n'+records.map(r=>r.join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}),'单摆测量记录.csv');
      $('clear').onclick=()=>{if(confirm('清空本次页面中的测量记录？')){records.length=0;table()}};table();
    }
    $('exportHtml').onclick=()=>exportFiles(false);$('exportZip').onclick=()=>exportFiles(true);
    document.addEventListener('keydown',e=>{if(e.code==='Space'&&!e.repeat&&!e.target.closest('input,select,button,a')){e.preventDefault();play(!running)}});
    document.addEventListener('visibilitychange',()=>{last=performance.now()});
    setParams({},true);
  }

  function crc32(bytes){let c=~0;for(let b of bytes){c^=b;for(let j=0;j<8;j++)c=(c>>>1)^((c&1)?0xedb88320:0)}return (~c)>>>0}
function makeZip(entries){
 const enc=new TextEncoder(),locals=[],centrals=[];let offset=0;
 for(const [name,data] of entries){const n=enc.encode(name),d=typeof data==='string'?enc.encode(data):data,crc=crc32(d);
  const lh=new Uint8Array(30+n.length),lv=new DataView(lh.buffer);lv.setUint32(0,0x04034b50,true);lv.setUint16(4,20,true);lv.setUint16(6,0x0800,true);lv.setUint16(12,0x5d9c,true);lv.setUint32(14,crc,true);lv.setUint32(18,d.length,true);lv.setUint32(22,d.length,true);lv.setUint16(26,n.length,true);lh.set(n,30);locals.push(lh,d);
  const ch=new Uint8Array(46+n.length),cv=new DataView(ch.buffer);cv.setUint32(0,0x02014b50,true);cv.setUint16(4,20,true);cv.setUint16(6,20,true);cv.setUint16(8,0x0800,true);cv.setUint16(14,0x5d9c,true);cv.setUint32(16,crc,true);cv.setUint32(20,d.length,true);cv.setUint32(24,d.length,true);cv.setUint16(28,n.length,true);cv.setUint32(42,offset,true);ch.set(n,46);centrals.push(ch);offset+=lh.length+d.length;
 }
 const centralSize=centrals.reduce((s,x)=>s+x.length,0),end=new Uint8Array(22),ev=new DataView(end.buffer);ev.setUint32(0,0x06054b50,true);ev.setUint16(8,entries.length,true);ev.setUint16(10,entries.length,true);ev.setUint32(12,centralSize,true);ev.setUint32(16,offset,true);
 return new Blob([...locals,...centrals,end],{type:'application/zip'});
}


  function download(blob,name){
    const a=document.createElement('a'),link=URL.createObjectURL(blob);
    a.href=link;a.download=name;document.body.appendChild(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(link),15000);
  }
  function exportFiles(zip){
    try {
      const script=mountLab.toString()+'\nmountLab('+JSON.stringify(mode)+','+JSON.stringify(p)+',true);';
      const head='<!DOCTYPE html>\n<html lang="zh-CN"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+meta.title+' · 高中物理数字实验室</title>';
      const html=head+'<style id="labStyle">'+skin+'</style></head><body><div id="app"></div><script>'+script+'<'+'/script></body></html>';
      if(!skin.trim()||/<\/script\b/i.test(script))throw Error('内嵌资源检查失败');
      const source=head+'<link rel="stylesheet" href="experiment.css"><script type="text/plain" id="labStyle">'+skin+'<'+'/script></head><body><div id="app"></div><script src="experiment.js"><'+'/script></body></html>';
      const readme='# '+meta.title+'（'+version+'）\n\n双击 index.html 离线运行。source 文件夹包含实验源文件，修改样式后请同步其中的 labStyle 文本以更新导出样式。\n\n'+(!pend?meta.hint+'\n\n':'')+meta.conditions+'\n\n'+(spring?springEquation().motion+'\n\n'+springEquation().frequency+'\n\n（t 以秒为单位，相位用弧度。）':meta.formula)+'\n\n'+meta.defs.map(([n,s])=>'## '+n+'\n'+s).join('\n\n')+'\n';
      const blob=zip?makeZip([['index.html',html],['source/index.html',source],['source/experiment.css',skin],['source/experiment.js',script],['README.md',readme]]):new Blob([html],{type:'text/html;charset=utf-8'});
      download(blob,meta.title+(zip?'-独立实验源文件.zip':'-独立离线版.html'));
      notice('已按当前参数生成文件，请查看浏览器下载列表。');
    }catch(e){notice('导出未完成，'+e.message)}
  }

  setup();requestAnimationFrame(tick);
}
