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
