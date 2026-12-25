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
const paintStudio=document.querySelector("#paint-studio");
const paintOptions=document.querySelector("#paint-options");
const finishName=document.querySelector("#finish-name");
if(paintStudio && paintOptions && finishName){
  const swatches=[...paintOptions.querySelectorAll("button[data-paint]")];
  paintOptions.hidden=false;
  for(const button of swatches)button.addEventListener("click",()=>{
    for(const swatch of swatches)swatch.setAttribute("aria-pressed",String(swatch===button));
    paintStudio.dataset.paint=button.dataset.paint;
    finishName.textContent=button.getAttribute("aria-label");
  });
}
