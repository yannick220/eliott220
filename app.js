'use strict';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const english=document.documentElement.lang==='en';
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
  const nav=$('#nav'),i=$('i',nav),A=$$('a',nav),S=A.map(a=>$(a.getAttribute('href'))),g=new Ressort(0,260,22),d=new Ressort(0,210,15);let pret=false,vu=-1;
  scene(nav,dt=>{let n=0;S.forEach((s,k)=>{if(s.getBoundingClientRect().top<=innerHeight*.4)n=k});if(innerHeight+scrollY>=document.documentElement.scrollHeight-4)n=S.length-1;
    A.forEach((a,k)=>{a.classList.toggle('on',k===n);k===n?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current')});
    const a=A[n];if(n!==vu){vu=n;nav.scrollTo({left:a.offsetLeft-(nav.clientWidth-a.offsetWidth)/2,behavior:calme?'auto':'smooth'})}g.but=a.offsetLeft;d.but=a.offsetLeft+a.offsetWidth;if(!pret){g.x=g.but;d.x=d.but;pret=true}
    i.style.transform=`translateX(${g.pas(dt)}px)`;i.style.width=Math.max(20,d.pas(dt)-g.x)+'px'}).vu=true;
}

/* ---------- Pile de projets ---------- */
{
  const E=$$('.scene'),I=E.map(e=>$('.in',e));
  const cale=()=>E.forEach((e,k)=>e.style.top=Math.min(0,innerHeight-e.offsetHeight)+'px');cale();addEventListener('resize',cale);new ResizeObserver(cale).observe($('#projets'));
  if(!calme)scene($('#projets'),()=>E.forEach((e,k)=>{const n=E[k+1]||$('#contact'),p=borne(1-n.getBoundingClientRect().top/innerHeight,0,1);
    I[k].style.transform=p>0&&p<1?`scale(${1-p*.1}) rotate(${p*(k%2?1.6:-1.6)}deg)`:'';}));
}

/* ---------- Téléphones : un éventail d'écrans qu'on fait glisser ---------- */
$$('.ecrans').forEach((z,n)=>{
  const T=$$('.tel',z),N=T.length,dep=Math.min(1,N-1),p=new Ressort(calme?dep:dep+2.2,95,13),haut=new Ressort(calme?0:1,70,11),S=T.map(()=>new Ressort(1,260,12));p.but=dep;let g=null,bouge=0,vx=0,tx=0,mx=0,my=0,larg=1;
  const ix=new Ressort(0,60,12),iy=new Ressort(0,60,12),mesure=()=>larg=T[0].offsetWidth;mesure();new ResizeObserver(mesure).observe(z);
  z.addEventListener('pointerdown',e=>{if(e.button)return;g={x:e.clientX,p:p.x,id:e.pointerId};bouge=0;vx=0;tx=e.clientX});
  z.addEventListener('pointermove',e=>{const r=z.getBoundingClientRect();if(e.pointerType!=='touch'){mx=(e.clientX-r.left)/r.width-.5;my=(e.clientY-r.top)/r.height-.5}
    if(!g)return;const d=e.clientX-g.x;if(Math.abs(d)>6&&!bouge){bouge=1;z.setPointerCapture(g.id)}if(bouge){vx=vx*.6+(e.clientX-tx)*.4;p.but=borne(g.p-d/(larg*.8),-.35,N-.65)}tx=e.clientX});
  const fin=()=>{if(!g)return;g=null;if(bouge)p.but=borne(Math.round(p.but-vx/larg*3.2),0,N-1)};z.addEventListener('pointerup',fin);z.addEventListener('pointercancel',fin);z.addEventListener('pointerleave',()=>{mx=my=0});
  /* un écran de côté vient au centre ; celui du centre s'agrandit */
  T.forEach((t,i)=>{t.addEventListener('click',e=>{if(bouge){bouge=0;e.stopImmediatePropagation();return}if(Math.round(p.but)!==i){e.stopImmediatePropagation();p.but=i}S[i].v-=5},true);t.addEventListener('focus',()=>{if(t.matches(':focus-visible'))p.but=i});t.draggable=false;$('img',t).draggable=false});
  z.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d){e.preventDefault();p.but=borne(Math.round(p.but)+d,0,N-1);T[p.but].focus()}});
  const sc=scene(z,(dt,t)=>{const x=p.pas(dt),h=haut.pas(dt);ix.but=mx;iy.but=my;const a=ix.pas(dt),b=iy.pas(dt);
    T.forEach((e,i)=>{const d=i-x,m=Math.abs(d),s=S[i].pas(dt),fl=calme?0:Math.sin(t*1.1+i*1.9+n)*5,at=Math.min(m,2);
      e.style.transform=`translate(-50%,-50%) translate3d(${d*larg*(.84-at*.06)+a*(16-m*10)}px,${m*m*larg*.05+fl+h*(420+i*120)}px,${-at*170}px) rotateY(${borne(-d*24,-44,44)+a*16}deg) rotateX(${-b*10}deg) rotateZ(${d*3.5-p.v*1.1}deg) scale(${2-s},${s})`;
      e.style.zIndex=20-Math.round(m*5);e.style.filter=m>.5?`brightness(${1-Math.min(.38,(m-.5)*.3)})`:'';e.style.opacity=d<-1?borne(1-(-d-1)*1.7,0,1):m>2.4?0:1;e.style.pointerEvents=d<-1.5?'none':''})});
  sc.entree=()=>haut.but=0;
});

