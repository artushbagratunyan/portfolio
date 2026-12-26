
"use strict";
{
  const lab = document.querySelector(".lab");
  const controls = lab?.querySelector(".lab-options");
  if (controls) {
    const readout = lab.querySelector("#paint-readout");
    const update = () => {
      const paint = controls.querySelector('input[name="paint"]:checked');
      const finish = controls.querySelector('input[name="finish"]:checked');
      const tones = paint.dataset.tones.split(",");
      ["--paint","--paint-hi","--paint-lo"].forEach((prop, index) => lab.style.setProperty(prop, tones[index]));
      lab.dataset.finish = finish.value;
      const next = paint.value + " / " + (finish.value === "gloss" ? "Gloss" : "Matte");
      if (readout.textContent !== next) readout.textContent = next;
    };
    controls.addEventListener("change", update);
    controls.querySelector("#lab-reset").addEventListener("click", () => {
      controls.querySelectorAll("input[checked]").forEach(input => { input.checked = true; });
      update();
    });
    update();
    controls.hidden = false;
  }
}
