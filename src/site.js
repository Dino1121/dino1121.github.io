const root=document.documentElement, button=document.querySelector('.theme');let switching=false;
function syncButton(){if(button){button.textContent=root.dataset.theme==='dark'?'☀':'☾';}button?.setAttribute('aria-pressed',String(root.dataset.theme==='dark'));}
syncButton();button?.addEventListener('click',async()=>{if(switching)return;const next=root.dataset.theme==='dark'?'light':'dark';const apply=()=>{root.dataset.theme=next;try{localStorage.setItem('theme',next)}catch{}syncButton();};if(!document.startViewTransition||matchMedia('(prefers-reduced-motion: reduce)').matches){apply();return;}switching=true;const r=button.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,radius=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y));try{const vt=document.startViewTransition(apply);await vt.ready;root.animate({clipPath:[`circle(0px at ${x}px ${y}px)`,`circle(${radius+2}px at ${x}px ${y}px)`]},{duration:850,easing:'cubic-bezier(.65,0,.25,1)',pseudoElement:'::view-transition-new(root)'});await vt.finished;}catch{apply();}finally{switching=false;}});
const search=document.querySelector('#search'),category=document.querySelector('#category');function filter(){let n=0;for(const el of document.querySelectorAll('.note')){const show=(!category.value||el.dataset.category===category.value)&&el.dataset.search.includes(search.value.trim().toLowerCase());el.hidden=!show;if(show)n++;}document.querySelector('#count').textContent=n+' posts';document.querySelector('#no-results').hidden=n!==0||!document.querySelector('.note');}search?.addEventListener('input',filter);category?.addEventListener('change',filter);

