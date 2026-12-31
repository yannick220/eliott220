'use strict';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const calme=matchMedia('(prefers-reduced-motion:reduce)').matches;
const borne=(v,a,b)=>Math.min(b,Math.max(a,v)),fr=(n,d=1)=>n.toFixed(d).replace('.',',');
const NS='http://www.w3.org/2000/svg',svg=(t,a={},p)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);p&&p.append(e);return e};

/* Ressort : toute valeur animée du site passe par ici */
class Ressort{
  constructor(x=0,k=170,c=14){this.x=this.but=x;this.v=0;this.k=k;this.c=c}
  pas(dt){if(calme){this.x=this.but;this.v=0;return this.x}
    for(let i=0;i<2;i++){const h=dt/2;this.v+=(this.k*(this.but-this.x)-this.c*this.v)*h;this.x+=this.v*h}return this.x}
}
/* Une seule boucle ; chaque scène ne tourne que lorsqu'elle est à l'écran */
const scenes=[];
function scene(el,pas){const s={pas,vu:false,entree:null,deja:false};scenes.push(s);
  new IntersectionObserver(e=>{s.vu=e[e.length-1].isIntersecting},{rootMargin:'60px'}).observe(el);
  new IntersectionObserver(e=>{if(e.some(x=>x.isIntersecting)&&!s.deja){s.deja=true;s.entree&&s.entree()}},{threshold:.35}).observe(el);return s}
let avant=performance.now();
requestAnimationFrame(function tour(t){const dt=Math.min(.032,(t-avant)/1000);avant=t;for(const s of scenes)if(s.vu)s.pas(dt,t/1000);requestAnimationFrame(tour)});

/* ---------- Profil : lettres sur ressorts ---------- */
{
  const zone=$('#profil'),portrait=$('.portrait'),disc=$('.disc'),L=[];
  $$('.word').forEach((w,m)=>{const t=w.textContent;w.textContent='';[...t].forEach((c,i)=>{const e=document.createElement('span');e.textContent=c;w.append(e);
    const l={e,x:new Ressort(0,190,13),y:new Ressort(0,190,13),r:new Ressort(0,150,10),s:new Ressort(1,260,12),att:.05+(m*5+i)*.045};
    if(!calme){l.y.x=-innerHeight*(.7+Math.random()*.4);l.x.x=(Math.random()-.5)*260;l.r.x=(Math.random()-.5)*170}
    L.push(l);e.addEventListener('pointerdown',()=>{l.y.v-=1500;l.r.v+=(Math.random()-.5)*1400;l.s.v-=7})})});
  let mx=-9999,my=-9999,px=0,py=0,T=0;
  const mesure=()=>{const z=zone.getBoundingClientRect();L.forEach(l=>{const t=l.e.style.transform;l.e.style.transform='none';const b=l.e.getBoundingClientRect();l.e.style.transform=t;l.cx=b.left-z.left+b.width/2;l.cy=b.top-z.top+b.height/2;l.ray=b.height*.62})};
  mesure();addEventListener('resize',mesure);document.fonts.ready.then(mesure);
  zone.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;const z=zone.getBoundingClientRect();mx=e.clientX-z.left;my=e.clientY-z.top;px=mx/z.width-.5;py=my/z.height-.5});
  zone.addEventListener('pointerleave',()=>{mx=my=-9999;px=py=0});
  const mont=new Ressort(calme?0:1,90,11),dx=new Ressort(0,60,12),dy=new Ressort(0,60,12),ds=new Ressort(calme?1:0,110,12);
  scene(zone,dt=>{T+=dt;const sc=borne(scrollY/zone.offsetHeight,0,1);
    L.forEach((l,i)=>{if(T<l.att)return;const ex=l.cx-mx,ey=l.cy-my,d=Math.hypot(ex,ey),f=Math.max(0,1-d/(l.ray*1.7));
      l.x.but=d?ex/d*f*l.ray*.75:0;l.y.but=(d?ey/d*f*l.ray*.75:0)-(calme?0:sc*innerHeight*(.12+.1*(i%3)));l.r.but=ex*f*.12+(calme?0:sc*(i%2?26:-22));
      const s=l.s.pas(dt);l.e.style.transform=`translate(${l.x.pas(dt)}px,${l.y.pas(dt)}px) rotate(${l.r.pas(dt)}deg) scale(${2-s},${s})`});
    if(T>.35){mont.but=0;ds.but=1}dx.but=px*-34;dy.but=py*-14;const a=dx.pas(dt),b=dy.pas(dt),m=mont.pas(dt);
    portrait.style.transform=`translate(${a}px,${Math.max(0,m*105)}%) translateY(${Math.max(0,b+8)}px) scale(${1+sc*.12},${1+sc*.12-Math.min(0,m)*.3})`;
    disc.style.transform=`translate(${-a*.6}px,${-sc*60}px) scale(${Math.max(0,ds.pas(dt))+sc*.5})`;
  });
}

