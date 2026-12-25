"use strict";
const caseStudies={"garagex":{"title":"GarageX","status":"In development","kind":"Personal build","detail":"GarageX connects a searchable vehicle catalog and private garage to an interactive vehicle studio. I work across the Django API, PostgreSQL data model, and the Next.js interface. The 3D studio uses Three.js and React Three Fiber. I’m refining vehicle coverage and the 2D fallback before a public release.","url":"https://github.com/artushbagratunyan/GarageX/tree/dev","link":"View source"},"learn":{"title":"Easy Learn","status":"Source available","kind":"Team project","detail":"Easy Learn gives beginners short code missions with feedback. My contribution in Wave 3.1 included server-side attempts and completions, mission publishing, and progress that survives a page reload. The linked pull request shows the implementation and its review history.","url":"https://github.com/artushbagratunyan/easy-learn/pull/38","link":"View my pull request"},"atlas":{"title":"ATLAS","status":"Source available","kind":"Team project","detail":"ATLAS is an interactive world atlas built by a team. My work covered backend data loading and validation alongside frontend geographic utilities. The linked pull request shows the map palettes and coordinate helpers.","url":"https://github.com/Aramo03/Atlas-Project/pull/16","link":"View my pull request"},"geko":{"title":"GEKO","status":"Contribution","kind":"Team project","detail":"GEKO is a collaborative education website. I worked on parts of the frontend and its multilingual interface. The linked pull request shows my contributions to the header, footer, homepage hero, and translations.","url":"https://github.com/Aramo03/geko-project/pull/50","link":"View my pull request"},"ventum":{"title":"Ventum","status":"Merged contribution","kind":"Team project","detail":"Ventum is a team-built e-commerce project. My contribution was the backend language adapter for Idram, not the payment integration as a whole. I added Django tests for all three supported languages, the English default when no language is supplied, and rejection of unsupported languages.","url":"https://github.com/Aramo03/ventum-project/pull/36","link":"View my pull request"}};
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

