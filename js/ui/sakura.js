/* ASD Quest — Emblema Sakura V4 (Canvas 2D), gemme e sequenze di promozione animate (AQ.Sakura).
   Estratto da js/ui.js per modularità e risparmio contesto LLM (compatibile file://, zero dipendenze). */
window.AQ = window.AQ || {};
(function () {
  const A = AQ;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // Un unico atlante locale per barra, tessera e promozioni.
  const sakuraFrames = [
    [216,204,152,152], [575,204,155,155], [938,204,155,155], [1298,204,154,154], [1658,204,146,146],
    [216,571,186,186], [577,571,173,173], [930,571,176,213], [1284,570,170,213], [1658,572,202,233]
  ];
  const sakuraAtlas = document.createElement('img');
  sakuraAtlas.src = 'assets/sakura-v4.webp';
  const sakuraRanks = A.TIERS.slice(1);
  const frameFor = lv => Math.max(0, sakuraRanks.indexOf(A.tier(lv)));
  const emb = (lv, { parts = A.emblemParts(), sample = false, mark = lv } = {}) =>
    `<canvas width="440" height="440" class="sk-gem" data-level="${lv}" data-mark="${esc(mark)}" data-parts="${sample ? 'all' : parts.join(',')}" aria-hidden="true">${esc(mark)}</canvas>`;

  // Prima del livello 2, cinque piccoli sepali di bronzo racchiudono il numero.
  function drawBud(ctx, parts) {
    ctx.save();
    A.GROUPS.forEach((g, n) => {
      ctx.save();
      ctx.rotate(n*2*Math.PI/5);
      const shade = ctx.createLinearGradient(-38,-128,32,-55);
      const lit = parts?.includes(g.id);
      shade.addColorStop(0, lit ? '#d4ffc2' : '#f3c4a4');
      shade.addColorStop(.45, lit ? '#92ca79' : '#c98762');
      shade.addColorStop(1, lit ? '#326851' : '#65364b');
      ctx.fillStyle=shade;
      ctx.beginPath();
      ctx.moveTo(0,-134);
      ctx.bezierCurveTo(58,-104,55,-61,0,-23);
      ctx.bezierCurveTo(-55,-61,-58,-104,0,-134);
      ctx.fill(); ctx.lineWidth=4; ctx.strokeStyle='#ffddb7'; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0,-122); ctx.quadraticCurveTo(-10,-94,0,-65);
      ctx.strokeStyle='#fff0ce85'; ctx.lineWidth=2; ctx.stroke();
      ctx.restore();
    });
    ctx.restore();
  }
  function paintGem(ctx, lv, mark, parts, compact = false) {
    const [x,y,w,h] = sakuraFrames[frameFor(lv)];
    const bud = lv === 1;
    const size = compact ? 70 : 46;
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0,0,w,h,0,0,Math.PI*2);
    ctx.moveTo(size,0);
    ctx.arc(0,0,size,0,Math.PI*2);
    ctx.clip('evenodd');
    if (bud) drawBud(ctx, parts);
    else if (sakuraAtlas.naturalWidth) ctx.drawImage(sakuraAtlas,x-w,y-h,2*w,2*h,-w,-h,2*w,2*h);
    ctx.globalCompositeOperation = 'source-over';
    // Le cinque sedi sono sempre nello stesso ordine, a partire dall'alto.
    if (!bud && parts) A.GROUPS.forEach((g, index) => {
      if (parts.includes(g.id)) return;
      ctx.save();
      ctx.rotate(index * Math.PI * 2 / 5);
      const shade = ctx.createRadialGradient(0,-103,10,0,-103,63);
      shade.addColorStop(0, '#1a0e32b8');
      shade.addColorStop(.71, '#180c2b85');
      shade.addColorStop(1, '#16082400');
      ctx.fillStyle = shade;
      ctx.fillRect(-65,-168,130,130);
      ctx.restore();
    });
    ctx.restore();
    ctx.save();
    ctx.globalCompositeOperation = 'source-over';
    const bg = ctx.createLinearGradient(0,-size,0,size);
    bg.addColorStop(0,'#361235'); bg.addColorStop(1,'#100716');
    ctx.fillStyle = bg;
    ctx.beginPath(); ctx.arc(0,0,size+.6,0,Math.PI*2); ctx.fill();
    if (compact || bud) {
      ctx.lineWidth = compact ? 5 : 2;
      ctx.strokeStyle = '#ffdbab'; ctx.stroke();
    }
    ctx.fillStyle = '#ffedce';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = compact ? 'bold 108px system-ui' : 'bold 74px "Times New Roman",serif';
    ctx.fillText(String(mark),0,compact ? 2 : 5,size*1.72);
    ctx.restore();
  }

  function paintSakura(root) {
    root.querySelectorAll('canvas.sk-gem').forEach(canvas => {
      const lv = Number(canvas.dataset.level), parts = canvas.dataset.parts;
      const ctx = canvas.getContext('2d');
      const compact = !!canvas.closest('.lv-mark, .tt-head');
      const [,,w,h] = sakuraFrames[frameFor(lv)];
      const zoom = 218 / Math.max(w,h);
      ctx.save(); ctx.clearRect(0,0,440,440); ctx.translate(220,220); ctx.scale(zoom,zoom);
      paintGem(ctx, lv, canvas.dataset.mark, parts === 'all' ? null : parts.split(','), compact);
      const edge = ctx.createRadialGradient(0,0,0,0,0,Math.max(w,h));
      edge.addColorStop(.8,'#000'); edge.addColorStop(1,'#0000');
      ctx.globalCompositeOperation = 'destination-in'; ctx.fillStyle = edge;
      ctx.fillRect(-w,-h,2*w,2*h); ctx.restore();
    });
  }
  sakuraAtlas.onload = () => paintSakura(document);

  const levelArt = (lv, opts) => `<div class="lvup-art sk-static" data-motion="${opts.motion}" aria-hidden="true">${emb(lv, opts)}</div>`;
  const filmArt = rank => `<div class="lvup-art sk-cinema">
    <canvas aria-label="Promozione a ${esc(rank.n)}"></canvas>
    <p class="sk-line"><b>Hana</b> «${esc(rank.line)}»</p>
  </div>`;

  // Scene Sakura. Ogni riproduzione ha orologio, audio e cancellazione propri.
  function sakuraCinema(canvas, line, i, level) {
    const c = canvas.getContext('2d');
    const durations=[1200,1200,1200,1200,1200,2600,2800,3100,3800,5400];
    const duration=()=>durations[i];
    let t=0, token=0, loaded=false, stopped=false, width,height,R;
    function badge(k,old){
      const lv = old ? sakuraRanks[i].from - 1 : level;
      paintGem(c,lv,lv,null);
    }
    const hue=['#b4e37c','#ffa447','#fd657e','#dfc8ff','#65edfe','#658aff','#d481ff','#ffc752','#caf4ff','#ff91cc'];
    const pi=Math.PI, turn=pi*2, clamp=x=>Math.min(1,Math.max(0,x)), smooth=x=>{x=clamp(x);return x*x*(3-2*x)};

    let seed=714;
    const random=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296};
    const dust=Array.from({length:185},()=>({a:random()*turn,b:random(),z:random(),d:random(),q:random()}));

    function dot(x,y,r,color,alpha=1){
     c.save(); c.globalAlpha=clamp(alpha); c.fillStyle=color; c.beginPath();c.arc(x,y,r,0,turn);c.fill();c.restore();
    }
    function glow(x,y,r,color,power){
     if(power<=0)return;
     const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(.34,color+'76');g.addColorStop(1,color+'00');
     c.save();c.globalAlpha=clamp(power);c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore();
    }
    function star(x,y,r,color,alpha){
     if(alpha<=0)return;
     glow(x,y,r*1.7,color,.34*alpha);
     c.save();c.translate(x,y);c.globalAlpha=clamp(alpha);c.fillStyle=color;c.beginPath();c.moveTo(0,-r);
     for(let j=0;j<4;j++){c.quadraticCurveTo(.09*r,-.09*r,r,0);c.rotate(pi/2)}
     c.closePath();c.fill();c.restore();
    }

    function arc(radius,angle,sweep,color,power,stroke){
     c.save();c.globalAlpha=clamp(power);c.lineWidth=stroke;c.strokeStyle=color;c.beginPath();c.arc(0,0,radius,angle,angle+sweep);c.stroke();c.restore();
    }
    function petal(p,x,y,u,weight=1){
     c.save();c.translate(x,y);c.rotate(p.a+u*(3.7+p.d*3));c.scale(1,Math.hypot(.14,Math.cos(8*u+p.a)));
     c.globalAlpha=weight*Math.sin(pi*u)*.82;
     const paint=c.createLinearGradient(-5,-6,4,8);paint.addColorStop(0,'#fff6dd');paint.addColorStop(.4,'#ffb3cf');paint.addColorStop(1,'#e43887');
     c.fillStyle=paint;c.beginPath();c.moveTo(0,8);
     c.bezierCurveTo(-10,2,-6,-10,-2,-7);c.lineTo(0,-5);c.lineTo(2,-7);c.bezierCurveTo(6,-10,10,2,0,8);c.fill();c.restore();
    }
    const prog=(a,b)=>clamp((t-a)/(b-a)),ease=(a,b)=>smooth(prog(a,b)),pulse=(at,span)=>Math.exp(-((t-at)**2)/(span**2));
    const polar=(a,r)=>[Math.cos(a)*r,Math.sin(a)*r];
    const gold='#ffe1a0',ice='#a4eaff',rose='#ff79b2';
    const beat=n=>[.585,.585,.585,.585,.585,.670,.679,.675,.724,.776][i]+n*[.075,.075,.075,.075,.075,.057,.055,.057,.046,.039][i];
    function finishPetals(){
     if(t<beat(0)-.12||t>=1)return;
     const radius=[0,97,104,101,104,106,108,105,104,103][i],end=beat(4);
     const sustain=i<5?.054:i<8?.044:.034;
     c.save();c.globalCompositeOperation='screen';
     for(let j=0;j<5;j++){
       const at=beat(j),a=-pi/2+j*turn/5,s=pulse(at,sustain)*(1-ease(.95,1));
       if(s<.003)continue;
       const [x,y]=polar(a,radius);
       glow(x,y,70,hue[i],s*.72);
       const [sx,sy]=polar(a-.28+ease(at-sustain*1.6,at+sustain*1.6)*.56,radius+4);
       star(sx,sy,(i<5?18:26),i===8?'#dffaff':'#fff3c9',s);
       beam(sx,sy,45,gold,.52*s,a+.45);
     }
     const seal=pulse(end+.021,.029)*(1-ease(.96,1));
     if(i>=3) {
       const y=[0,0,0,121,125,56,142,146,153,163][i];
       star(0,y,16+1.6*i,'#ffedbc',seal);
       beam(0,y,108,gold,seal*.57);
     }
     c.restore();
    }
    function flowingEdge(k,u){
     if(u<=0)return;
     if(u>=1){badge(k,false);return}
     const y=243-500*u,edge=x=>y+23*Math.cos(x/73+1.1*u)+.00085*x*x;
     const pts=Array.from({length:61},(_,n)=>[n*8-240,edge(n*8-240)]);
     c.save();c.beginPath();c.moveTo(-240,260);
     for(const p of pts)c.lineTo(...p);
     c.lineTo(240,260);c.closePath();c.clip();badge(k,false);c.restore();
     const amount=Math.sin(pi*u);
     for(const w of [19,8,2])stroke(pts,w>2?hue[k]:gold,amount*1.38/w,w);
     const x=314*(u-.5);
     star(x,edge(x),22,gold,amount);
     beam(x,edge(x),142,gold,amount*.8);
    }
    function stroke(pts,color,alpha,w=1){
     c.save();c.lineWidth=w;c.lineJoin='round';c.lineCap='round';c.globalAlpha=clamp(alpha);c.strokeStyle=color;
     c.beginPath();for(const [x,y] of pts)c.lineTo(x,y);c.stroke();c.restore();
    }
    function beam(x,y,r,color,intensity,rotation=0){
     if(intensity<.001)return;
     c.save();c.translate(x,y);c.rotate(rotation);c.scale(1,.042);glow(0,0,r,color,intensity);
     c.scale(1,.18);glow(0,0,r*.86,'#fffada',intensity);c.restore();
    }
    function gem(x,y,r,a,tint,alpha){
     if(r<.1||alpha<.004)return;
     c.save();c.translate(x,y);c.rotate(a*.36);c.scale(r,r);
     const project=([X,Y,Z])=>{
       const z=X*Math.sin(a)+Z*Math.cos(a),q=4/(4+z*.87+Y*.36);
       return [q*(X*Math.cos(a)-Z*Math.sin(a)),q*(Y*.94-z*.34),z*.87+Y*.36];
     };
     let pts=Array.from({length:6},(_,n)=>project([.53*Math.cos(n*pi/3),-.17,.53*Math.sin(n*pi/3)]));
     const top=project([0,-1.15,0]),bot=project([0,1.3,0]);
     let faces=[];
     for(let n=0;n<6;n++)for(const p of [top,bot])faces.push([pts[n],pts[(n+1)%6],p]);
     const depth=f=>f[0][2]+f[1][2]+f[2][2];
     faces.sort((a,b)=>depth(b)-depth(a));
     c.globalCompositeOperation='source-over';c.globalAlpha=clamp(alpha);
     for(const [u,v,w] of faces){
       c.beginPath();c.moveTo(u[0],u[1]);c.lineTo(v[0],v[1]);c.lineTo(w[0],w[1]);c.closePath();
       const g=c.createLinearGradient(u[0],u[1],w[0],w[1]);
       g.addColorStop(0,u[2]<v[2]?'#fffffb':tint);g.addColorStop(1,w===top?'#fffade':u[2]<v[2]?tint:'#4e2974');
       c.fillStyle=g;c.fill();c.strokeStyle='#fffbecaa';c.lineWidth=.025;c.stroke();
     }
     c.restore();
    }
    function burst(start,end,tint,total,pink=false){
     const u=prog(start,end); if(u<=0||u>=1)return;
     for(let n=0;n<total;n++){
       const p=dust[n],q=clamp((u-.17*p.d)/.83),a=p.a+.21*q;
       const z=1/(1.14+.6*p.q-.78*q),travel=(1-Math.exp(-4*q))*(155+409*p.b);
       const x=Math.cos(a)*travel*z,y=Math.sin(a)*travel*z+q*q*155-89*q;
       const opacity=(1-smooth((q-.35)/.65))*clamp(8*q);
       if(pink&&n%4===0){
         c.save();c.translate(x,y);c.scale(z*(.45+p.q),z*(.45+p.q));petal(p,0,0,q);c.restore();
       }else if(!pink&&n%7===0)gem(x,y,z*(5+p.d*10),p.a+q*7,tint,opacity);
       else if(n%3===0)star(x,y,(5+p.q*10)*z,'#fff2d6',opacity);
       else stroke([[x,y],[x-Math.cos(a)*(1-q)*23,y-Math.sin(a)*(1-q)*23]],tint,opacity*.88,1.4);
     }
    }
    function seal(){
     const tint=hue[i],fade=ease(.03,.24)*(1-ease(.52,.81)),form=ease(.16,.635),finish=ease(.44,.67);
     const old=1-ease(.125,.395);
     c.save();c.globalAlpha=old;badge(i-1,true);c.restore();
     glow(0,0,245,tint,.28*fade);
     const amount=i===6?5:i===7?7:3;
     const rad=170-63*form;
     if(i===5){
      for(let n=-1;n<=1;n++){
       const theta=.3+n+6*t,radial=220+n*14-42*finish;
       c.save();c.rotate(-.19+(n*.68-.94+t*1.6)*(1-finish));c.scale(1,.35-.11*finish);
       arc(radial,theta,5.6,tint,fade,3);arc(radial-5,theta,5.6,'#fffae4',fade,1.5);
       star(...polar(theta+5.6,radial),14,gold,fade);
       c.restore();
      }
     }else if(i===6){
      for(let n=0;n<2;n++){
        const r=176+n*25-(24+n*25)*finish;
        arc(r,0,turn,gold,.82*fade,1.1);
        const points=Array.from({length:6},(_,j)=>polar(j*2*turn/5-pi/2+(n?1:-1)*(1.56-2.1*t)*(1-finish),r));
        stroke(points,n?gold:tint,fade*.9,1.65);
        for(let j=0;j<5;j++)star(...points[j],10,gold,fade);
      }
     }else{
       for(const side of [-1,1]){
        c.save();c.scale(side,1);
        const tip=2.52*ease(.06,.597),radius=166-14*finish;
        arc(radius,pi/2,tip,gold,fade,1.75);
        star(...polar(pi/2+tip,radius),17,gold,fade);
        for(let n=0;n<10;n++){
          const a=pi/2+.52+.184*n,p=fade*smooth((tip-.52-.184*n)/.225);
          if(!p)continue;
          c.save();c.translate(...polar(a,radius));c.rotate(a+pi/2+(n%2?-.59:.59)*p);
          c.scale(p,p);
          const leaf=c.createLinearGradient(0,-6,0,6);leaf.addColorStop(0,'#ffbd50');leaf.addColorStop(.48,'#fffada');leaf.addColorStop(.51,'#e7952a');leaf.addColorStop(1,'#ffdc84');
          c.beginPath();c.moveTo(0,0);c.bezierCurveTo(8,-9,24,-6,34,0);c.bezierCurveTo(24,5,10,9,0,0);c.fillStyle=leaf;c.globalAlpha=p;c.fill();c.restore();
        }
        c.restore();
       }
     }
     flowingEdge(i,ease(.38,.72));
     for(let n=0;n<amount;n++){
       const a=turn*n/amount-pi/2-(1-form)*3.95,dist=rad+(1-ease(.05,.4))*135;
       let [x,y]=polar(a,dist);
       if(i===5){y=y*.43-x*.19}
       if(i===7){
         const side=Math.sign(n-3),offset=Math.abs(n-3);
         const v=ease(.115+.028*offset,.625+.015*offset);
         const angle=pi*.5+v*(pi-.138*offset);
         x=side*Math.cos(angle)*(178+11*offset);y=172*Math.sin(angle)-10*v+offset*9;
       }
       const p=fade*(1-ease(.535,.692)),size=18+5*Math.cos(a);
       glow(x,y,50,tint,p*.65);gem(x,y,size,a*2+form*2.7,tint,p);
     }
     burst(.594,.904,tint,46);
     if(i===7)beam(0,-161,190,gold,pulse(.666,.044));
    }
    function fracture(){
     const charge=ease(.03,.34),breakup=prog(.32,.68),hit=pulse(.36,.045);
     const split=breakup*breakup,fade=1-ease(.45,.65);
     glow(0,0,330,ice,charge*.36*(1-ease(.55,.97)));
     if(t<=.32)badge(7,true);
     for(let n=0;n<10;n++){
       const a=-pi/2+turn*n/10+.055;
       const crack=(j)=>{const a=-pi/2+turn*j/10+.055;return [[0,0],polar(a,55),polar(a+.09,98),polar(a-.048,133),polar(a,304)]};
       const l=crack(n),r=crack(n+1);
       c.save();c.translate(...polar(a+pi/10,split*(460+180*dust[n].z)));c.rotate(split*(n%2?.72:-.72));
       if(breakup>0&&fade>0){
         c.save();c.beginPath();for(const p of [...l,...r.reverse()])c.lineTo(...p);c.closePath();c.clip();c.globalAlpha=fade;badge(7,true);c.restore();
       }
       if(fade>0){
        c.save();c.beginPath();c.arc(0,0,201*ease(.07+n*.01,.305+n*.002),0,turn);c.clip();
        stroke(l,ice,charge*.48*fade,5);stroke(l,'#ffffff',charge*fade,1.6);c.restore();
       }
       c.restore();
     }
     beam(0,0,730,ice,hit,-.17);glow(0,0,252,'#e1fdff',hit*.63);
     burst(.34,.79,ice,84);
     const build=ease(.455,.74);
     for(let j=0;j<10;j++){
       const a=j*turn/10-pi/2;
       const d=(j%5)*.009,u=ease(.425+d,.67+d),r=334-190*u;
       const size=Math.sin(pi*u);
       stroke([polar(a,r),polar(a,r+65*size)],ice,.65*size,1.6);
       gem(...polar(a,r),24+28*u,a*2.8+u*3,ice,size);
     }
     if(build>0){
        c.save();c.beginPath();
        for(let n=0;n<20;n++)c.lineTo(...polar(-pi/2+n*pi/10,build*258*(n%2===0?1.32:1)));
        c.closePath();c.clip();badge(8,false);c.restore();
     }
     const blast=pulse(.7,.058);
     for(let n=0;n<5;n++)beam(0,0,356,ice,blast*.29,n*pi/5-pi/2);
     arc(140+260*ease(.65,.97),0,turn,'#ddfaff',blast,2);
    }
    function eclipse(){
     const rise=ease(.025,.328),dark=ease(.22,.38)*(1-ease(.54,.71)),sun=ease(.15,.34)*(1-ease(.58,.83));
     const impact=pulse(.615,.05),bloom=ease(.58,.80);
     if(t<.32){c.save();c.globalAlpha=1-ease(.12,.32);badge(8,true);c.restore()}
     const r=143-96*ease(.39,.60)+165*bloom;
     glow(0,0,330,rose,sun*.78);
     if(t<.68){
       c.save();c.globalCompositeOperation='source-over';
       const y=-476*(1-rise);
       dot(0,y,r,'#120718',rise*(1-ease(.56,.68)));
       c.translate(0,y);arc(r,.27,pi-.54,gold,.72*rise*(1-ease(.235,.34)),1.6);c.restore();
     }
     if(sun>0){
       for(let j=0;j<88;j++){
         const p=dust[j],a=p.a+t*.7,L=(12+98*p.b)*(.86+.14*Math.cos(t*22+p.a));
         stroke([polar(a,r),polar(a,r+L)],j%2?gold:rose,dark*p.z*.4,.6+p.q);
       }
       const sweep=ease(.16,.34)*turn;
       for(const w of [28,11,4,1.5])arc(r,-pi/2,sweep,w>5?rose:gold,sun*2.4/w,w);
       arc(r+12,pi/2-t*3,sweep,gold,sun*.65,1);
       star(...polar(-pi/2+sweep,r),30,'#ffffe3',sun);
     }
     for(let j=0;j<5;j++){
       const target=-pi/2+j*turn/5,progress=prog(.16+j*.016,.61);
       const a=target-3.85*(1-smooth(progress)),rad=50+355*(1-progress**2);
       const p=Math.sin(pi*progress);
       if(p>0){
         for(let q=1;q<=34;q++){
           const tail=q/34,prev=Math.max(0,progress-tail*.132);
           dot(...polar(target-3.85*(1-smooth(prev)),50+355*(1-prev**2)),3.45*(1-tail),j%2?gold:rose,p*(1-tail));
         }
         star(...polar(a,rad),26,'#fff7dd',p);
       }
     }
     if(t>=.80)badge(9,false);
     else if(bloom>0){
       for(let n=0;n<5;n++){
        const a=-pi/2+turn*n/5,amount=ease(.572+.02*n,.72+.02*n);
        if(!amount)continue;
        c.save();c.beginPath();c.moveTo(0,0);c.arc(0,0,242*amount,a-pi/5-.004,a+pi/5+.004);c.closePath();c.clip();badge(9,false);c.restore();
       }
     }
     beam(0,0,690,'#fff0bd',impact);glow(0,0,245,'#fff2db',impact);
     burst(.606,.951,rose,118,true);
     for(let n=0;n<40;n++){
       const p=dust[83+n],u=clamp((t-.05-.42*p.b)/.51);
       if(!u||u===1)continue;
       let x=(p.q-.5)*1220+74*Math.sin(6*u+p.a),y=-325+713*u;
       const alpha=smooth((Math.hypot(x,y)-72)/61)*(1-smooth((y-190)/45)*smooth((267-Math.abs(x))/54)*ease(.59,.77));
       c.save();c.translate(x,y);let size=1+p.d*1.6;c.scale(size,size);petal(p,0,0,u,alpha);c.restore();
     }
     const curtain=ease(.02,.16)*(1-ease(.61,.86));
     if(curtain){
       c.save();c.globalCompositeOperation='source-over';c.fillStyle='#0c0112';c.setTransform(1,0,0,1,0,0);
       const bar=canvas.height*.105*curtain;c.fillRect(0,0,canvas.width,bar);c.fillRect(0,canvas.height-bar,canvas.width,bar);c.restore();
     }
    }
    function draw(){
     if(!loaded||!width)return;
     const k=i,eff=.36+.065*k, phase=prog, f=ease(.32,.68), spark=Math.sin(pi*phase(.29,.64));

     const color=hue[k],oldHue=hue[Math.max(0,k-1)];
     c.save();c.fillStyle='#1b021b';c.fillRect(0,0,width,height);
     c.translate(width/2,height/2);c.scale(R/200,R/200);
     c.globalCompositeOperation='screen';
     glow(0,-20,400,oldHue,.13*(1-f));glow(0,-18,414,color,.14*f);
     for(const p of dust){
       const x=(p.q-.5)*1220,y=(p.b-.5)*490,light=.26+.15*Math.cos(8*t+p.a);
       if(Math.hypot(x,y)<190)continue;
       if(p.z<.12)star(x,y,3+p.d*6,'#ffe1ac',light*1.6);else dot(x,y,.45+p.d*1.2,'#fce5cc',light);
     }
     if(i===9)eclipse();
     else if(i===8)fracture();
     else if(i>=5)seal();
     else{
     const ring=smooth(phase(.04,.44)), ang=-pi/2+ring*1.45;
     if(t>0&&t<1){
       for(let j=0;j<5;j++){
        const theta=ang+j*turn/5,rad=187-133*ring,amount=Math.sin(pi*ring);
        arc(rad,theta-.84,.84,'#ffdea4',.7*amount,1.3);
        star(rad*Math.cos(theta),rad*Math.sin(theta),13,'#fff2cd',amount);
       }
     }
     c.globalCompositeOperation='source-over';
     const b=239*f;
     if(f<1){
       c.save();c.beginPath();c.rect(-220,-220,440,440);c.arc(0,0,b,0,turn,true);c.clip('evenodd');badge(i-1,true);c.restore();
     }
     if(f>0){
       c.save();c.beginPath();c.arc(0,0,b,0,turn);c.clip();badge(i,false);c.restore();
     }
     c.globalCompositeOperation='screen';
     if(f>0&&f<1){
       const power=Math.sin(pi*f);
       for(const thickness of [34,15,5,1.6])arc(b,0,turn,thickness>5?color:'#fff1c6',power*3/thickness,thickness);
       for(let j=0;j<5;j++){let a=-pi/2+j*turn/5;star(b*Math.cos(a),b*Math.sin(a),20,'#fff6d8',power)}
     }
     if(t>0&&t<1){
      glow(0,0,155,'#fff1c7',.48*spark);
      for(let n=0;n<Math.round(139*eff);n++){
        let p=dust[n],u=clamp((t-.05-.12*p.d)/.29),a=p.a+u*1.2,r=35+(1-u*u)*260*p.b;
        if(u<1)dot(Math.cos(a)*r,Math.sin(a)*r,1+p.q*1.65,'#ffe8b8',Math.sin(u*pi)*.91);
        u=clamp((t-.42-.11*p.z)/(.33+.14*p.d));if(!u||u===1)continue;
        const v=(180+365*p.b)*(1-Math.exp(-3.2*u)),z=1/(1.35+(p.z-.5)*u),x=Math.cos(p.a)*v*z,y=Math.sin(p.a)*v*z+115*u*u-51*u;
        if(n%4===0)star(x,y,3+9*p.d,'#fff4cd',Math.sin(pi*u));else dot(x,y,p.q*2+.6,p.d<.4?color:'#ffe5ae',Math.sin(pi*u));
      }
     }
     }
     finishPetals();
     c.restore();

     line.style.opacity=String(ease(beat(2),.968));
    }

    function resize(){
     width=canvas.clientWidth;height=canvas.clientHeight;if(!width)return;
     const dpr=Math.min(2.5,window.devicePixelRatio||1);canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
     c.setTransform(dpr,0,0,dpr,0,0);R=Math.min(width*.44,height*.405);draw();
    }
    let audio,voices=[];
    function silence(){
     for(const v of voices){try{v.stop()}catch{}}
     voices=[];
    }
    function score(){
     silence();
     if(!S().settings.sound||!window.AudioContext||!(A.motion() === 'full'))return;
     try{
     audio=ac=ac||new window.AudioContext();audio.resume().catch(()=>{});
     const now=audio.currentTime;
     function note(at,freq,vol,len,slide=1){
       if(t>at)return;
       const o=audio.createOscillator(),g=audio.createGain(),start=now+(at-t)*duration()/1000;

       o.frequency.setValueAtTime(freq,start);o.frequency.exponentialRampToValueAtTime(freq*slide,start+len*.66);
       g.gain.setValueAtTime(.0001,start);g.gain.linearRampToValueAtTime(vol,start+.024);
       g.gain.exponentialRampToValueAtTime(.0001,start+len);
       o.connect(g);g.connect(audio.destination);o.start(start);o.stop(start+len+.01);voices.push(o);
     }
     const when=i===9?.615:i===8?.7:i>=5?.62:.47;
     if(i===9){
       note(.045,146.83,.061,2.4,.75);note(.12,220,.045,2.25,.84);
       [293.66,440,587.33,659.26,880].forEach((f,j)=>note(.31+j*.058,f,.032,1.05));
     }else if(i===8){
       note(.02,147,.063,1.25,2.2);note(.35,170,.105,1,.28);
       for(let j=0;j<12;j++)note(.35+.012*j,970+2300*dust[j].q,.017,.24,.68);
     }else [392,494,587].forEach((f,j)=>note(.09+.11*j,f,.034,.51));
     if(i>=5)note(when,196,.049,1.1,.5);
     const base=i===9?293.66:i===8?392:i===6?415.30:523.25;
     note(when,base,.037,.89);
     const chord=[1,1.25,1.5,2,2.5];
     chord.forEach((ratio,j)=>{
       let at=beat(j)-.016*1000/duration();
       note(at,base*ratio,.028,j===4?1.12:.64);note(at,base*ratio*2.004,.005,.35);
     });
     if(i>=5)note(beat(4),base*.5,.029,.96);
     }catch{/* audio non disponibile */}
    }

    let start;
    const frame = now => {
      if (stopped || !canvas.isConnected) return;
      t = (A.motion() === 'full') ? clamp((now-start)/duration()) : 1;
      draw();
      if (t < 1) token=requestAnimationFrame(frame);
    };
    const run = () => {
      if (stopped || !canvas.isConnected) return;
      loaded=true;
      resize();
      if (!(A.motion() === 'full') || !sakuraAtlas.naturalWidth) { t=1; draw(); return; }
      start=performance.now();
      score();
      token=requestAnimationFrame(frame);
    };
    if (sakuraAtlas.complete) run();
    else {
      sakuraAtlas.addEventListener('load',run,{once:true});
      sakuraAtlas.addEventListener('error',run,{once:true});
    }
    window.addEventListener('resize',resize);
    return () => {
      stopped=true;
      cancelAnimationFrame(token);
      silence();
      window.removeEventListener('resize',resize);
      sakuraAtlas.removeEventListener('load',run);
      sakuraAtlas.removeEventListener('error',run);
    };
  }

  A.Sakura = { ranks: sakuraRanks, emb, paint: paintSakura, levelArt, filmArt, cinema: sakuraCinema };
})();
