"use strict";
{
  const Audio = window.AudioContext || window.webkitAudioContext;
  const controls = document.querySelector(".sound-controls");
  const toggle = document.querySelector("#sound-toggle");
  if (Audio && controls && toggle) {
    const key = "ab-portfolio-sound";
    const label = document.querySelector("#sound-state");
    const dialog = document.querySelector("#project-dialog");
    const sounds = {
      tap:   [.045, 1450, 510, .37],
      open:  [.158,  430, 1850, .28],
      close: [.102, 1480, 370, .25],
      fold:  [.082,  760, 320, .33]
    };
    let enabled = false, context, master, noise, last = -Infinity;
    try { enabled = localStorage.getItem(key) === "on"; } catch {}
    const sync = () => {
      toggle.setAttribute("aria-pressed", String(enabled));
      label.textContent = enabled ? "on" : "off";
    };
    function prepare() {
      if (!context || context.state === "closed") {
        context = new Audio();
        master = context.createGain();
        master.gain.value = .13;
        master.connect(context.destination);
        noise = context.createBuffer(1, Math.ceil(context.sampleRate * .19), context.sampleRate);
        const samples = noise.getChannelData(0);
        let seed=97,lastSample=0;
        for (let i=0;i<samples.length;i++) {
          seed=(Math.imul(1664525,seed)+1013904223)>>>0;
          const input=seed/4294967296*2-1;
          samples[i]=input*.88+lastSample*.12;
          lastSample=input;
        }
        last=-Infinity;
      }
      return context.state === "running" ? Promise.resolve() : context.resume();
    }
    function play(kind) {
      if (!enabled || document.hidden) return;
      let ready;
      try { ready=prepare(); } catch { return; }
      ready.then(() => {
        if (!enabled || document.hidden || context.state!=="running") return;
        const now=context.currentTime;
        if(now-last<.054)return;
        last=now;
        const [length,from,to,level]=sounds[kind];
        const source=context.createBufferSource(), filter=context.createBiquadFilter(), gain=context.createGain();
        source.buffer=noise;
        filter.type="bandpass";
        filter.Q.value=kind==="tap"?1.12:.78;
        filter.frequency.setValueAtTime(from,now);
        filter.frequency.exponentialRampToValueAtTime(to,now+length*.9);
        gain.gain.setValueAtTime(.0001,now);
        gain.gain.linearRampToValueAtTime(level,now+(kind==="open"?.025:.006));
        gain.gain.exponentialRampToValueAtTime(.0001,now+length);
        source.connect(filter);
        filter.connect(gain);
        gain.connect(master);
        source.onended=()=>{source.disconnect();filter.disconnect();gain.disconnect();};
        source.start(now);
        source.stop(now+length+.005);
      }).catch(()=>{});
    }
    toggle.addEventListener("click", () => {
      enabled=!enabled;
      try { localStorage.setItem(key, enabled ? "on" : "off"); } catch {}
      sync();
      if (enabled) {
        if(master && context?.state!=="closed") master.gain.value=.13;
        play("tap");
      } else if (master) master.gain.value=0;
    });
    document.addEventListener("click", e => {
      if (!enabled || e.button!==0 || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const el=e.target?.closest?.("a,button,summary");
      if (!el || el===toggle) return;
      if (el.matches("[data-case]") && dialog?.open) play("open");
      else if (el.matches("#build summary,.no-script-case summary")) play("fold");
      else if (el.matches('.header nav a[href^="#"],.foot-nav a[href^="#"],.mast-notes a[href^="#"],#page-motion')) play("tap");
    });
    document.addEventListener("save-flow:start",()=>play("tap"));
    dialog?.addEventListener("close",()=>play("close"));
    sync();
    controls.hidden=false;
  }
}