const sculpture=document.querySelector("#sculpture");
const canvas=document.querySelector("#strata");
const toggle=document.querySelector("#motion-toggle");
const hint=document.querySelector("#drag-hint");
const ctx=canvas?.getContext("2d");
if(sculpture && canvas && toggle && ctx){
  const still=matchMedia("(prefers-reduced-motion: reduce)");
  const camYaw=-.36, camPitch=.39, polygons=[];
  const add=(v,tone)=>polygons.push({v,tone});
  const rotate=(x,z,a)=>[x*Math.cos(a)-z*Math.sin(a),x*Math.sin(a)+z*Math.cos(a)];
  const loft=(outline,cx,cy,cz,angle,height,accent=false)=>{
    const rim=(s,y)=>outline.map(([x,z])=>{const [u,v]=rotate(x*s,z*s,angle);return [cx+u,cy+y,cz+v]});
    const rings=[rim(.94,-height/2),rim(1,-height*.38),rim(1,height*.24),rim(.985,height*.27),rim(1,height*.30),rim(.94,height/2)];
    add([...rings[0]].reverse(),"shadow");
    add(rings.at(-1),"top");
    for(let j=0;j<rings.length-1;j++){
      for(let i=0;i<outline.length;i++){
        const n=(i+1)%outline.length;
        add([rings[j][i],rings[j+1][i],rings[j+1][n],rings[j][n]],j===2&&accent?"mint":j===4||j===0?"bevel":"side");
      }
    }
  };
  const layer=[[-1.1,-.45],[-.47,-.71],[.74,-.57],[1.16,-.13],[.64,.50],[-.59,.65],[-1.12,.29]];
  const middle=[[-.93,-.40],[-.48,-.63],[.77,-.5],[.97,-.19],[.59,.50],[-.71,.61],[-1.02,.10]];
  const top=[[-.65,-.4],[-.22,-.52],[.62,-.29],[.71,.12],[.19,.42],[-.65,.29]];
  const cap=[[-.38,-.27],[-.13,-.35],[.36,-.18],[.44,.04],[.21,.29],[-.36,.20]];
  const plinth=[[-1.45,-.73],[1.0,-.75],[1.37,-.39],[1.42,.43],[1.11,.75],[-1.14,.76],[-1.45,.44]];
  loft(plinth,-.08,-1.19,0,0,.115);
  loft(layer,-.28,-.71,-.03,.04,.31,true);
  loft(middle,.16,-.10,.14,.19,.33,true);
  loft(top,.35,.49,.01,-.16,.28,true);
  loft(cap,.60,.99,-.05,.20,.16);
  let w=0,h=0,yaw=camYaw,pitch=camPitch,t=0,drag=null,frame=0,last=0,visible=true,paused=still.matches;
  const normal=(a,b,c)=>{
    const x=b.map((v,i)=>v-a[i]),y=c.map((v,i)=>v-a[i]);
    return [x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]];
  };
  function draw(){
    if(!w||!h)return;
    const zoom=Math.min(w*.25,h*.324),ox=w*.51,oy=h*.47;
    const c=Math.cos(yaw),s=Math.sin(yaw),v=Math.cos(pitch),u=Math.sin(pitch);
    const transform=([x,y,z])=>{
      const px=x*c-z*s,pz=x*s+z*c,py=y*v-pz*u,pd=y*u+pz*v,k=6/(6-pd);
      return {sx:ox+px*zoom*k,sy:oy-py*zoom*k,depth:pd,xyz:[px,py,pd]};
    };
    ctx.clearRect(0,0,w,h);
    ctx.save();ctx.translate(w*.51,h*.79);ctx.scale(1,.25);
    const pool=ctx.createRadialGradient(0,0,0,0,0,zoom*1.9);
    pool.addColorStop(0,"rgba(79,191,160,.2)");pool.addColorStop(1,"rgba(79,191,160,0)");ctx.fillStyle=pool;ctx.fillRect(-zoom*2,-zoom*2,zoom*4,zoom*4);ctx.restore();
    ctx.lineWidth=1;ctx.strokeStyle="rgba(93,176,156,.20)";ctx.beginPath();
    for(let i=-6;i<=6;i++){
      const a=transform([i*.34,-1.27,-2.12]),b=transform([i*.34,-1.27,2.12]);ctx.moveTo(a.sx,a.sy);ctx.lineTo(b.sx,b.sy);
      const p=transform([-2.1,-1.27,i*.34]),q=transform([2.1,-1.27,i*.34]);ctx.moveTo(p.sx,p.sy);ctx.lineTo(q.sx,q.sy);
    }ctx.stroke();
    const sorted=polygons.map(({v:vertices,tone})=>{
      const pts=vertices.map(transform),n=normal(pts[0].xyz,pts[1].xyz,pts[2].xyz),m=Math.hypot(...n)||1;
      return {pts,tone,depth:pts.reduce((sum,p)=>sum+p.depth,0)/pts.length,light:Math.abs((n[0]*-.54+n[1]*.7+n[2]*.46)/m)};
    }).sort((a,b)=>a.depth-b.depth);
    for(const {pts,tone,light} of sorted){
      const brightness=tone==="mint"?57+26*light:tone==="top"?42+45*light:tone==="bevel"?32+48*light:tone==="shadow"?14+12*light:17+39*light;
      ctx.fillStyle="hsl("+(tone==="mint"?164:179+light*11)+" "+(tone==="mint"?72:25)+"% "+brightness+"%)";
      ctx.strokeStyle=tone==="mint"?ctx.fillStyle:"rgba(160,237,220,.3)";ctx.lineWidth=.7;
      ctx.beginPath();ctx.moveTo(pts[0].sx,pts[0].sy);pts.slice(1).forEach(p=>ctx.lineTo(p.sx,p.sy));ctx.closePath();ctx.fill();ctx.stroke();
    }
  }
  function resize(){
    const bounds=canvas.parentElement.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,1.6);
    w=bounds.width;h=bounds.height;
    canvas.width=Math.max(1,Math.round(w*dpr));canvas.height=Math.max(1,Math.round(h*dpr));
    ctx.setTransform(dpr,0,0,dpr,0,0);draw();
  }
  function animate(now){
    if(!visible||paused){frame=0;return}
    if(!last||now-last>=29){
      const elapsed=last?Math.min(60,now-last):0;t+=elapsed;last=now;
      if(!drag)yaw=camYaw+Math.sin(t*.00043)*.27;
      draw();
    }
    frame=requestAnimationFrame(animate);
  }
  function motion(value){
    paused=value;toggle.textContent=paused?"Play motion":"Pause motion";
    toggle.setAttribute("aria-pressed",String(paused));
    if((paused||!visible)&&frame){cancelAnimationFrame(frame);frame=0}
    if(!paused&&visible&&!frame){last=0;frame=requestAnimationFrame(animate)}
  }
  sculpture.classList.add("has-strata");toggle.hidden=false;hint.hidden=!matchMedia("(pointer:fine)").matches;
  resize();motion(paused);
  toggle.addEventListener("click",()=>motion(!paused));
  still.addEventListener("change",e=>motion(e.matches));
  if(typeof ResizeObserver==="function")new ResizeObserver(resize).observe(canvas.parentElement);
  else addEventListener("resize",resize);
  if(typeof IntersectionObserver==="function")new IntersectionObserver(rows=>{visible=rows[0].isIntersecting;motion(paused)}).observe(sculpture);
  canvas.addEventListener("pointerdown",e=>{
    if(e.pointerType==="touch"||e.button!==0)return;
    drag={x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);motion(true);
  });
  canvas.addEventListener("pointermove",e=>{
    if(!drag)return;
    yaw+=(e.clientX-drag.x)*.008;
    pitch=Math.min(.72,Math.max(.12,pitch+(e.clientY-drag.y)*.004));
    drag={x:e.clientX,y:e.clientY};draw();
  });
  ["pointerup","pointercancel","lostpointercapture"].forEach(event=>canvas.addEventListener(event,()=>{drag=null}));
}


