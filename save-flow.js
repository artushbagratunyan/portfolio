"use strict";
{
  const demo=document.querySelector("#save-flow");
  const save=document.querySelector("#flow-save");
  const status=document.querySelector("#flow-status");
  const record=document.querySelector("#flow-store-copy");
  if(demo && save && status && record){
    const reduce=matchMedia("(prefers-reduced-motion: reduce)");
    const motion=document.querySelector("#page-motion");
    let timer=0;
    const motionAllowed=()=>!reduce.matches && document.documentElement.dataset.pageMotion!=="off";
    function finish(){
      clearTimeout(timer);
      timer=0;
      demo.dataset.phase="saved";
      record.textContent="Vehicle saved";
      status.textContent="Vehicle saved in the demo";
      save.removeAttribute("aria-disabled");
    }
    save.hidden=false;
    save.addEventListener("click",()=>{
      if(timer)return;
      demo.dispatchEvent(new Event("save-flow:start",{bubbles:true}));
      if(!motionAllowed()){
        if(demo.dataset.phase==="saved"){
          status.textContent="";
          queueMicrotask(finish);
        }else finish();
        return;
      }
      save.setAttribute("aria-disabled","true");
      record.textContent="Saving vehicle";
      status.textContent="Passing the request to the API";
      demo.dataset.phase="running";
      timer=setTimeout(finish,1080);
    });
    const stopMotion=()=>{if(timer && !motionAllowed())finish();};
    reduce.addEventListener?.("change",stopMotion);
    motion?.addEventListener("click",stopMotion);
  }
}
