// A field of flat contour lines responds to movement around the portrait.
(() => {
  const canvas = document.querySelector('#contours');
  const portrait = canvas.parentElement;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const tau = Math.PI * 2;
  let frame = 0, last = 0, phase = 0, strength = 0, target = 0;
  let x = 0, y = 0, aimX = 0, aimY = 0, pulse = null;
  const colors = ctx.createLinearGradient(-160, -380, 220, 440);
  ['#685ef8','#b8ceff','#796bff','#c39eff','#514fec'].forEach((color,i) => colors.addColorStop(i/4,color));

  function draw(time) {
    frame = 0;
    const dt = Math.max(1,Math.min(50,time-last));
    last = time;
    const ease = 1 - Math.exp(-dt/98);
    strength += (target-strength)*ease;
    x += (aimX-x)*ease;
    y += (aimY-y)*ease;
    if (!motion.matches) { strength = phase = 0; pulse = null; }
    phase += dt * .00155 * strength;
    if (pulse && time-pulse.time > 1000) pulse = null;
    const scale = canvas.width/1100;
    ctx.setTransform(scale,0,0,scale,canvas.width/2,canvas.height/2);
    ctx.clearRect(-550,-550,1100,1100);
    const px = x * strength, py = y * strength;
    portrait.style.setProperty('--dx', px*.003 + '%');
    portrait.style.setProperty('--dy', py*.003 + '%');
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = colors;
    const count = 49, steps = 180;
    for (let k=0; k<count; k++) {
      const u = k / (count-1);
      ctx.beginPath();
      for (let i=0; i<=steps; i++) {
        const a = tau*i/steps;
        const r = 245 + 168*u + (14 + 30*u)*Math.sin(3*a+u*4.4+phase)
          + (7+13*u)*Math.sin(5*a-u*5.1+phase*.7) + 11*Math.cos(2*a-u*2);
        let qx = r*Math.cos(a), qy = r*Math.sin(a);
        const dx = qx-x, dy = qy-y;
        const push = 13500*strength / (dx*dx+dy*dy+14000);
        qx -= dx*push;
        qy -= dy*push;
        if (pulse) {
          const d = Math.hypot(qx-pulse.x, qy-pulse.y);
          const age = (time-pulse.time)/1000;
          const wave = (d-1050*age)/65;
          const offset = 36*Math.exp(-wave*wave)*(1-age);
          qx += Math.cos(a)*offset;
          qy += Math.sin(a)*offset;
        }
        ctx.lineTo(qx,qy);
      }
      ctx.closePath();
      ctx.globalAlpha = .46+.39*Math.sin(Math.PI*u);
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    if (strength > .002) {
      const glow = ctx.createRadialGradient(x,y,0,x,y,177);
      glow.addColorStop(0,'#b4afff66');
      glow.addColorStop(1,'#826dff00');
      ctx.fillStyle = glow;
      ctx.globalAlpha = strength;
      ctx.fillRect(x-177,y-177,354,354);
    }
    if (motion.matches && (target || strength>.002 || pulse)) schedule();
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(draw);
  }
  function move(event) {
    if (!motion.matches) return;
    const rect = canvas.getBoundingClientRect();
    aimX = ((event.clientX-rect.left)/rect.width-.5)*1100;
    aimY = ((event.clientY-rect.top)/rect.height-.5)*1100;
    if (!target && strength < .002) { x=aimX; y=aimY; }
    target = 1;
    schedule();
  }
  function reset() { target = 0; schedule(); }
  portrait.addEventListener('pointermove',move);
  portrait.addEventListener('pointerdown',event=>{
    if (!motion.matches) return;
    move(event);
    pulse = {x:aimX,y:aimY,time:performance.now()};
    schedule();
  });
  portrait.addEventListener('pointerleave',reset);
  portrait.addEventListener('pointercancel',reset);
  portrait.addEventListener('pointerup',event=>{ if(event.pointerType!=='mouse') reset(); });
  window.addEventListener('blur',reset);
  motion.addEventListener('change',reset);
  function resize() {
    canvas.width = canvas.height = Math.min(1440,Math.round(canvas.clientWidth*2));
    schedule();
  }
  window.addEventListener('resize', resize);
  resize();
})();