const workMotionButton=document.querySelector("#page-motion");
if(workMotionButton){
  const root=document.documentElement, preference=matchMedia("(prefers-reduced-motion: reduce)");
  const motionControls=document.querySelector("#page-motion-controls");
  const label=document.querySelector("#page-motion-label"), hint=document.querySelector("#page-motion-hint");
  const cards=[...document.querySelectorAll("#work .project")].map(card=>({cover:card.querySelector(".project-art"),brand:card.querySelector(".project-brand"),copy:card.querySelector(".project-content")}));
  const nav=document.querySelector(".header nav");
  const navItems=nav?[...nav.querySelectorAll('a[href^="#"]')].map(link=>({link,section:document.querySelector(link.getAttribute("href"))})).filter(item=>item.section):[];
  const stack=document.querySelector(".stack-grid"),tiles=stack?[...stack.children]:[];
  const key="ab-portfolio-page-motion";
  const clamp=value=>Math.max(0,Math.min(1,value));
  let explicit=null,running=false,queued=0;
  try{const saved=localStorage.getItem(key);if(saved==="on"||saved==="off")explicit=saved==="on"}catch{}
  const set=(element,key,value)=>{if(element.style.getPropertyValue(key)!==value)element.style.setProperty(key,value)};
  function render(){
    queued=0;
    const height=root.clientHeight,max=root.scrollHeight-height;
    const atBottom=max>0&&scrollY>=max-5;
    const active=navItems.filter(item=>item.link.offsetWidth>0&&item.section.getBoundingClientRect().top<=(atBottom?height:height*.35)).at(-1)?.link;
    const underline=active?{left:active.offsetLeft,width:active.offsetWidth}:null;
    for(const {link} of navItems){
      if(link===active&&link.getAttribute("aria-current")!=="location")link.setAttribute("aria-current","location");
      if(link!==active&&link.hasAttribute("aria-current"))link.removeAttribute("aria-current");
    }
    if(nav){
      set(nav,"--nav-visible",underline?.width?"1":"0");
      if(underline?.width){set(nav,"--nav-x",underline.left+"px");set(nav,"--nav-width",underline.width+"px");}
    }
    if(!running)return;
    const stackBounds=stack?.getBoundingClientRect();
    const stackPhase=stackBounds?clamp((height-stackBounds.top)/Math.max(1,Math.min(height,stackBounds.height)*1.13)):1;
    const rows=cards.map(({cover})=>{
      const rect=cover.getBoundingClientRect(),phase=clamp((height-rect.top)/Math.max(1,height+rect.height));
      const reveal=clamp((height-rect.top)/Math.max(1,Math.min(height,rect.height)*.84));
      return {phase,reveal};
    });
    set(root,"--page-progress",(max>0?clamp(scrollY/max):0).toFixed(4));
    cards.forEach(({cover,copy},i)=>{
      const {phase,reveal}=rows[i];
      set(cover,"--brand-shift",((1-2*phase)*52).toFixed(1)+"px");
      set(cover,"--brand-scale",(.91+.15*Math.sin(Math.PI*phase)).toFixed(3));
      set(cover,"--brand-spot",(22+56*phase).toFixed(1)+"%");
      set(copy,"--copy-shift",((1-reveal)*22).toFixed(1)+"px");
      set(copy,"--copy-opacity",(.81+.19*reveal).toFixed(3));
    });
    tiles.forEach((tile,i)=>{
      const reveal=clamp((stackPhase-i*.12)/.60);
      set(tile,"--tile-shift",((1-reveal)*23).toFixed(1)+"px");
      set(tile,"--tile-opacity",(.59+.41*reveal).toFixed(3));
    });
  }
  function queue(){if(!queued)queued=requestAnimationFrame(render)}
  function sync(){
    running=explicit===null?!preference.matches:explicit;
    root.dataset.pageMotion=running?"on":"off";
    root.dataset.pageMotionOverride=String(explicit===true);
    workMotionButton.setAttribute("aria-pressed",String(running));
    label.textContent=running?"Motion on":"Motion off";
    hint.textContent=running?"Scroll to see the effect":"Enable to animate on scroll";
    if(!running&&queued){cancelAnimationFrame(queued);queued=0}
    queue();
  }
  for(const {cover} of cards){
    let glowFrame=0,x=0,y=0;
    cover.addEventListener("pointermove",event=>{
      if(!running||event.pointerType==="touch")return;
      x=event.clientX;y=event.clientY;
      if(glowFrame)return;
      glowFrame=requestAnimationFrame(()=>{
        glowFrame=0;if(!running)return;
        const r=cover.getBoundingClientRect();
        set(cover,"--glow-x",(clamp((x-r.left)/Math.max(1,r.width))*100).toFixed(1)+"%");
        set(cover,"--glow-y",(clamp((y-r.top)/Math.max(1,r.height))*100).toFixed(1)+"%");
      });
    },{passive:true});
  }
  workMotionButton.addEventListener("click",()=>{
    explicit=!running;
    try{localStorage.setItem(key,explicit?"on":"off")}catch{}
    sync();
    if(running){
      const inView=cards.find(({cover})=>{const r=cover.getBoundingClientRect();return r.bottom>0&&r.top<root.clientHeight});
      inView?.brand.animate?.([{transform:"scale(.91)"},{transform:"scale(1.045)",offset:.65},{transform:"scale(1)"}],
        {duration:430,easing:"ease-out"});
    }
  });
  addEventListener("scroll",queue,{passive:true});
  addEventListener("resize",queue);
  addEventListener("load",queue,{once:true});
  preference.addEventListener("change",sync);
  motionControls.hidden=false;
  sync();
}
