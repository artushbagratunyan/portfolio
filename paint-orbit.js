
"use strict";
{
  const view = document.querySelector(".lab-view");
  const canvas = view?.querySelector("#lab-orbit");
  const context = canvas?.getContext("2d");
  if (context && typeof ResizeObserver === "function") {
    const lab = view.closest(".lab");
    const controls = view.querySelector(".orbit-controls");
    const fallback = view.querySelector(".lab-car");
    const caption = view.querySelector("figcaption");
    const start = {yaw:.53, pitch:.34};
    let yaw=start.yaw, pitch=start.pitch, w=0, h=0, pointer=null, frame=0;
    const faces = [], axles = [-1.36, 1.35], tau = Math.PI * 2;
    const poly = (points, material, normal = null) => faces.push({points, material, normal});
    const join = (a,b,styles) => a.forEach((p,i) => {
      const n=(i+1)%a.length;
      poly([p,a[n],b[n],b[i]],typeof styles==="string"?styles:styles[i]);
    });
    const clamp = (n,lo,hi) => Math.max(lo,Math.min(hi,n));
    const wheelY=.435, wheelR=.433;
    // Cross sections shape the fenders, hood and almost-flat underbody.
    const sections = [
      [-2.13,.61,.73,.47],[-2.02,.82,.88,.38],[-1.83,.92,.96,.35],
      [-1.63,.96,1.02,.35],[-1.36,.97,1.04,.35],[-1.09,.96,1.02,.35],[-.89,.91,.98,.35],
      [-.63,.87,.96,.33],[0,.86,.97,.33],[.65,.87,.96,.33],
      [.88,.92,.95,.35],[1.08,.96,.94,.35],[1.35,.97,.91,.35],[1.62,.95,.86,.35],
      [1.82,.91,.78,.35],[2.01,.82,.70,.37],[2.12,.65,.62,.44]
    ];
    const rings = sections.map(([x,z,y,bottom]) => {
      const dx = Math.min(...axles.map(axle=>Math.abs(x-axle)));
      const arch = dx<.465 ? wheelY+Math.sqrt(.465*.465-dx*dx)-.018 : bottom;
      // Reserve several distinct horizontal surfaces, even when the wheel opening is high.
      const cut=Math.min(y-.075,Math.max(bottom,arch));
      const shoulder=(cut+y)/2;
      return [[x,cut,z*.92],[x,shoulder,z],[x,y-.034,z*.92],[x,y,z*.69],
        [x,y,-z*.69],[x,y-.034,-z*.92],[x,shoulder,-z],[x,cut,-z*.92],[x,bottom,-z*.56],[x,bottom,z*.56]];
    });
    const bodyMats=["paint","paint","paint","paint","paint","paint","paint","under","under","under"];
    for(let i=1;i<rings.length;i++)join(rings[i-1],rings[i],bodyMats);
    poly(rings[0],"paint",[-1,0,0]); poly(rings.at(-1),"paint",[1,0,0]);

    // The roof has separate side glazing, rear glass and windshield.
    const cabin=[
      [-1.71,.991,.665],[-1.27,1.28,.69],[-.86,1.55,.59],[-.67,1.60,.53],
      [.08,1.60,.54],[.27,1.55,.59],[.78,.967,.71]
    ].map(([x,y,z])=>[[x,.953,.74],[x,y,z],[x,y,-z],[x,.953,-.74]]);
    for(let i=1;i<cabin.length;i++){
      const [a,b]=[cabin[i-1],cabin[i]];
      for(const j of [0,2])poly([a[j],a[j+1],b[j+1],b[j]],i===3||i===5?"paint":"glass",[0,.24,j===0?1:-1]);
      poly([a[1],a[2],b[2],b[1]],i<=2||i===6?"glass":"paint",i<=2?[-.57,.82,0]:i===6?[.74,.68,0]:[0,1,0]);
    }
    const band=(x, y, inner, outer, color, front) => {
      const s=front?1:-1;
      for (const side of [-1,1]) {
        const z=side;
        poly([[x+s*.004,y,inner*z],[x-s*.084,y+.018,outer*z],[x-s*.084,y+.082,outer*z],[x+s*.004,y+.064,inner*z]],color,[s,.16,z*.25]);
      }
    };
    band(2.105,.579,.36,.73,"headlight",true);
    band(-2.12,.727,.31,.745,"tail",false);
    poly([[2.125,.456,-.39],[2.125,.456,.39],[2.125,.553,.40],[2.125,.553,-.40]],"grille",[1,0,0]);
    poly([[-2.136,.505,-.39],[-2.136,.505,.39],[-2.136,.60,.46],[-2.136,.60,-.46]],"grille",[-1,0,0]);
    for (const s of [-1,1]) {
      // Mirrors and a small inset handle on each door.
      const mirror=[[.48,1.06,.715*s],[.46,1.15,.87*s],[.26,1.14,.99*s],[.18,1.07,.97*s],[.29,1.045,.80*s]];
      poly(mirror,"paint",[0,1,s*.3]);
      poly([mirror[1],mirror[2],mirror[3],[.43,1.05,.85*s]],"paint",[.5,0,s]);
      poly([[.02,.86,.87*s],[-.22,.86,.873*s],[-.21,.88,.870*s],[.02,.88,.868*s]],"grille",[0,0,s]);
    }
    for (const x of axles) for (const side of [-1,1]) {
      const ring=(z,r)=>Array.from({length:28},(_,i)=>[x+r*Math.cos(i*tau/28),wheelY+r*Math.sin(i*tau/28),z*side]);
      const levels=[[.74,.396],[.79,wheelR],[.953,wheelR],[.998,.391],[1.011,.315],[1.014,.28]];
      const tire = levels.map(([z,r])=>ring(z,r));
      for(let j=1;j<tire.length;j++)join(tire[j-1],tire[j],j===5?"metal":"rubber");
      poly(tire[0],"rubber",[0,0,-side]); poly(tire.at(-1),"wheel",[0,0,side]);
      for(let k=0;k<10;k++){
        const a=k*tau/10;
        const spoke=(r,d)=>[x+r*Math.cos(a+d),wheelY+r*Math.sin(a+d),1.016*side];
        poly([spoke(.065,-.29),spoke(.274,-.089),spoke(.274,.008),spoke(.065,.23)],"metal",[0,0,side]);
      }
      poly(ring(1.019,.078),"metal",[0,0,side]);
      poly(ring(1.022,.036),"wheel",[0,0,side]);
    }

    function normal(points, given) {
      if(given)return given;
      const [a,b,c]=points;
      const p=b.map((v,i)=>v-a[i]),q=c.map((v,i)=>v-a[i]);
      return [p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]];
    }
    const shades = {under:[49,62,66],rubber:[35,44,48],wheel:[33,45,50],metal:[157,176,179],grille:[22,34,40],glass:[76,106,114],headlight:[222,255,241],tail:[240,75,85]};
    function draw() {
      frame=0;
      if(!w||!h)return;
      const css=getComputedStyle(lab);
      const tone=key=>css.getPropertyValue(key).trim().replace("#","").match(/.{2}/g).map(x=>parseInt(x,16));
      const mid=tone("--paint"),shine=tone("--paint-hi"), dark=tone("--paint-lo");
      const matte=lab.dataset.finish==="matte";
      const sin=Math.sin(yaw),cos=Math.cos(yaw),sp=Math.sin(pitch),cp=Math.cos(pitch);
      const scale=Math.min(w*.171,h*.256), pivot=.69;
      const project=([x,y,z])=>{
        const horizontal=x*cos-z*sin, depth=x*sin+z*cos;
        const up=(y-pivot)*cp-depth*sp, d=(y-pivot)*sp+depth*cp, perspective=8/(8-d);
        return [w*.5+horizontal*scale*perspective,h*.51-up*scale*perspective,d];
      };
      const path=points=>{
        context.beginPath();context.moveTo(points[0][0],points[0][1]);
        for(let i=1;i<points.length;i++)context.lineTo(points[i][0],points[i][1]);
      };
      context.clearRect(0,0,w,h);
      context.save();
      context.strokeStyle="rgba(121,242,211,.14)";context.lineWidth=1;
      for(let i=-5;i<=5;i++){
        path([project([i*.54,-.026,-2.05]),project([i*.54,-.026,2.05])]);context.stroke();
      }
      for(let i=-4;i<=4;i++){
        path([project([-2.7,-.026,i*.51]),project([2.7,-.026,i*.51])]);context.stroke();
      }
      const shadow=Array.from({length:38},(_,i)=>project([2.11*Math.cos(i*tau/38),.002,1.13*Math.sin(i*tau/38)]));
      path(shadow);context.closePath();context.fillStyle="rgba(4,9,12,.65)";context.fill();
      const sorted = faces.map(({points,material,normal:known})=>{
        const ps=points.map(project), nn=normal(points,known), length=Math.hypot(...nn)||1;
        return {ps,material, lit:Math.abs((nn[0]*.4+nn[1]*.88+nn[2]*.255)/length),
          depth:ps.reduce((sum,p)=>sum+p[2],0)/ps.length};
      }).sort((a,b)=>a.depth-b.depth);
      for(const {ps,material,lit} of sorted){
        let color;
        if(material==="paint"){
          const t=matte?lit*.59:lit*.88;
          color=mid.map((c,i)=>t<.48?dark[i]+(c-dark[i])*t/.48:c+(shine[i]-c)*(t-.48)/.52);
        } else {
          const factor=material==="headlight"||material==="tail"?1:.62+lit*.46;
          color=shades[material].map(c=>c*factor);
        }
        context.fillStyle="rgb("+color.map(x=>Math.round(clamp(x,0,255))).join(",")+")";
        path(ps);context.closePath();context.fill();
        context.lineWidth=.55;context.strokeStyle=context.fillStyle;context.stroke();
      }
      context.restore();
    }
    function schedule(){if(!frame)frame=requestAnimationFrame(draw);}
    function resize(){
      const box=canvas.getBoundingClientRect(), dpr=Math.min(devicePixelRatio||1,1.75);
      w=box.width;h=box.height;
      canvas.width=Math.max(1,Math.round(w*dpr));canvas.height=Math.max(1,Math.round(h*dpr));
      context.setTransform(dpr,0,0,dpr,0,0);schedule();
    }
    function rotate(delta){yaw=(yaw+delta)%tau;schedule();}
    canvas.addEventListener("pointerdown",e=>{
      if(!e.isPrimary||e.button!==0)return;
      pointer={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);
      canvas.classList.add("dragging");
    });
    canvas.addEventListener("pointermove",e=>{
      if(pointer?.id!==e.pointerId)return;
      const dx=e.clientX-pointer.x, dy=e.clientY-pointer.y;
      pitch=clamp(pitch+dy*.006,.13,.84);pointer.x=e.clientX;pointer.y=e.clientY;rotate(dx*.009);
    });
    for(const event of ["pointerup","pointercancel","lostpointercapture"])canvas.addEventListener(event,e=>{
      if(pointer?.id!==e.pointerId)return;pointer=null;canvas.classList.remove("dragging");
    });
    controls.addEventListener("click",e=>{
      const action=e.target.closest("[data-orbit]")?.dataset.orbit;
      if(action==="reset"){yaw=start.yaw;pitch=start.pitch;schedule();}
      else if(action==="left"||action==="right")rotate(action==="left"?-.36:.36);
    });
    new MutationObserver(schedule).observe(lab,{attributes:true,attributeFilter:["style","data-finish"]});
    canvas.hidden=false;controls.hidden=false;fallback.classList.add("lab-car-fallback");
    caption.textContent="Original 3D concept · Drag to orbit, or use the view buttons";
    new ResizeObserver(resize).observe(canvas);resize();
  }
}