/* ---------- Navigation ---------- */
{
  const nav=$('#nav'),i=$('i',nav),A=$$('a',nav),S=A.map(a=>$(a.getAttribute('href'))),g=new Ressort(0,260,22),d=new Ressort(0,210,15);let pret=false;
  scene(nav,dt=>{let n=0;S.forEach((s,k)=>{if(s.getBoundingClientRect().top<=innerHeight*.4)n=k});if(innerHeight+scrollY>=document.documentElement.scrollHeight-4)n=S.length-1;
    A.forEach((a,k)=>{a.classList.toggle('on',k===n);k===n?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current')});
    const a=A[n];g.but=a.offsetLeft;d.but=a.offsetLeft+a.offsetWidth;if(!pret){g.x=g.but;d.x=d.but;pret=true}
    i.style.transform=`translateX(${g.pas(dt)}px)`;i.style.width=Math.max(20,d.pas(dt)-g.x)+'px'}).vu=true;
}

/* ---------- Pile de projets ---------- */
{
  const E=$$('.scene'),I=E.map(e=>$('.in',e));
  const cale=()=>E.forEach((e,k)=>e.style.top=Math.min(0,innerHeight-e.offsetHeight)+'px');cale();addEventListener('resize',cale);new ResizeObserver(cale).observe($('#projets'));
  if(!calme)scene($('#projets'),()=>E.forEach((e,k)=>{const n=E[k+1]||$('#parcours'),p=borne(1-n.getBoundingClientRect().top/innerHeight,0,1);
    I[k].style.transform=p>0&&p<1?`scale(${1-p*.1}) rotate(${p*(k%2?1.6:-1.6)}deg)`:'';}));
}

/* ---------- Loops : la chaîne se referme ---------- */
{
  const box=$('#chaine'),aide=$('#chaine-aide'),s=svg('svg',{viewBox:'-300 -300 600 600'},box),fil=svg('path',{fill:'none',stroke:'#f6bf37','stroke-width':6,'stroke-linecap':'round','stroke-dasharray':'2 17'},s);
  const C=['#f6bf37','#ff6b4a','#48c9b0','#b084f5','#ff9ec4','#5ab0ff','#9ad94f','#ffd9a0'],N=['Milo','Jade','Sacha','Lina','Noé','Inès','Tom','Zoé'];
  let J=[],rot=0,vit=.09;const bouton=document.createElement('button');bouton.className='btn';bouton.id='rejouer';bouton.textContent='Relancer la partie';bouton.hidden=true;box.append(bouton);
  const vivants=()=>J.filter(j=>!j.out);
  function place(){const V=vivants();V.forEach((j,k)=>{let b=k/V.length*Math.PI*2-Math.PI/2;j.a.but=b;j.R.but=V.length===1?0:205;j.T.but=V.length===1?1.7:1+(8-V.length)*.05})}
  function lance(){J.forEach(j=>j.g.remove());J=C.map((c,k)=>{const g=svg('g',{class:'jr',tabindex:0,role:'button','aria-label':'Éliminer '+N[k]},s);
      const corps=svg('path',{class:'corps',fill:c,d:k%3===0?'M-46 6C-50-34-22-50 4-48 34-46 50-24 46 8 43 38 22 49-4 47-30 46-43 34-46 6Z':k%3===1?'M-44-14C-38-42-14-50 10-46 40-41 50-14 44 14 38 42 12 50-12 46-40 41-50 14-44-14Z':'M-48 0C-46-30-28-46 0-48 30-46 46-30 48 0 46 32 30 46 0 48-30 46-46 30-48 0Z'},g);
      const y=svg('g',{},g);[-16,16].forEach(x=>svg('circle',{cx:x,cy:-6,r:13,fill:'#fff'},y));const p=svg('g',{},y);[-16,16].forEach(x=>svg('circle',{cx:x,cy:-6,r:6.5,fill:'#151714'},p));
      const b=svg('path',{fill:'none',stroke:'#151714','stroke-width':5,'stroke-linecap':'round',d:'M-9 21Q0 28 9 21'},g);
      const j={k,n:N[k],g,y,p,b,a:new Ressort(k/8*6.283-1.57,70,11),R:new Ressort(calme?205:0,120,11),T:new Ressort(calme?1:0,190,12),cl:Math.random()*4,out:0,x:0,Y:0};
      const tue=()=>elimine(j);g.addEventListener('click',tue);g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();tue()}});return j});
    bouton.hidden=true;place();aide.textContent='Chacun surveille sa cible. Touchez un joueur pour l’éliminer.'}
  function elimine(j){const V=vivants();if(j.out||V.length<2)return;const k=V.indexOf(j),ch=V[(k-1+V.length)%V.length],ci=V[(k+1)%V.length];
    j.out=.001;j.vx=j.x*1.2+(Math.random()-.5)*160;j.vy=-620;j.vr=(Math.random()-.5)*700;j.r=0;j.g.removeAttribute('tabindex');s.append(j.g);
    j.p.remove();$$('circle',j.y).forEach(c=>c.remove());[-16,16].forEach(x=>svg('path',{d:`M${x-8}-14l16 16m0-16l-16 16`,stroke:'#151714','stroke-width':5,'stroke-linecap':'round'},j.y));j.b.setAttribute('d','M-9 26Q0 16 9 26');
    ch.T.v+=9;ch.b.setAttribute('d','M-12 17Q0 36 12 17Z');ch.b.setAttribute('fill','#151714');setTimeout(()=>{ch.b.setAttribute('fill','none');ch.b.setAttribute('d','M-9 21Q0 28 9 21')},900);
    const n=V.length-1;place();
    aide.textContent=n===1?`${ch.n} remporte la partie.`:`${ch.n} élimine ${j.n} et récupère sa cible : ${ci.n}. Encore ${n} en jeu.`;
    if(n===1)setTimeout(()=>{bouton.hidden=false;bouton.style.top='88%'},calme?0:900)}
  bouton.addEventListener('click',lance);lance();const Tb=J.map(j=>j.T.but);J.forEach(j=>{if(!calme)j.T.but=0});
  const sc=scene(box,(dt,t)=>{if(!calme)rot+=vit*dt;const V=vivants();
    J.forEach(j=>{if(j.out){if(calme){j.g.style.display='none';return}j.out+=dt;j.vy+=1900*dt;j.x+=j.vx*dt;j.Y+=j.vy*dt;j.r+=j.vr*dt;j.g.setAttribute('transform',`translate(${j.x} ${j.Y}) rotate(${j.r}) scale(${1-Math.min(.4,j.out*.4)})`);if(j.out>1.6)j.g.style.display='none';return}
      const a=j.a.pas(dt)+rot,R=j.R.pas(dt);j.x=Math.cos(a)*R;j.Y=Math.sin(a)*R;const T=Math.max(0,j.T.pas(dt)),e=borne(j.T.v*.03,-.25,.25);
      j.g.setAttribute('transform',`translate(${j.x} ${j.Y+(calme?0:Math.sin(t*2.2+j.k*1.7)*4)}) scale(${T*(1-e)} ${T*(1+e)})`);
      j.cl-=dt;if(j.cl<-.12)j.cl=1.5+Math.random()*4;j.y.setAttribute('transform',j.cl<0&&!calme?'translate(0 -5) scale(1 .12)':'')});
    V.forEach((j,k)=>{const c=V[(k+1)%V.length],d=Math.hypot(c.x-j.x,c.Y-j.Y)||1;j.p.setAttribute('transform',V.length>1?`translate(${(c.x-j.x)/d*6} ${(c.Y-j.Y)/d*6})`:'')});
    fil.setAttribute('d',V.length>1?V.map((j,k)=>(k?'L':'M')+j.x.toFixed(1)+' '+j.Y.toFixed(1)).join('')+'Z':'');fil.setAttribute('stroke-dashoffset',calme?0:-t*38)});
  sc.entree=()=>J.forEach((j,k)=>setTimeout(()=>{if(!j.out)place(),J.slice(k+1).forEach(o=>{if(o.T.x<.05&&!o.out)o.T.but=0})},calme?0:k*70));
}

