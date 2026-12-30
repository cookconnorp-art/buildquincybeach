/* Small helpers every opened piece shares. The main page listens for these messages. */
window.QB={
  tell:m=>{if(m.ready)window.__ok=1;if(parent!==window)parent.postMessage(Object.assign({qb:1},m),'*');else if(m.open)location.href='../'+m.open;else if(m.go)location.href='../../index.html'+(m.vote?'?vote='+m.vote:'')+m.go},
  still:matchMedia('(prefers-reduced-motion: reduce)').matches,
  clamp:(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp:(a,b,t)=>a+(b-a)*t,smooth:t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)},
  loop:f=>{let l=performance.now(),t=0;const s=n=>{const dt=Math.min(.05,(n-l)/1000);l=n;if(!document.hidden){t+=dt;f(t,dt)}requestAnimationFrame(s)};requestAnimationFrame(s)}};
/* if something this piece needs is missing (usually 3D graphics), say so instead of leaving a blank screen */
for(const e of['error','unhandledrejection'])addEventListener(e,()=>{if(!window.__ok)QB.tell({fail:1})});
addEventListener('keydown',e=>{if(e.key==='Escape')QB.tell({close:1})});
