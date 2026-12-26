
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
    const start = {yaw:.78, pitch:.28};
    let yaw=start.yaw, pitch=start.pitch, w=0, h=0, pointer=null, frame=0;

    const faces = [], axles = [-1.369, 1.485], tau = Math.PI * 2;
    const poly = (points, material, normal = null) => faces.push({points, material, normal});
    const join = (a,b,styles) => a.forEach((p,i) => {
      const n=(i+1)%a.length;
      poly([p,a[n],b[n],b[i]],typeof styles==="string"?styles:styles[i]);
    });
    const clamp = (n,lo,hi) => Math.max(lo,Math.min(hi,n));
    const wheelY=.338, wheelR=.337;
    // W211 saloon: three-box profile, long wheelbase and rounded shoulders.
    // Dimensions are body proportions, not a scan or engineering reference.
    const keys = [
      [-2.478,.647,.719,.353],[-2.423,.755,.803,.295],[-2.30,.842,.876,.265],
      [-2.08,.878,.91,.244],[-1.84,.902,.932,.237],[-1.50,.917,.955,.222],
      [-1.23,.911,.971,.226],[-.91,.891,.983,.234],[-.48,.878,.982,.233],
      [0,.877,.974,.230],[.39,.882,.965,.230],[.78,.891,.956,.235],
      [1.09,.894,.932,.244],[1.40,.910,.908,.245],[1.67,.912,.871,.250],
      [1.91,.897,.823,.253],[2.10,.862,.779,.271],[2.24,.785,.740,.292],[2.34,.665,.700,.340]
    ];
    function at(x){
      const i=clamp(keys.findIndex(k=>k[0]>=x),1,keys.length-1);
      const a=keys[i-1],b=keys[i],t=(x-a[0])/(b[0]-a[0]);
      return a.slice(1).map((v,j)=>v+(b[j+1]-v)*t);
    }
    const xs=[...keys.map(k=>k[0]),...axles.flatMap(axle=>[-.38,-.34,-.27,-.18,0,.18,.27,.34,.38].map(dx=>axle+dx))].sort((a,b)=>a-b);
    const rings=xs.map(x=>{
      const [z,y,bottom]=at(x);
      const dx=Math.min(...axles.map(a=>Math.abs(x-a)));
      const arch=dx<.379 ? wheelY+Math.sqrt(.379*.379-dx*dx)-.005 : bottom;
      const cut=Math.min(y-.055,Math.max(bottom,arch));
      const shoulder=Math.max(cut+.02,y-.23);
      return [[x,cut,z*.947],[x,shoulder,z],[x,y-.105,z*.987],[x,y-.022,z*.893],
        [x,y,z*.677],[x,y+.012,0],[x,y,-z*.677],[x,y-.022,-z*.893],[x,y-.105,-z*.987],
        [x,shoulder,-z],[x,cut,-z*.947],[x,bottom,-z*.53],[x,bottom,z*.53]];
    });
    const bodyMats=["paint","paint","paint","paint","paint","paint","paint","paint","paint","paint","under","under","under"];
    for(let i=1;i<rings.length;i++)join(rings[i-1],rings[i],bodyMats);
    poly(rings[0],"paint",[-1,0,0]);poly(rings.at(-1),"paint",[1,0,0]);

    const roof=[
      [-1.65,.958,.705],[-1.38,1.09,.676],[-1.13,1.263,.636],[-.88,1.397,.584],[-.70,1.443,.55],
      [-.43,1.456,.546],[-.15,1.452,.55],[.15,1.426,.560],[.31,1.38,.581],[.54,1.234,.627],[.79,.967,.726]
    ];
    const belt=x=>at(x)[1]-.037;
    function sidePoint(x,t,s,offset=0){
      const i=clamp(roof.findIndex(k=>k[0]>=x),1,roof.length-1);
      const a=roof[i-1], b=roof[i], f=clamp((x-a[0])/(b[0]-a[0]),0,1);
      const y=a[1]+(b[1]-a[1])*f, z=a[2]+(b[2]-a[2])*f, base=belt(x);
      return [x,base+(y-base)*t,(.793+(z-.793)*t+offset)*s];
    }
    function sideRibbon(x1,x2,s,lo,hi,mat,offset=.004){
      poly([sidePoint(x1,lo,s,offset),sidePoint(x1,hi,s,offset),sidePoint(x2,hi,s,offset),sidePoint(x2,lo,s,offset)],mat,[0,.26,s]);
    }
    for(let i=1;i<roof.length;i++){
      const [a,b]=[roof[i-1],roof[i]];
      const shape=([x,y,z])=>[[x,y,z],[x,y+.032,0],[x,y,-z]];
      const p=shape(a),q=shape(b);
      for(let k=0;k<2;k++)poly([p[k],p[k+1],q[k+1],q[k]],i<=3||i>=9?"glass":"paint",i<=3?[-.56,.83,0]:i>=9?[.66,.75,0]:[0,1,0]);
      for(const s of [-1,1]){
        if(i>=2 && i<=9){
          const xa=a[0]+(i===2?.055:.001);
          const xb=b[0]-(i===9?.075:.001);
          sideRibbon(a[0],b[0],s,0,.12,"paint");
          sideRibbon(a[0],b[0],s,.87,1,"paint");
          sideRibbon(a[0],xa,s,.12,.87,"paint");
          sideRibbon(xb,b[0],s,.12,.87,"paint");
          sideRibbon(xa,xb,s,.17,.87,"glass");
          sideRibbon(xa,xb,s,.12,.17,"metal");
        } else {
          sideRibbon(a[0],b[0],s,0,1,"paint");
        }
      }
    }
    for(const s of [-1,1]){
      sideRibbon(-.332,-.268,s,.11,.96,"grille",.012);
      sideRibbon(-.91,-.862,s,.13,.86,"grille",.012);
      const sideLine=(x0,x1,y0,y1,w,mat)=>{
        const z=x=>at(x)[0]*1.004;
        poly([[x0,y0,s*z(x0)],[x1,y1,s*z(x1)],[x1,y1+w,s*z(x1)],[x0,y0+w,s*z(x0)]],mat,[0,.12,s]);
      };
      sideLine(-1.08,.98,.663,.661,.017,"metal");
      for(const x of [-1.035,-.312,.79]){
        poly([[x,.424,s*.874],[x+.011,.425,s*.877],[x+.012,.901,s*.871],[x,.901,s*.870]],"seam",[0,0,s]);
      }
      for(const x of [-.88,-.15])sideLine(x,x+.135,.809,.81,.025,"metal");
      poly([[.57,1.021,.77*s],[.58,1.091,.88*s],[.45,1.11,1.01*s],[.34,1.094,.98*s],[.32,1.045,.88*s]],"paint",[.3,.8,s*.6]);
      poly([[.341,1.056,.906*s],[.455,1.048,1.006*s],[.457,1.069,1.005*s],[.337,1.077,.912*s]],"metal",[-1,0,s*.6]);
    }

    // Sculpted front lamps, chrome grille and three-pointed bonnet emblem.
    const noseX=z=>2.351-.154*Math.pow(Math.abs(z)/.91,2);
    const lens=(s,cy,cz,ry,rz,mat,extra=0)=>{
      const points=Array.from({length:22},(_,i)=>{
        const t=i*tau/22, u=Math.cos(t), v=Math.sin(t), z=s*(cz+rz*u+.024*v);
        return [noseX(z)+extra,cy+ry*v-.031*u,z];
      });
      poly(points,mat,[.80,.27,s*.36]);
    };
    for(const s of [-1,1]){
      lens(s,.687,.650,.102,.155,"metal",.012);
      lens(s,.690,.651,.086,.137,"headlight",.019);
      lens(s,.697,.391,.084,.083,"metal",.012);
      lens(s,.700,.392,.067,.067,"headlight",.019);
      lens(s,.686,.677,.047,.045,"projector",.022);
      lens(s,.696,.389,.034,.028,"projector",.022);
      const rear=[[-2.433,.666,.533*s],[-2.434,.792,.547*s],[-2.348,.809,.757*s],[-2.249,.778,.861*s],[-2.253,.682,.848*s],[-2.338,.651,.729*s]];
      poly(rear,"tail",[-.80,.14,s*.55]);
      poly(rear.map(([x,y,z])=>[x-.006,y*.23+.552,z]),"redline",[-.80,.14,s*.55]);
    }
    const front=(y,z,o=0)=>[noseX(z)+o,y,z];
    poly([front(.540,-.238),front(.540,.238),front(.739,.306),front(.739,-.306)],"metal",[1,.23,0]);
    poly([front(.554,-.220,.007),front(.554,.220,.007),front(.724,.287,.007),front(.724,-.287,.007)],"grille",[1,.12,0]);
    for(const y of [.585,.620,.655,.690]){
      const z=.233+(y-.585)*.39;
      poly([front(y,-z,.014),front(y,z,.014),front(y+.012,z,.014),front(y+.012,-z,.014)],"metal",[1,.42,0]);
    }
    poly([front(.382,-.429,-.006),front(.382,.429,-.006),front(.494,.496,-.006),front(.494,-.496,-.006)],"grille",[1,.06,0]);
    const emblem=(r,a)=>[2.285+r*.13*Math.sin(a),.790+r*Math.cos(a),r*Math.sin(a)];
    for(let j=0;j<24;j++){
      const a=j*tau/24,b=(j+1)*tau/24;
      poly([emblem(.038,a),emblem(.038,b),emblem(.031,b),emblem(.031,a)],"metal",[1,.2,0]);
    }
    for(let j=0;j<3;j++){
      const a=j*tau/3;
      poly([emblem(.032,a),emblem(.008,a-.7),emblem(.009,a+.71)],"metal",[1,.2,0]);
    }
    poly([[-2.483,.472,-.182],[-2.483,.472,.182],[-2.483,.554,.182],[-2.483,.554,-.182]],"metal",[-1,0,0]);
    for (const x of axles) for (const side of [-1,1]) {
      const ring=(z,r)=>Array.from({length:32},(_,i)=>[x+r*Math.cos(i*tau/32),wheelY+r*Math.sin(i*tau/32),z*side]);
      const levels=[[.69,.304],[.74,wheelR],[.906,wheelR],[.948,.300],[.955,.235],[.958,.213]];
      const tire=levels.map(([z,r])=>ring(z,r));
      for(let j=1;j<tire.length;j++)join(tire[j-1],tire[j],j===5?"metal":"rubber");
      poly(tire[0],"rubber",[0,0,-side]);poly(tire.at(-1),"wheel",[0,0,side]);
      for(let k=0;k<5;k++)for(const d of [-.09,.09]){
        const a=k*tau/5+d;
        const p=(r,o)=>[x+r*Math.cos(a+o),wheelY+r*Math.sin(a+o),.963*side];
        poly([p(.057,-.24),p(.209,-.056),p(.209,.049),p(.057,.19)],"metal",[0,0,side]);
      }
      poly(ring(.967,.055),"metal",[0,0,side]);poly(ring(.970,.025),"wheel",[0,0,side]);
    }

    function normal(points, given) {
      if(given)return given;
      const [a,b,c]=points;
      const p=b.map((v,i)=>v-a[i]),q=c.map((v,i)=>v-a[i]);
      return [p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]];
    }
    const shades = {under:[49,62,66],rubber:[35,44,48],wheel:[33,45,50],metal:[157,176,179],grille:[22,34,40],glass:[65,83,99],headlight:[223,238,250],projector:[96,121,139],seam:[57,67,74],tail:[188,36,52],redline:[252,116,123]};
    function draw() {
      frame=0;
      if(!w||!h)return;
      const css=getComputedStyle(lab);
      const tone=key=>css.getPropertyValue(key).trim().replace("#","").match(/.{2}/g).map(x=>parseInt(x,16));
      const mid=tone("--paint"),shine=tone("--paint-hi"), dark=tone("--paint-lo");
      const matte=lab.dataset.finish==="matte";
      const sin=Math.sin(yaw),cos=Math.cos(yaw),sp=Math.sin(pitch),cp=Math.cos(pitch);
      const scale=Math.min(w*.153,h*.256), pivot=.69;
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
      const shadow=Array.from({length:38},(_,i)=>project([2.36*Math.cos(i*tau/38),.002,1.13*Math.sin(i*tau/38)]));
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
    caption.textContent="Stylized 3D model · Drag to orbit, or use the view buttons";
    new ResizeObserver(resize).observe(canvas);resize();
  }
}
