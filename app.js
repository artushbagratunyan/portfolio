"use strict";
const caseStudies={"garagex":{"title":"GarageX","status":"In development","kind":"Personal build","detail":"GarageX connects a searchable vehicle catalog and private garage to an interactive vehicle studio. I work across the Django API, PostgreSQL data model, and the Next.js interface. The 3D studio uses Three.js and React Three Fiber. I’m refining vehicle coverage and the 2D fallback before a public release.","url":"https://github.com/artushbagratunyan/GarageX/tree/dev","link":"View source"},"learn":{"title":"Easy Learn","status":"Source available","kind":"Team project","detail":"Easy Learn gives beginners short code missions with feedback. My contribution in Wave 3.1 included server-side attempts and completions, mission publishing, and progress that survives a page reload. The linked pull request shows the implementation and its review history.","url":"https://github.com/artushbagratunyan/easy-learn/pull/38","link":"View my pull request"},"atlas":{"title":"ATLAS","status":"Source available","kind":"Team project","detail":"ATLAS is an interactive world atlas built by a team. My work covered backend data loading and validation alongside frontend geographic utilities. The linked pull request shows the map palettes and coordinate helpers.","url":"https://github.com/Aramo03/Atlas-Project/pull/16","link":"View my pull request"},"geko":{"title":"GEKO","status":"Contribution","kind":"Team project","detail":"GEKO is a collaborative education website. I worked on parts of the frontend and its multilingual interface. The linked pull request shows my contributions to the header, footer, homepage hero, and translations.","url":"https://github.com/Aramo03/geko-project/pull/50","link":"View my pull request"}};
const dialog=document.querySelector("#project-dialog");
if(dialog && typeof dialog.showModal==="function"){
  document.documentElement.classList.add("has-dialog");
  let trigger;
  document.querySelectorAll("[data-case]").forEach(link=>link.addEventListener("click",event=>{
    if(event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
    const project=caseStudies[link.dataset.case];
    if(!project)return;
    event.preventDefault();
    trigger=link;
    document.querySelector("#dialog-title").textContent=project.title;
    document.querySelector("#dialog-meta").textContent=project.kind+" / "+project.status;
    document.querySelector("#dialog-detail").textContent=project.detail;
    const source=document.querySelector("#dialog-link");source.href=project.url;source.textContent=project.link+" ↗";
    dialog.showModal();dialog.querySelector("[data-close]").focus();
  }));
  dialog.querySelector("[data-close]").addEventListener("click",()=>dialog.close());
  dialog.addEventListener("click",e=>{if(e.target===dialog)dialog.close()});
  dialog.addEventListener("close",()=>trigger?.focus());
}
const canvas=document.querySelector("#rotor");
const figure=document.querySelector(".hero-visual");
const button=document.querySelector("#motion");
const reduce=matchMedia("(prefers-reduced-motion: reduce)");
const ctx=canvas?.getContext("2d",{alpha:true});
if(ctx && figure && button){
  const TAU=Math.PI*2,faces=[];
  const point=(r,a,z)=>[r*Math.cos(a),r*Math.sin(a),z];
  function torus(R,r,z,u,v,base){
    for(let i=0;i<u;i++)for(let j=0;j<v;j++){
      const make=(a,b)=>[(R+r*Math.cos(b))*Math.cos(a),(R+r*Math.cos(b))*Math.sin(a),z+r*Math.sin(b)];
      const a=i*TAU/u,a2=(i+1)*TAU/u,b=j*TAU/v,b2=(j+1)*TAU/v;
      faces.push({v:[make(a,b),make(a2,b),make(a2,b2),make(a,b2)],base});
    }
  }
  torus(1.42,.092,.11,66,10,0);
  torus(1.42,.082,-.12,66,8,0);
  torus(1.35,.019,.14,58,5,1);
  torus(.41,.07,.071,38,8,0);
  torus(.317,.018,.129,34,5,1);
  for(let i=0;i<11;i++){
    const a=i*TAU/11;
    const rows=[];
    for(let k=0;k<=9;k++){
      const s=k/9,r=.39+.99*s,angle=a+.49*s*s-.18*s,w=.20-.067*s;
      rows.push([point(r,angle-w,.052+.10*(1-s)),point(r,angle+w,.038+.013*s),point(r,angle+w,-.075),point(r,angle-w,-.09)]);
    }
    for(let k=0;k<9;k++){
      const p=rows[k],q=rows[k+1];
      faces.push({v:[p[0],q[0],q[1],p[1]],base:0},{v:[p[0],p[3],q[3],q[0]],base:2},{v:[p[1],q[1],q[2],p[2]],base:2});
    }
  }
  let phase=.28,tilt=.58,pitch=-.31,drag=null,frame=0,last=0,visible=true,paused=reduce.matches,w=0,h=0;
  function draw(){
    if(!w||!h)return;
    const cx=w*.5,cy=h*.50,scale=Math.min(w,h)*.239;
    const c=Math.cos(phase),s=Math.sin(phase),xC=Math.cos(pitch),xS=Math.sin(pitch),yC=Math.cos(tilt),yS=Math.sin(tilt);
    const transform=([x,y,z])=>{
      const x0=x*c-y*s,y0=x*s+y*c;
      const y1=y0*xC-z*xS,z1=y0*xS+z*xC;
      const xx=x0*yC+z1*yS,zz=-x0*yS+z1*yC;
      const f=5.4/(5.4-zz);
      return [cx+xx*scale*f,cy+y1*scale*f,zz,xx,y1];
    };
    const model=[];
    for(const face of faces){
      const quad=face.v.map(transform);
      const [a,b,c0]=quad, ux=b[3]-a[3],uy=b[4]-a[4],uz=b[2]-a[2],vx=c0[3]-a[3],vy=c0[4]-a[4],vz=c0[2]-a[2];
      const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
      const norm=Math.hypot(nx,ny,nz)||1;
      const sky=Math.abs((nx*-.27+ny*-.64+nz*.72)/norm);
      const shine=Math.abs((nx*.72+ny*-.39+nz*.54)/norm);
      model.push({quad,z:quad.reduce((m,p)=>m+p[2],0)*.25,light:sky,spec:shine,base:face.base});
    }
    model.sort((a,b)=>a.z-b.z);
    ctx.clearRect(0,0,w,h);
    const glow=ctx.createRadialGradient(cx,cy,scale*.08,cx,cy,scale*1.78);
    glow.addColorStop(0,"rgba(47,213,161,.18)");glow.addColorStop(1,"rgba(25,80,65,0)");
    ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
    for(const item of model){
      const {quad,light,spec,base}=item;
      const level=Math.min(98,12+52*light**2+43*spec**14);
      const hue=base===1?161:base===2?193:174+14*(1-light);
      ctx.beginPath();ctx.moveTo(quad[0][0],quad[0][1]);for(const p of quad.slice(1))ctx.lineTo(p[0],p[1]);ctx.closePath();
      ctx.fillStyle=base===1?"hsl(160 69% "+(38+41*light)+"%)":"hsl("+hue+" "+(base===2?37:26)+"% "+level+"%)";
      ctx.fill();ctx.strokeStyle=ctx.fillStyle;ctx.lineWidth=.55;ctx.stroke();
    }
    const origin=transform([0,0,.17]);
    ctx.beginPath();ctx.arc(origin[0],origin[1],scale*.05,0,TAU);ctx.fillStyle="#abffe9";ctx.fill();
  }
  function size(){
    const rect=canvas.parentElement.getBoundingClientRect();const dpr=Math.min(devicePixelRatio||1,1.6);
    w=Math.round(rect.width);h=Math.round(rect.height);canvas.width=Math.max(1,Math.round(w*dpr));canvas.height=Math.max(1,Math.round(h*dpr));ctx.setTransform(dpr,0,0,dpr,0,0);draw();
  }
  function tick(t){
    if(!visible||paused){frame=0;return}
    if(!last||t-last>29){
      if(!drag)phase+=Math.min((t-last)||0,70)*.00023;
      last=t;draw();
    }
    frame=requestAnimationFrame(tick);
  }
  function setMotion(value){
    paused=value;button.setAttribute("aria-pressed",String(paused));button.textContent=paused?"Play motion":"Pause motion";
    if(!paused&&visible&&!frame){last=0;frame=requestAnimationFrame(tick)}
    if(paused&&frame){cancelAnimationFrame(frame);frame=0}
  }
  button.hidden=false;canvas.parentElement.classList.add("has-canvas");size();setMotion(paused);
  button.addEventListener("click",()=>setMotion(!paused));
  reduce.addEventListener("change",e=>setMotion(e.matches));
  if(typeof ResizeObserver==="function")new ResizeObserver(size).observe(canvas.parentElement);
  else addEventListener("resize",size);
  if(typeof IntersectionObserver==="function")new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;setMotion(paused)}).observe(figure);
  canvas.addEventListener("pointerdown",e=>{if(e.pointerType==="touch")return;drag={x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId)});
  canvas.addEventListener("pointermove",e=>{if(!drag)return;tilt=Math.max(-1.1,Math.min(1.1,tilt+(e.clientX-drag.x)*.008));pitch=Math.max(-.95,Math.min(.95,pitch+(e.clientY-drag.y)*.008));drag={x:e.clientX,y:e.clientY};draw()});
  for(const event of ["pointerup","pointercancel","lostpointercapture"])canvas.addEventListener(event,()=>{drag=null});
}