/* ---------- GOAT : modeler la piste ---------- */
{
  const cv=$('#piste'),c=cv.getContext('2d'),zone=$('.piste'),P=$('#prises'),oT=$('#c-t'),oR=$('#c-r'),oV=$('#c-v'),aide=$('#piste-aide');
  const X=[0,.25,.5,.75,1],H=[.12,.34,.5,.66,.86].map(v=>new Ressort(v,220,15));let W=0,Ht=0,dpr=1,Y=[],rec=null,trace=[],neige=[],etat='attente',pause=.6,x=0,v=0,T=0,fete=0;
  const N=160,taille=()=>{dpr=Math.min(2,devicePixelRatio||1);W=zone.clientWidth;Ht=zone.clientHeight;cv.width=W*dpr;cv.height=Ht*dpr};taille();new ResizeObserver(taille).observe(zone);
  const B=[1,2,3].map(k=>{const b=document.createElement('button');b.setAttribute('role','slider');b.setAttribute('aria-label','Hauteur du piquet '+k);b.setAttribute('aria-valuemin',5);b.setAttribute('aria-valuemax',95);P.append(b);
    const fixe=n=>{H[k].but=borne(n,.05,.95);b.setAttribute('aria-valuenow',Math.round((1-H[k].but)*100));depart(.35)};b.setAttribute('aria-valuenow',Math.round((1-H[k].but)*100));
    b.addEventListener('pointerdown',e=>{b.setPointerCapture(e.pointerId);e.preventDefault()});b.addEventListener('pointermove',e=>{if(b.hasPointerCapture(e.pointerId)){const r=zone.getBoundingClientRect();fixe((e.clientY-r.top)/r.height)}});
    b.addEventListener('keydown',e=>{const d={ArrowUp:-.04,ArrowDown:.04}[e.key];if(d){e.preventDefault();fixe(H[k].but+d)}});return b});
  function depart(p){etat='attente';pause=p;x=0;v=0;T=0;trace=[]}
  function courbe(){/* interpolation monotone par morceaux, sans dépassement */
    const h=H.map(r=>r.x),d=[];for(let i=0;i<4;i++)d[i]=(h[i+1]-h[i])/.25;const m=[d[0]];for(let i=1;i<4;i++)m[i]=d[i-1]*d[i]<=0?0:2*d[i-1]*d[i]/(d[i-1]+d[i]);m[4]=d[3];
    Y=[];for(let n=0;n<=N;n++){const u=n/N*4,i=Math.min(3,u|0),t=u-i,t2=t*t,t3=t2*t;Y[n]=(2*t3-3*t2+1)*h[i]+(t3-2*t2+t)*.25*m[i]+(-2*t3+3*t2)*h[i+1]+(t3-t2)*.25*m[i+1]}}
  const haut=u=>{const n=borne(u,0,1)*N,i=Math.min(N-1,n|0);return Y[i]+(Y[i+1]-Y[i])*(n-i)};
  /* échelle : 220 m de large, 75 m de haut */
  const pente=u=>Math.atan((haut(u+.006)-haut(u-.006))*75/((Math.min(1,u+.006)-Math.max(0,u-.006))*220));
  const teinte=q=>q<.5?`rgb(${46+(q*2)*70},${124+(q*2)*56},${214-(q*2)*160})`:`rgb(${116+(q-.5)*2*124},${180-(q-.5)*2*47},${54-(q-.5)*2*23})`;
  const sc=scene(zone,(dt,t)=>{H.forEach(h=>h.pas(dt));courbe();B.forEach((b,i)=>{b.style.left=X[i+1]*100+'%';b.style.top=haut(X[i+1])*100+'%'});
    if(etat==='attente'){pause-=dt;if(pause<0&&sc.deja)etat='descente'}
    if(etat==='descente'){const pas=4;for(let k=0;k<pas;k++){const h=dt/pas,a=pente(x);v+=(9.81*Math.sin(a)-.35*Math.cos(a)-.0022*v*v)*h*2.2;if(v<1.2&&Math.sin(a)>-.02)v=1.2;x+=v*Math.cos(a)/220*h*2.2;T+=h*2.2}
      if(v<=0){etat='bloque';pause=1.6;aide.textContent='La bosse est trop haute, le skieur s’arrête. Baissez un piquet.'}
      trace.push([x,Math.min(1,Math.max(0,v)/32)]);if(!calme&&v>9)for(let i=0;i<2;i++)neige.push({x:x*W,y:haut(x)*Ht,vx:-v*3+Math.random()*40,vy:-30-Math.random()*v*5,l:.6});
      if(x>=1){etat='arrivee';pause=1.8;x=1;if(rec===null||T<rec-.005){if(rec!==null){fete=1;aide.textContent=`Record battu : ${fr(rec-T,2)} s de mieux.`}rec=T;oR.textContent=fr(rec,2)+' s'}}
    }else if(etat!=='attente'){pause-=dt;if(pause<0&&!calme)depart(.4)}
    oT.textContent=fr(T,1)+' s';oV.textContent=Math.round(Math.max(0,etat==='descente'?v:0)*3.6)+' km/h';
    c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,W,Ht);
    /* trois versants : orange, vert, bleu */
    [['#f0851f',0],['#74b436',.13],['#2e7cd6',.26]].forEach(([f,o],k)=>{c.beginPath();c.moveTo(0,Ht);for(let n=0;n<=N;n+=2)c.lineTo(n/N*W,(Y[n]+o+.012)*Ht+(k&&!calme?Math.sin(n*.07+t*.9+k)*3:0));c.lineTo(W,Ht);c.fillStyle=f;c.fill()});
    c.lineCap='round';c.lineWidth=9;c.strokeStyle='#fff';c.beginPath();for(let n=0;n<=N;n++)c.lineTo(n/N*W,Y[n]*Ht);c.stroke();
    c.lineWidth=9;for(let i=1;i<trace.length;i++){const a=trace[i-1],b=trace[i];c.strokeStyle=teinte(b[1]);c.beginPath();c.moveTo(a[0]*W,haut(a[0])*Ht);c.lineTo(b[0]*W,haut(b[0])*Ht);c.stroke()}
    neige=neige.filter(p=>(p.l-=dt)>0);c.fillStyle='#fff';neige.forEach(p=>{p.vy+=260*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;c.globalAlpha=p.l/.6;c.beginPath();c.arc(p.x,p.y,1+p.l*5,0,7);c.fill()});c.globalAlpha=1;
    if(fete>0){fete-=dt*.8;c.strokeStyle='#f6bf37';c.lineWidth=6*Math.max(0,fete);c.beginPath();c.arc(x*W-14,haut(1)*Ht-20,(1-fete)*150+10,0,7);c.stroke()}
    /* skieur */
    const u=borne(x,.02,.975),a=Math.atan2((haut(u+.01)-haut(u-.01))*Ht,.02*W),q=borne(v/30,0,1);c.save();c.translate(u*W,haut(u)*Ht-6);c.rotate(a);c.strokeStyle='#fff';c.lineWidth=5;
    c.beginPath();c.moveTo(-22,0);c.lineTo(22,0);c.quadraticCurveTo(28,0,30,-5);c.stroke();c.strokeStyle='#f6bf37';c.lineWidth=10;c.lineJoin='round';c.beginPath();c.moveTo(-3,-5);c.lineTo(7,-15+q*2);c.lineTo(-7+q*2,-25+q*5);c.lineTo(5+q*11,-42+q*13);c.stroke();
    c.lineWidth=5;c.beginPath();c.moveTo(4+q*9,-38+q*12);c.lineTo(17,-25);c.stroke();c.fillStyle='#fff';c.beginPath();c.arc(9+q*15,-54+q*17,8.5,0,7);c.fill();c.restore()});
}