/* ---------- Décors : chaque appli apporte son propre motif ---------- */
{
  /* Loops : les pastilles du cercle, qui tournent et se poursuivent */
  const L=$('.loops .fond'),C=[];for(let i=0;i<26;i++)C.push(svg('circle',{fill:i<7?'#ffd200':i%5?'#4d4a91':'#ff6e92',r:i<7?15:11},L));
  scene($('.loops'),(dt,t)=>C.forEach((c,i)=>{const a=(calme?0:t*.13)+i/26*6.283,o=calme?0:Math.sin(t*1.4-i*.42)*12;c.setAttribute('cx',Math.cos(a)*(330+o));c.setAttribute('cy',Math.sin(a)*(330+o))}));
  /* RD-X : les couloirs de la piste, un coureur doré par couloir */
  const X=$('.rdx .fond'),Cr=[190,232,274,316,358].map((r,i)=>{svg('circle',{r,fill:'none',stroke:'#3a3428','stroke-width':3},X);const tr=svg('circle',{r,fill:'none',stroke:'#e8b84b','stroke-width':5,'stroke-linecap':'round',pathLength:100,'stroke-dasharray':'9 91'},X);return{tr,v:[7.2,6.1,8,5.4,6.6][i],o:i*23}});
  scene($('.rdx'),(dt,t)=>Cr.forEach(c=>c.tr.setAttribute('stroke-dashoffset',-((calme?0:t*c.v)+c.o)%100)));
  /* GOAT : des pistes qui se tracent depuis le sommet */
  const G=$('.goat .fond'),Pi=['M0-380C-60-300-150-270-120-180S-260-60-230 40-360 200-330 390','M0-380C40-290-40-220 20-130S-60 40 10 130-50 290 20 390','M0-380C70-320 170-280 140-190S290-80 240 30 370 190 330 390'].map((d,i)=>{svg('path',{d,fill:'none',stroke:'#3b83f3','stroke-width':16,'stroke-linecap':'round'},G);return svg('path',{d,fill:'none',stroke:'#fff','stroke-width':16,'stroke-linecap':'round',pathLength:100,'stroke-dasharray':'100 100'},G)});
  scene($('.goat'),(dt,t)=>Pi.forEach((p,i)=>{const c=calme?.6:(t*.16+i*.3)%1.5;p.setAttribute('stroke-dashoffset',c<1?100-100*c:-(c-1)*200)}));
  /* Picti : le logo de l'appli (cadre noir, photo rose, objectif blanc) ; le cadre se cale, l'objectif se ferme comme un déclencheur */
  const D=$('.picti .fond'),pg=svg('g',{class:'logo'},D),carre=x=>svg('rect',{width:24,height:24,rx:5,...x},pg),
    cad=carre({x:5,y:9,fill:'none',stroke:'#17161a','stroke-width':2.5}),pho=carre({x:11.5,y:5.5,fill:'#ff3b5c'}),obj=svg('circle',{cx:23.5,cy:17.5,r:4,fill:'#fff'},pg);
  const ca=new Ressort(-40,60,7),ph=new Ressort(.3,90,9),ob=new Ressort(1,300,16);let vuP=0;
  scene($('.picti'),(dt,t)=>{vuP+=dt;const c=vuP%3.6;ph.but=1;ca.but=-8+(calme?0:Math.sin(t*.9)*4);ob.but=calme||c<3.2||c>3.4?1:.15;
    cad.setAttribute('transform',`rotate(${ca.pas(dt)} 17 21)`);const f=calme?0:Math.sin(t*1.3)*.4;pho.setAttribute('transform',`translate(0 ${f}) translate(23.5 17.5) scale(${Math.max(0,ph.pas(dt))}) translate(-23.5 -17.5)`);
    obj.setAttribute('cy',17.5+f);obj.setAttribute('r',Math.max(0,4*ob.pas(dt)))});
  /* Alca : les plats en 3D de l'appli, en suspension */
  const A=$$('.alca .fond img');let ax=0,ay=0;const fx=new Ressort(0,50,11),fy=new Ressort(0,50,11);$('.alca').addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;ax=e.clientX/innerWidth-.5;ay=e.clientY/innerHeight-.5});
  scene($('.alca'),(dt,t)=>{fx.but=ax;fy.but=ay;const x=fx.pas(dt),y=fy.pas(dt);A.forEach((e,i)=>e.style.transform=`translate(${x*(-30-i*22)}px,${y*(-22-i*14)+(calme?0:Math.sin(t*1.2+i*1.7)*13)}px) rotate(${(calme?0:Math.sin(t*.9+i*2)*6)}deg)`)});
}