// Infinite space: perspective-projected, slowly drifting points at different depths.
const space=document.querySelector('.space-canvas');
if(space){
 const ctx=space.getContext('2d',{alpha:true});
 if(ctx){
  let seed=8211;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
  let w=1,h=1,dpr=1,stars=[],elapsed=0,last=0,frame=0,visible=true;
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const depthMin=.55,depthMax=3.5;
  // Wide, irregular volume rather than a mesh, ring, or isolated object.
  function populate(){seed=8211;const count=Math.round(clamp(w*h/820,420,1750));stars=Array.from({length:count},(_,i)=>{
    const z=depthMin+rand()*(depthMax-depthMin),x=rand()*1.8-.78,y=rand()*1.65-.825;
    return {x:x*z,y:y*z,z,phase:rand()*Math.PI*2,size:Math.pow(rand(),2.2),mint:rand()<.13,bright:rand()<.075,drift:rand()*.45+.55};
  });}
  function draw(){
    const dark=root.dataset.theme==='dark';ctx.clearRect(0,0,w,h);
    const centerX=w*.72,centerY=h*.48;
    const f=Math.min(w*.78,h*1.34), travel=elapsed*.047;
    for(const s of stars){
      const depth=depthMin+((s.z-depthMin-travel*s.drift)%(depthMax-depthMin)+(depthMax-depthMin))%(depthMax-depthMin);
      const scale=f/depth;
      const x=centerX+(s.x+Math.sin(elapsed*.13+s.phase)*.022)*scale;
      const y=centerY+(s.y+Math.cos(elapsed*.11+s.phase)*.018)*scale;
      if(x<0||x>w||y<0||y>h)continue;
      const u=x/w,v=y/h;
      const side=.10+.90*smooth(.25,.77,u);
      const textZone=1-.63*(1-smooth(.28,.65,u))*smooth(.03,.17,v)*(1-smooth(.72,.99,v));
      const edge=smooth(0,.045,u)*smooth(0,.045,1-u)*smooth(0,.055,v)*smooth(0,.055,1-v);
      const life=smooth(depthMin,depthMin+.24,depth)*(1-smooth(depthMax-.35,depthMax,depth));
      const near=1-(depth-depthMin)/(depthMax-depthMin);
      const twinkle=.83+.17*Math.sin(elapsed*(.37+s.drift*.35)+s.phase);
      const a=side*textZone*edge*life*twinkle*(.20+near*.47)*(s.bright?1.15:.85);
      const alpha=clamp(a*(dark?1.25:1.45),0,.87);
      const radius=clamp((.44+s.size*1.04)*( .65+near*.70),.45,2.15);
      if(alpha<.012)continue;
      // Light only: sparse, luminous silver and jade points, not dark specks.
      if(!dark){
        const featured=s.mint||s.bright;
        if(!featured && (s.phase/(Math.PI*2)>.42 || s.size<.12))continue;
        const clean=smooth(.35,.72,u);
        const intensity=clamp(a*2.05*clean,0,.82);
        if(intensity<.035)continue;
        const r=clamp(radius*(featured?1.65:1.25),.75,3.1);
        const tint=s.mint?'65,153,133':'145,164,177';
        const extent=r*(featured?3.8:2.5);
        const halo=ctx.createRadialGradient(x,y,0,x,y,extent);
        halo.addColorStop(0,`rgba(${tint},${intensity*.43})`);
        halo.addColorStop(.32,`rgba(${tint},${intensity*.24})`);
        halo.addColorStop(1,`rgba(${tint},0)`);
        ctx.fillStyle=halo;ctx.fillRect(x-extent,y-extent,extent*2,extent*2);
        const point=ctx.createRadialGradient(x-r*.2,y-r*.25,0,x,y,r);
        point.addColorStop(0,`rgba(255,255,255,${Math.min(1,intensity*1.65)})`);
        point.addColorStop(.36,`rgba(248,255,253,${intensity*1.05})`);
        point.addColorStop(.74,`rgba(${tint},${intensity*.72})`);
        point.addColorStop(1,`rgba(${tint},0)`);
        ctx.fillStyle=point;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
        if(s.bright&&near>.4&&intensity>.25){
          const ray=r*2.5;
          ctx.strokeStyle=`rgba(${tint},${intensity*.46})`;ctx.lineWidth=.65;
          ctx.beginPath();ctx.moveTo(x-ray,y);ctx.lineTo(x+ray,y);ctx.moveTo(x,y-ray);ctx.lineTo(x,y+ray);ctx.stroke();
          ctx.fillStyle=`rgba(255,255,255,${intensity})`;ctx.beginPath();ctx.arc(x,y,.65,0,Math.PI*2);ctx.fill();
        }
        continue;
      }
      const color=dark?(s.mint?'145,205,183':'221,229,232'):(s.mint?'38,111,91':'68,79,87');
      if(dark&&s.bright&&near>.36){const glow=ctx.createRadialGradient(x,y,0,x,y,radius*5.0);glow.addColorStop(0,`rgba(${color},${alpha*.28})`);glow.addColorStop(1,`rgba(${color},0)`);ctx.fillStyle=glow;ctx.fillRect(x-radius*5,y-radius*5,radius*10,radius*10);}
      ctx.fillStyle=`rgba(${color},${alpha})`;ctx.beginPath();ctx.arc(x,y,radius,0,Math.PI*2);ctx.fill();
    }
  }
  function resize(){const r=space.getBoundingClientRect();w=Math.max(1,r.width);h=Math.max(1,r.height);dpr=Math.min(devicePixelRatio||1,1.75);space.width=Math.round(w*dpr);space.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);populate();draw();}
  function tick(now){frame=0;if(!visible||document.hidden||motion.matches)return;elapsed+=last?Math.min((now-last)/1000,.05):0;last=now;draw();frame=requestAnimationFrame(tick);}
  function sync(){if(frame)cancelAnimationFrame(frame);frame=0;last=0;draw();if(visible&&!document.hidden&&!motion.matches)frame=requestAnimationFrame(tick);}
  resize();new ResizeObserver(resize).observe(space);new MutationObserver(draw).observe(root,{attributes:true,attributeFilter:['data-theme']});if('IntersectionObserver' in window)new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync();}).observe(space);motion.addEventListener('change',sync);document.addEventListener('visibilitychange',sync);sync();
 }
}