/* ---------- RD-V : la forme de la valeur ---------- */
{
  const s=$('#valeur'),A=[-90,150,30].map(d=>d*Math.PI/180),R=$$('.reglages input'),V=R.map(r=>new Ressort(calme?r.value/100:.1,130,8)),G=$('#grille'),K=$('#poignees'),F=$('#forme');
  const pt=(k,r)=>[Math.cos(A[k])*r*200,Math.sin(A[k])*r*200+20];
  [.34,.67,1].forEach(r=>svg('path',{d:'M'+[0,1,2].map(k=>pt(k,r).join(' ')).join('L')+'Z'},G));
  ['Rareté','Longévité','Pression'].forEach((n,k)=>{const p=pt(k,1);svg('text',{x:p[0]+(k?0:0),y:p[1]+(k?42:-26),'text-anchor':'middle'},G).textContent=n});
  const H=A.map((_,k)=>{const g=svg('g',{},K);svg('circle',{class:'z',r:34},g);svg('circle',{class:'b',r:13},g);
    g.addEventListener('pointerdown',e=>{g.setPointerCapture(e.pointerId);e.preventDefault()});g.addEventListener('pointermove',e=>{if(!g.hasPointerCapture(e.pointerId))return;const m=s.getScreenCTM().inverse(),q=new DOMPoint(e.clientX,e.clientY).matrixTransform(m);
      const r=borne((q.x*Math.cos(A[k])+(q.y-20)*Math.sin(A[k]))/200,.1,1);R[k].value=r*100;V[k].but=r});return g});
  R.forEach((r,k)=>r.addEventListener('input',()=>V[k].but=r.value/100));
  const sc=scene(s,(dt,t)=>{const r=V.map(v=>v.pas(dt)),P=r.map((v,k)=>pt(k,Math.max(.06,v)));H.forEach((g,k)=>g.setAttribute('transform',`translate(${P[k]})`));
    const O=[0,20],M=[0,1,2].map(k=>{const a=P[k],b=P[(k+1)%3],w=calme?0:Math.sin(t*1.7+k*2)*.025,u=.42+w;return[(a[0]+b[0])/2*(1-u)+O[0]*u+0,(a[1]+b[1])/2*(1-u)+O[1]*u]});
    const br=(p,f)=>[O[0]+(p[0]-O[0])*f,O[1]+(p[1]-O[1])*f];
    /* sommets arrondis reliés par des flancs souples */
    const n=k=>[-Math.sin(A[k]),Math.cos(A[k])],e=20,cote=(k,sg)=>{const q=P[k],m=n(k);return[q[0]+m[0]*e*sg,q[1]+m[1]*e*sg]};
    let d='';const ordre=[0,2,1];ordre.forEach((k,i)=>{const a=cote(k,-1),b=cote(k,1),nx=ordre[(i+1)%3],c=cote(nx,-1);const mid=M[(k===0&&nx===2)?2:(k===2&&nx===1)?1:0],ctl=br(mid,.72);d+=(i?'':`M${a}`)+`A${e} ${e} 0 0 1 ${b}Q${ctl} ${c}`});F.setAttribute('d',d+'Z')});
  sc.entree=()=>R.forEach((r,k)=>setTimeout(()=>V[k].but=r.value/100,k*130));
}