/* ---------- RD-V : la forme de la valeur, six indicateurs ---------- */
{
  const s=$('#valeur'),R=$$('.reglages input'),n=R.length,A=R.map((_,k)=>(k/n*360-90)*Math.PI/180),V=R.map(r=>new Ressort(calme?r.value/100:.2,130,8)),G=$('#grille'),K=$('#poignees'),F=$('#forme');
  const pt=(k,r)=>[Math.cos(A[k])*r*200,Math.sin(A[k])*r*200];
  [.34,.67,1].forEach(r=>svg('path',{d:'M'+A.map((_,k)=>pt(k,r).join(' ')).join('L')+'Z'},G));A.forEach((_,k)=>svg('path',{d:'M0 0L'+pt(k,1)},G));
  const noms=english?['Difficulty','Profile','Performance','Record age','Density','Pressure']:['Difficulté','Profil','Performance','Ancienneté','Densité','Pression'];noms.forEach((t,k)=>{const p=pt(k,1),e=svg('text',{x:p[0],y:p[1]+(p[1]<0?-26:42),'text-anchor':'middle'},G);e.textContent=t});
  const H=A.map((_,k)=>{const g=svg('g',{},K);svg('circle',{class:'z',r:30},g);svg('circle',{class:'b',r:11},g);
    g.addEventListener('pointerdown',e=>{g.setPointerCapture(e.pointerId);e.preventDefault()});g.addEventListener('pointermove',e=>{if(!g.hasPointerCapture(e.pointerId))return;const m=s.getScreenCTM().inverse(),q=new DOMPoint(e.clientX,e.clientY).matrixTransform(m);
      const r=borne((q.x*Math.cos(A[k])+q.y*Math.sin(A[k]))/200,.2,1);R[k].value=r*100;V[k].but=r});return g});
  R.forEach((r,k)=>r.addEventListener('input',()=>V[k].but=r.value/100));
  const sc=scene(s,(dt,t)=>{const r=V.map(v=>Math.max(.14,v.pas(dt))),P=r.map((v,k)=>pt(k,v)),e=17;H.forEach((g,k)=>g.setAttribute('transform',`translate(${P[k]})`));
    /* sommets arrondis reliés par des creux souples, qui respirent un peu */
    const cote=(k,sg)=>[P[k][0]-Math.sin(A[k])*e*sg,P[k][1]+Math.cos(A[k])*e*sg];let d='';
    for(let k=0;k<n;k++){const x=(k+1)%n,m=A[k]+Math.PI/n,c=Math.min(r[k],r[x])*200*(.44+(calme?0:Math.sin(t*1.7+k*1.3)*.03));d+=(k?'':`M${cote(0,-1)}`)+`A${e} ${e} 0 0 1 ${cote(k,1)}Q${Math.cos(m)*c} ${Math.sin(m)*c} ${cote(x,-1)}`}
    F.setAttribute('d',d+'Z')});
  sc.entree=()=>R.forEach((r,k)=>setTimeout(()=>V[k].but=r.value/100,k*110));
}

