/* mooni — звуки, синтезированные в браузере (без записей) */
const SND=(()=>{
  let C=null,noiseBuf=null,brownBuf=null;
  const ctx=()=>{if(!C){const A=window.AudioContext||window.webkitAudioContext;if(!A)return null;C=new A()}if(C.state==='suspended')C.resume();return C};
  const noise=c=>{if(noiseBuf)return noiseBuf;const n=c.sampleRate*2,b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;return noiseBuf=b};
  const brown=c=>{if(brownBuf)return brownBuf;const n=c.sampleRate*4,b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<n;i++){l=(l+0.02*(Math.random()*2-1))/1.02;d[i]=l*3.5}return brownBuf=b};
  const env=(g,t,a,peak,dec)=>{g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(0.0001,t+a+dec)};
  /* мягкий деревянный щелчок бусины */
  function tick(){const c=ctx();if(!c)return;const t=c.currentTime;
    const o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.setValueAtTime(720,t);o.frequency.exponentialRampToValueAtTime(430,t+0.07);env(g,t,0.004,0.22,0.11);o.connect(g).connect(c.destination);o.start(t);o.stop(t+0.16);
    const s=c.createBufferSource();s.buffer=noise(c);const f=c.createBiquadFilter();f.type='bandpass';f.frequency.value=2600;f.Q.value=1.2;const g2=c.createGain();env(g2,t,0.002,0.07,0.03);s.connect(f).connect(g2).connect(c.destination);s.start(t,Math.random());s.stop(t+0.05)}
  /* тихий колокольчик */
  function chime(){const c=ctx();if(!c)return;const t0=c.currentTime;[[784,0],[1175,0.14],[1568,0.28]].forEach(([f,d])=>{const t=t0+d;[[1,0.16],[2.76,0.03],[5.4,0.012]].forEach(([m,a])=>{const o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.value=f*m;env(g,t,0.006,a,1.8/m+0.3);o.connect(g).connect(c.destination);o.start(t);o.stop(t+2.4)})})}

  /* фоновые звуки */
  const live={};
  function master(c,vol){const g=c.createGain();g.gain.setValueAtTime(0.0001,c.currentTime);g.gain.exponentialRampToValueAtTime(Math.max(vol,0.0002),c.currentTime+1.2);g.connect(c.destination);return g}
  function loop(c,buf,dest){const s=c.createBufferSource();s.buffer=buf;s.loop=true;s.connect(dest);s.start(0,Math.random()*1.5);return s}
  const pan=(c,x)=>{if(c.createStereoPanner){const p=c.createStereoPanner();p.pan.value=x;return p}return c.createGain()};
  const B={
    rain(c,out){const nodes=[],timers=[];
      const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=5200;const hp=c.createBiquadFilter();hp.type='highpass';hp.frequency.value=380;const g=c.createGain();g.gain.value=0.32;lp.connect(hp).connect(g).connect(out);nodes.push(loop(c,noise(c),lp));
      const lp2=c.createBiquadFilter();lp2.type='lowpass';lp2.frequency.value=420;const g3=c.createGain();g3.gain.value=0.35;lp2.connect(g3).connect(out);nodes.push(loop(c,brown(c),lp2));
      const drop=()=>{const t=c.currentTime,s=c.createBufferSource();s.buffer=noise(c);const f=c.createBiquadFilter();f.type='bandpass';f.frequency.value=1800+Math.random()*4200;f.Q.value=3+Math.random()*6;const dg=c.createGain();env(dg,t,0.002,0.04+Math.random()*0.12,0.02+Math.random()*0.05);const p=pan(c,Math.random()*1.6-0.8);s.connect(f).connect(dg).connect(p).connect(out);s.start(t,Math.random()*1.8);s.stop(t+0.1)};
      timers.push(setInterval(()=>{const n=1+Math.floor(Math.random()*4);for(let i=0;i<n;i++)setTimeout(drop,Math.random()*90)},90));
      return {nodes,timers}},
    fire(c,out){const nodes=[],timers=[];
      const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=650;const g=c.createGain();g.gain.value=0.55;lp.connect(g).connect(out);nodes.push(loop(c,brown(c),lp));
      const lfo=c.createOscillator(),lg=c.createGain();lfo.frequency.value=0.23;lg.gain.value=0.18;lfo.connect(lg).connect(g.gain);lfo.start();nodes.push(lfo);
      const hiss=c.createBiquadFilter();hiss.type='bandpass';hiss.frequency.value=3200;hiss.Q.value=0.7;const hg=c.createGain();hg.gain.value=0.025;hiss.connect(hg).connect(out);nodes.push(loop(c,noise(c),hiss));
      const pop=(big)=>{const t=c.currentTime,s=c.createBufferSource();s.buffer=noise(c);const f=c.createBiquadFilter();f.type='highpass';f.frequency.value=big?900:1800+Math.random()*2500;const pg=c.createGain();env(pg,t,0.001,big?0.45:0.08+Math.random()*0.25,big?0.03:0.004+Math.random()*0.012);const p=pan(c,Math.random()*1.2-0.6);s.connect(f).connect(pg).connect(p).connect(out);s.start(t,Math.random()*1.8);s.stop(t+0.08)};
      const sched=()=>{const r=Math.random();if(r<0.08){for(let i=0;i<3+Math.random()*6;i++)setTimeout(()=>pop(false),i*(15+Math.random()*40))}else pop(r<0.12);timers.push(setTimeout(sched,40+Math.random()*420))};sched();
      return {nodes,timers}},
    birds(c,out){const nodes=[],timers=[];
      const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=900;const g=c.createGain();g.gain.value=0.06;lp.connect(g).connect(out);nodes.push(loop(c,brown(c),lp));
      const chirp=(t,f0,f1,d,a,p)=>{const o=c.createOscillator(),eg=c.createGain();o.type='sine';o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+d);eg.gain.setValueAtTime(0.0001,t);eg.gain.exponentialRampToValueAtTime(a,t+d*0.25);eg.gain.exponentialRampToValueAtTime(0.0001,t+d);const vib=c.createOscillator(),vg=c.createGain();vib.frequency.value=30+Math.random()*40;vg.gain.value=f0*0.03;vib.connect(vg).connect(o.frequency);o.connect(eg).connect(p);o.start(t);o.stop(t+d+0.02);vib.start(t);vib.stop(t+d+0.02)};
      const species=[
        (t,p)=>{const b=2600+Math.random()*900;for(let i=0;i<3+Math.random()*4;i++)chirp(t+i*0.11,b,b*1.35,0.07,0.09,p)},
        (t,p)=>{const b=3400+Math.random()*800;chirp(t,b,b*0.7,0.18,0.08,p);chirp(t+0.22,b*0.9,b*1.25,0.12,0.07,p);chirp(t+0.36,b*1.1,b*0.8,0.2,0.08,p)},
        (t,p)=>{const b=4200+Math.random()*600;for(let i=0;i<8;i++)chirp(t+i*0.045,b+(i%2?300:0),b*1.1,0.035,0.05,p)},
        (t,p)=>{const b=1900+Math.random()*400;chirp(t,b,b*1.15,0.32,0.06,p);chirp(t+0.42,b*1.15,b*0.95,0.36,0.06,p)}];
      const sched=()=>{const p=pan(c,Math.random()*1.6-0.8);const pg=c.createGain();pg.gain.value=0.5+Math.random()*0.5;p.connect(pg).connect(out);species[Math.floor(Math.random()*species.length)](c.currentTime+0.05,p);timers.push(setTimeout(sched,700+Math.random()*2600))};sched();
      return {nodes,timers}}
  };
  function start(k,vol){const c=ctx();if(!c||live[k])return;const out=master(c,vol);const r=B[k](c,out);live[k]={out,...r}}
  function stop(k){const l=live[k];if(!l)return;delete live[k];l.timers.forEach(x=>{clearInterval(x);clearTimeout(x)});const c=C,t=c.currentTime;l.out.gain.cancelScheduledValues(t);l.out.gain.setValueAtTime(Math.max(l.out.gain.value,0.0002),t);l.out.gain.exponentialRampToValueAtTime(0.0001,t+0.8);setTimeout(()=>{l.nodes.forEach(n=>{try{n.stop()}catch(e){}});try{l.out.disconnect()}catch(e){}},900)}
  function vol(k,v){const l=live[k];if(l&&C)l.out.gain.setTargetAtTime(Math.max(v,0.0002),C.currentTime,0.1)}
  return {tick,chime,start,stop,vol,on:k=>!!live[k],any:()=>Object.keys(live)};
})();