/* ---------- Picti : géocadrage ---------- */
{
  const geo=$('#geo'),photo=$('#photo'),cadre=$('span',photo),aide=$('#geo-aide'),ecl=$('.eclair');
  const tour=(x,y,w,h,f)=>{let m='';for(let i=0;i<4;i++)m+=`<rect x="${x-6+i*(w+12)/3.55}" y="${y-22}" width="${(w+12)/6.4}" height="24" fill="${f}"/>`;return m+`<rect x="${x-6}" y="${y-6}" width="${w+12}" height="22" fill="${f}"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"/><rect x="${x+w*.44}" y="${y+46}" width="9" height="28" rx="4" fill="#5c5140"/><rect x="${x+w*.62}" y="${y+108}" width="9" height="28" rx="4" fill="#5c5140"/><rect x="${x+w*.72}" y="${y}" width="${w*.28}" height="${h}" fill="#0002"/>`};
  const vague=(y,f,a)=>`<path class="vg" d="M-60 ${y}q25-10 50 0t50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0V620H-60Z" fill="${f}"/>`;
  const voile=(x,y,k)=>`<g class="bt" data-x="${x}"><path d="M${x-46*k} ${y}h${92*k}l${-16*k} ${20*k}h${-60*k}Z" fill="#5a3b26"/><path d="M${x-3} ${y-8}V${y-112*k}l${44*k} ${104*k}ZM${x-9} ${y-8}V${y-92*k}l${-32*k} ${84*k}Z" fill="#fff8e6"/></g>`;
  const dessin=vieux=>`<svg viewBox="0 0 800 600" preserveAspectRatio="none" aria-hidden="true"><rect width="800" height="600" fill="${vieux?'#d9e4e0':'#9bd3ea'}"/>${vieux?'':'<circle cx="650" cy="110" r="46" fill="#ffd257"/>'}
   <path d="M0 330h800v80H0Z" fill="${vieux?'#a9a68f':'#7fae72'}"/>${vieux?'<path d="M400 332v-44l22-22 22 22v44M452 332v-34l18-18 18 18v34" fill="#8d8570"/>':'<path d="M0 330v-34h60v-26h52v60M600 330v-44h64v-30h56v20h80v54" fill="#f7efe0"/><path d="M12 306h10v12H12Zm24 0h10v12H36Zm36-22h10v12H72Zm20 0h10v12H92Zm526 14h10v12h-10Zm24 0h10v12h-10Zm38-28h10v12h-10Zm50 18h10v12h-10Zm28 0h10v12h-10Z" fill="#6c98ad"/>'}
   ${tour(250,190,104,200,vieux?'#b9a27a':'#e9dcc0')}${tour(505,232,78,160,vieux?'#ab946c':'#e2d3b3')}
   ${vague(384,vieux?'#7f9a9a':'#2f8fb8')}${vieux?voile(428,404,1.15):'<g class="bt"><path d="M392 398h84l-12 20h-62Z" fill="#fff"/><path d="M412 398v-18h34l12 18" fill="#c9233b"/></g>'}${vague(452,vieux?'#6b8787':'#2479a3')}${vieux?'':'<g class="bt"><path d="M96 470h120l-18 26H112Z" fill="#f6bf37"/><path d="M152 466V350l54 108Z" fill="#fff"/></g>'}${vague(520,vieux?'#587272':'#1b6289')}</svg>`;
  $('.decor').innerHTML=dessin(false);cadre.innerHTML=dessin(true);const sv=$('svg',cadre);
  const CX=.28,CY=.16,taille=.46;let gw=1,gh=1,mis=false;/* position juste, en fraction de la largeur */
  const x=new Ressort(.03,190,17),y=new Ressort(.31,190,17),r=new Ressort(-14,150,10),e=new Ressort(1,260,11);let fl=0;
  const dim=()=>{gw=geo.clientWidth;gh=geo.clientHeight;const b=parseFloat(getComputedStyle(cadre).borderLeftWidth);sv.style.left=-CX*gw-b+'px';sv.style.top=-(CY*gw)-b+'px'};dim();new ResizeObserver(dim).observe(geo);
  const dy=()=>Math.min(0,(gh-gw*.75)/2)/gw;$('.decor svg').style.top='0';
  const vers=(nx,ny)=>{x.but=borne(nx,-.08,1-taille*.7);y.but=borne(ny,-.08,gh/gw-taille*.7);const d=Math.hypot(x.but-CX,y.but-CY);
    if(d<.045){x.but=CX;y.but=CY;r.but=0;if(!mis){mis=true;fl=1;e.v=-5;aide.textContent='Géocadrée : le port d’hier se superpose au port d’aujourd’hui.'}}
    else{r.but=borne((x.but-CX)*55,-18,18);if(mis){mis=false;aide.textContent='Glissez la vieille photo jusqu’à l’endroit exact où elle a été prise.'}}};
  let p=null;photo.addEventListener('pointerdown',ev=>{photo.setPointerCapture(ev.pointerId);p=[ev.clientX-x.x*gw,ev.clientY-y.x*gw];e.but=1.06});
  photo.addEventListener('pointermove',ev=>{if(p)vers((ev.clientX-p[0])/gw,(ev.clientY-p[1])/gw)});const fin=()=>{p=null;e.but=1};photo.addEventListener('pointerup',fin);photo.addEventListener('pointercancel',fin);
  photo.addEventListener('keydown',ev=>{const d={ArrowLeft:[-.04,0],ArrowRight:[.04,0],ArrowUp:[0,-.04],ArrowDown:[0,.04]}[ev.key];if(d){ev.preventDefault();vers(x.but+d[0],y.but+d[1])}});
  const V=$$('.vg',geo),Bt=$$('.bt',geo);
  scene(geo,(dt,t)=>{fl=Math.max(0,fl-dt*2.4);ecl.style.opacity=calme?0:fl*.9;const s=e.pas(dt);photo.style.transform=`translate(${x.pas(dt)*gw}px,${y.pas(dt)*gw}px) rotate(${r.pas(dt)}deg) scale(${s})`;
    if(!calme){V.forEach((v,i)=>v.setAttribute('transform',`translate(${Math.sin(t*.8+i%3*1.4)*22} ${Math.sin(t*1.3+i%3)*3})`));Bt.forEach((b,i)=>b.setAttribute('transform',`translate(0 ${Math.sin(t*1.4+i)*4})`))}});
}