/* ---------- Parcours : deux frises, même échelle ---------- */
$$('.frise').forEach((f,q)=>{
  const an=$('.annees',f),D=2020,d=new Date(),now=d.getFullYear()+(d-new Date(d.getFullYear(),0,1))/31557600000,F=now+.45,pc=v=>(v-D)/(F-D)*100;
  for(let a=D;a<F;a++){an.insertAdjacentHTML('beforeend',`<span style="left:${pc(a)}%">${innerWidth<861?"’"+(a-2000):a}</span><i style="left:${pc(a)}%"></i>`)}
  if(now<F)an.insertAdjacentHTML('beforeend',`<i class="now" style="left:${pc(now)}%"></i><span class="auj" style="left:${pc(now)}%">${english?"Today":"Aujourd’hui"}</span>`);
  const L=$$('article',f).map((a,k)=>{const h=$('h4',a),corps=$('div',a),de=+a.dataset.de,fi=a.dataset.a==='now'?Math.min(now,F):+a.dataset.a;if(a.dataset.c)a.classList.add(a.dataset.c);
    const b=document.createElement('button');b.className='ligne';b.setAttribute('aria-expanded','false');b.setAttribute('aria-controls','f'+q+k);const petit=document.createElement('small');petit.innerHTML='<b></b><br>';petit.firstChild.textContent=a.dataset.org;petit.append(a.dataset.date);h.append(petit);
    const ba=document.createElement('span');ba.className='barre';const bb=document.createElement('b');bb.style.left=pc(de)+'%';bb.style.width=pc(fi)-pc(de)+'%';ba.append(bb);b.append(h,ba);
    const plus=document.createElement('div');plus.className='plus';plus.id='f'+q+k;const w=document.createElement('div');corps.className='fiche';w.append(corps);plus.append(w);a.append(b,plus);
    const o={a,b,bb,s:new Ressort(calme?1:0,60,10)};b.addEventListener('click',()=>ouvre(a.classList.contains('ouvert')?null:o));return o});
  function ouvre(o){L.forEach(l=>{const v=l===o;l.a.classList.toggle('ouvert',v);l.b.setAttribute('aria-expanded',v)})}
  ouvre(L.find(l=>l.a.classList.contains('o')));new ResizeObserver(()=>an.style.setProperty('--h',f.clientHeight-parseFloat(getComputedStyle(f).paddingBottom)-32+'px')).observe(f);
  scene(f,dt=>L.forEach(l=>{if(l.a.getBoundingClientRect().top<innerHeight*.86)l.s.but=1;l.bb.style.setProperty('--s',Math.max(0,l.s.pas(dt)).toFixed(4))}));
});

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

/* ---------- Centres d'intérêt : le mot regardé prend du poids ---------- */
{
  const z=$('#interets'),L=$$('.gouts li').map(l=>({l,m:$('strong',l),w:new Ressort(500,120,13),x:new Ressort(0,120,13)}));let my=null;
  z.addEventListener('pointermove',e=>{if(e.pointerType!=='touch')my=e.clientY});z.addEventListener('pointerleave',()=>my=null);
  scene(z,dt=>{const y=my??innerHeight*.5;L.forEach(o=>{const r=o.l.getBoundingClientRect(),f=Math.max(0,1-Math.abs(r.top+r.height/2-y)/(r.height*1.5));o.w.but=300+f*600;o.x.but=f*r.height*.16;o.m.style.fontWeight=Math.round(borne(o.w.pas(dt),300,900)/100)*100;o.m.style.transform=`translateX(${o.x.pas(dt)}px)`})});
}

/* ---------- Contact ---------- */
{
  const n=Math.ceil((new Date(2027,4,24)-new Date())/864e5);if(n>1)$('#jours').textContent=english?` (in ${n} days)`:`, dans ${n} jours`;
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

// Keep the current section when changing language; the links remain ordinary URLs.
$$('.language-switch a').forEach(a=>a.addEventListener('click',()=>{
  const section=$('#nav a[aria-current="location"]')?.getAttribute('href')||location.hash;
  if(section && section.startsWith('#')) a.href=a.href.split('#')[0]+section;
}));