/* ---------- Parcours : frise ---------- */
{
  const f=$('.frise'),an=$('.annees'),D=2020,F=2028,d=new Date(),now=d.getFullYear()+(d-new Date(d.getFullYear(),0,1))/31557600000,pc=v=>(v-D)/(F-D)*100;
  for(let a=D;a<F;a++){an.insertAdjacentHTML('beforeend',`<span style="left:${pc(a)}%">${innerWidth<861?"’"+(a-2000):a}</span><i style="left:${pc(a)}%"></i>`)}
  if(now<F)an.insertAdjacentHTML('beforeend',`<i class="now" style="left:${pc(now)}%"></i><span class="auj" style="left:${pc(now)}%">Aujourd’hui</span>`);
  const L=$$('article',f).map((a,k)=>{const h=$('h3',a),corps=$('div',a),de=+a.dataset.de,fi=a.dataset.a==='now'?Math.min(now,F):+a.dataset.a;if(a.dataset.c)a.classList.add(a.dataset.c);
    const b=document.createElement('button');b.className='ligne';b.setAttribute('aria-expanded','false');b.setAttribute('aria-controls','f'+k);const petit=document.createElement('small');petit.textContent=a.dataset.date;h.append(petit);
    const ba=document.createElement('span');ba.className='barre';const bb=document.createElement('b');bb.style.left=pc(de)+'%';bb.style.width=pc(fi)-pc(de)+'%';ba.append(bb);b.append(h,ba);
    const plus=document.createElement('div');plus.className='plus';plus.id='f'+k;const w=document.createElement('div');corps.className='fiche';w.append(corps);plus.append(w);a.append(b,plus);
    const o={a,b,bb,s:new Ressort(calme?1:0,60,10)};b.addEventListener('click',()=>ouvre(a.classList.contains('ouvert')?null:o));return o});
  function ouvre(o){L.forEach(l=>{const v=l===o;l.a.classList.toggle('ouvert',v);l.b.setAttribute('aria-expanded',v)})}
  ouvre(L[3]);new ResizeObserver(()=>an.style.setProperty('--h',f.clientHeight-parseFloat(getComputedStyle(f).paddingBottom)-32+'px')).observe(f);
  scene(f,dt=>L.forEach(l=>{if(l.a.getBoundingClientRect().top<innerHeight*.86)l.s.but=1;l.bb.style.setProperty('--s',Math.max(0,l.s.pas(dt)).toFixed(4))}));
}

/* ---------- Compétences : bac à physique ---------- */
{
  const bac=$('#bac'),G=$$('#listes>div'),pil=[];
  G.forEach((g,k)=>{const h=$('h3',g),b=document.createElement('button');b.textContent=h.textContent;b.setAttribute('aria-pressed','false');h.textContent='';h.append(b);
    $$('li',g).forEach(li=>{const e=document.createElement('span');e.className='pil';e.textContent=li.dataset.m||li.textContent;bac.append(e);pil.push({e,k})});g.addEventListener('click',()=>choix(k))});
  let actif=-1,M=window.Matter,eng;
  function choix(k){actif=actif===k?-1:k;G.forEach((g,i)=>{g.classList.toggle('on',i===actif);$('button',g).setAttribute('aria-pressed',i===actif)});
    pil.forEach(p=>{const on=p.k===actif;p.e.classList.toggle('on',on);p.e.classList.toggle('off',actif>=0&&!on);if(on&&p.b&&!calme){M.Body.setVelocity(p.b,{x:(Math.random()-.5)*9,y:-15-Math.random()*8});M.Body.setAngularVelocity(p.b,(Math.random()-.5)*.25)}})}
  if(calme||!M){bac.style.cssText='display:flex;flex-wrap:wrap;gap:10px;padding:40px;align-content:center';pil.forEach(p=>p.e.style.position='static')}
  else{
    let murs=[],w=0,h=0;eng=M.Engine.create();eng.gravity.y=1.1;
    const cadre=()=>{w=bac.clientWidth;h=bac.clientHeight;M.Composite.remove(eng.world,murs);const o={isStatic:true,restitution:.3};murs=[M.Bodies.rectangle(w/2,h+100,w*3,200,o),M.Bodies.rectangle(-100,h/2,200,h*6,o),M.Bodies.rectangle(w+100,h/2,200,h*6,o)];M.Composite.add(eng.world,murs);pil.forEach(p=>{if(p.b&&p.b.position.x>w)M.Body.setPosition(p.b,{x:w/2,y:-60})})};
    cadre();new ResizeObserver(cadre).observe(bac);pil.forEach(p=>p.e.style.visibility='hidden');
    const sc=scene(bac,dt=>{if(!sc.deja)return;M.Engine.update(eng,Math.min(16.6,dt*1000));pil.forEach(p=>{if(p.b)p.e.style.transform=`translate(${p.b.position.x-p.w/2}px,${p.b.position.y-p.h/2}px) rotate(${p.b.angle}rad)`})});
    sc.entree=()=>document.fonts.ready.then(()=>pil.map(p=>[Math.random(),p]).sort((a,b)=>a[0]-b[0]).forEach(([,p],i)=>setTimeout(()=>{p.w=p.e.offsetWidth;p.h=p.e.offsetHeight;p.b=M.Bodies.rectangle(p.w/2+Math.random()*Math.max(1,w-p.w),-60,p.w,p.h,{chamfer:{radius:p.h/2-1},restitution:.42,friction:.25,density:.002,angle:(Math.random()-.5)*.9});M.Composite.add(eng.world,p.b);p.e.style.visibility='visible'},i*65)));
    /* souris : on attrape et on lance ; doigt : on fait sauter, le défilement reste libre */
    let pris=null;const pos=e=>{const r=bac.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}};
    bac.addEventListener('pointerdown',e=>{const p=pil.find(q=>q.e===e.target);if(!p||!p.b)return;if(e.pointerType==='touch')return;const q=pos(e);bac.setPointerCapture(e.pointerId);pris=M.Constraint.create({pointA:q,bodyB:p.b,pointB:{x:q.x-p.b.position.x,y:q.y-p.b.position.y},stiffness:.12,damping:.1,length:0});M.Composite.add(eng.world,pris)});
    bac.addEventListener('pointermove',e=>{if(pris)pris.pointA=pos(e)});const lache=()=>{if(pris){M.Composite.remove(eng.world,pris);pris=null}};bac.addEventListener('pointerup',lache);bac.addEventListener('pointercancel',lache);
    bac.addEventListener('click',e=>{const q=pos(e);if(e.pointerType&&e.pointerType!=='touch')return;pil.forEach(p=>{if(!p.b)return;const dx=p.b.position.x-q.x,dy=p.b.position.y-q.y,d=Math.hypot(dx,dy);if(d<150)M.Body.setVelocity(p.b,{x:dx/12,y:-14*(1-d/220)})})});
  }
}

/* ---------- Contact ---------- */
{
  const n=Math.ceil((new Date(2027,4,24)-new Date())/864e5);if(n>1)$('#jours').textContent=`, dans ${n} jours`;
  const h=$('#contact h2'),t=h.textContent;h.setAttribute('aria-label',t);h.textContent='';const L=[];
  t.split(' ').forEach((m,i)=>{if(i)h.append(' ');const w=document.createElement('span');w.className='m';w.setAttribute('aria-hidden','true');[...m].forEach(c=>{const e=document.createElement('span');e.textContent=c;w.append(e);L.push({e,y:new Ressort(0,220,11),s:0})});h.append(w)});
  let mx=-9999,my=0;const z=$('#contact');z.addEventListener('pointermove',e=>{mx=e.clientX;my=e.clientY});z.addEventListener('pointerleave',()=>mx=-9999);
  const sc=scene(h,dt=>L.forEach(l=>{const b=l.e.getBoundingClientRect(),d=Math.hypot(b.left+b.width/2-mx,b.top+b.height/2-l.y.x-my),f=Math.max(0,1-d/(b.height*1.3));l.y.but=-f*b.height*.22;l.e.style.color=f>.25?'var(--jaune)':'';l.e.style.transform=`translateY(${l.y.pas(dt)}px)`}));
  sc.entree=()=>L.forEach((l,i)=>setTimeout(()=>l.y.v-=620,i*28));
}

/* ---------- Loupe : la vignette grandit depuis sa place ---------- */
{
  const m=$('#loupe'),im=$('img',m);let src=null;
  const cible=()=>{const r=src.naturalWidth/src.naturalHeight,w=Math.min(innerWidth*.92,innerHeight*.86*r,src.naturalWidth*1.3),h=w/r;return{w,h,x:(innerWidth-w)/2,y:(innerHeight-h)/2}};
  const vers=()=>{const b=src.getBoundingClientRect(),c=cible();return`translate(${b.left+b.width/2-c.x-c.w/2}px,${b.top+b.height/2-c.y-c.h/2}px) scale(${b.width/c.w})`};
  const pose=()=>{const c=cible();im.style.cssText=`left:${c.x}px;top:${c.y}px;width:${c.w}px;height:${c.h}px;max-width:none`};
  $$('[data-zoom]').forEach(b=>b.addEventListener('click',()=>{src=$('img',b);im.src=src.src;im.alt=src.alt;m.hidden=false;document.documentElement.style.overflow='hidden';pose();
    if(!calme){im.animate([{transform:vers()},{transform:'none'}],{duration:750,easing:getComputedStyle(document.documentElement).getPropertyValue('--ressort').trim()||'ease-out'});m.animate([{backgroundColor:'#15171400'},{}],250)}$('button',m).focus({preventScroll:true})}));
  let ferme=false;const fin=()=>{m.hidden=true;ferme=false;document.documentElement.style.overflow='';src.closest('button').focus({preventScroll:true})};
  const clore=()=>{if(m.hidden||ferme)return;if(calme)return fin();ferme=true;m.animate([{},{backgroundColor:'#15171400'}],{duration:260,fill:'none'});im.animate([{transform:'none'},{transform:vers()}],{duration:260,easing:'cubic-bezier(.5,0,.2,1)'}).onfinish=fin};
  m.addEventListener('click',clore);addEventListener('keydown',e=>{if(m.hidden)return;if(e.key==='Escape')clore();if(e.key==='Tab')e.preventDefault()});addEventListener('resize',()=>{if(!m.hidden)pose()});
}
