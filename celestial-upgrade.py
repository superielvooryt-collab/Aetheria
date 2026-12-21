from pathlib import Path
def apply(root):
    src=root/'src';base=Path(__file__).parent
    (src/'celestial.js').write_text((base/'celestial.js').read_text())
    p=src/'index.html';s=p.read_text();assert 'expansion.js' in s;s=s.replace('<script src="expansion.js">','<script src="celestial.js"></script><script src="expansion.js">');p.write_text(s)
    p=src/'game.js';s=p.read_text()
    s=s.replace("expansion.trigger(a.site,clock);[261.63,392,523.25,659.25,783.99].forEach((n,i)=>tone(n,2.4,.065,'sine',i*.19));","expansion.trigger(a.site,clock);window.AetheriaCelestial.trigger(a.site,clock,a.x,a.z,tone);")
    s=s.replace("window.AetheriaExperiences.trigger(a.kind,clock,a);","if(a.kind==='stars')window.AetheriaCelestial.trigger('stars',clock,a.x,a.z,tone);else window.AetheriaExperiences.trigger(a.kind,clock,a);")
    s=s.replace("startCeremony();window.claimActivity?.('temple');","startCeremony();window.AetheriaCelestial.trigger('temple',clock,a.x,a.z,tone);window.claimActivity?.('temple');")
    s=s.replace("window.AetheriaAdventures.stop();active=false;", "window.AetheriaAdventures.stop();window.AetheriaCelestial.stop();active=false;")
    s=s.replace("window.AetheriaExperiences.draw(W,H,DPR,clock,window.aetheriaThree?window.aetheriaThree.project:project,height,quality);","window.AetheriaExperiences.draw(W,H,DPR,clock,window.aetheriaThree?window.aetheriaThree.project:project,height,quality);window.AetheriaCelestial.draw(W,H,DPR,clock,window.aetheriaThree?window.aetheriaThree.project:project,height,quality);")
    s=s.replace("prism(decor,a.x,y-.1,a.z,1.1,.22,8,'#c7caaa');","window.AetheriaCelestial.foundation(height,a.x,a.z,1.1,y+.12,prism,decor,'#a1a39a');")
    s=s.replace('g.gain.exponentialRampToValueAtTime(vol,t+.025)','g.gain.exponentialRampToValueAtTime(Math.min(.18,vol*1.16),t+.025)')
    s=s.replace('master.connect(audio.destination);soundscape=',"const limiter=audio.createDynamicsCompressor();limiter.threshold.value=-12;limiter.knee.value=12;limiter.ratio.value=8;limiter.attack.value=.012;limiter.release.value=.25;master.connect(limiter);limiter.connect(audio.destination);soundscape=")
    assert 'AetheriaCelestial.draw' in s;p.write_text(s)
    p=src/'expansion.js';s=p.read_text()
    s=s.replace("round(x,y-.07,z,r,.16,shadow,32);","window.AetheriaCelestial.foundation(height,x,z,r,y+.09,prism,decor,shadow);round(x,y-.07,z,r,.16,shadow,32);")
    # distinct silhouettes: Aurora's tapered crystal spires, observatory's rising celestial rings, ancient solar crown
    key="if(s.kind==='temple'){for(let i=0;i<12;i++)"
    s=s.replace(key,"if(s.kind==='temple'){for(let i=0;i<6;i++){let q=i*TAU/6,xx=x+Math.cos(q)*4.65,zz=z+Math.sin(q)*4.65;let bottom=height(xx,zz);prism(decor,xx,bottom-.15,zz,.52,1.05,6,'#557e7c');prism(decor,xx,bottom+.9,zz,.39,3.0+(i%2)*.75,6,'#8bd6c3',q,.10);crystal(decor,xx,bottom+4.0+(i%2)*.75,zz,.26,.62,q,s.color)}for(let i=0;i<12;i++)")
    p.write_text(s)
    p=src/'architecture.js';s=p.read_text()
    s=s.replace("let low=Math.min(...[-1,1].flatMap(a=>[-1,1].map(b=>height(x+a*w*.53,z+b*d*.53))))-.28;","let low=Math.min(...Array.from({length:9},(_,i)=>Array.from({length:9},(_,j)=>height(x+(i/8-.5)*(w+.2),z+(j/8-.5)*(d+.25)))).flat(),y-.12)-.28;")
    s=s.replace("cube(x,y+.06,front+.49,2.9,.13,1.1,'#877358');","let porchLow=Math.min(y+.06,...Array.from({length:7},(_,i)=>Array.from({length:5},(_,j)=>height(x+(i/6-.5)*2.9,front+.49+(j/4-.5)*1.1))).flat())-.22;cube(x,porchLow,front+.49,2.9,y+.06-porchLow,1.1,'#777366');cube(x,y+.06,front+.49,2.9,.13,1.1,'#877358');")
    s=s.replace('let y=height(0,-32),z=-32;','let y=height(0,-32),z=-32;window.AetheriaCelestial.foundation(height,0,z,4.35,y+.01,prism,decor,\'#777d77\');')
    p.write_text(s)
    p=src/'experiences.js';s=p.read_text().replace("prism(decor,a.x,y-.1,a.z,1.8,.22,12,'#b4a58c');","window.AetheriaCelestial.foundation(height,a.x,a.z,1.8,y+.12,prism,decor,'#8b8276');")
    p.write_text(s)
    p=src/'settings.js';s=p.read_text().replace('musicVol:55,fxVol:65,ambienceVol:75','musicVol:62,fxVol:72,ambienceVol:78');p.write_text(s)
    # legacy tests execute expansion in isolation, load new dependency first
    p=root/'tests'/'expansion.mjs';s=p.read_text().replace("['landscape','expansion']","['landscape','celestial','expansion']");p.write_text(s)
    p=root/'tests'/'settings-music.mjs';s=p.read_text().replace('musicVol,55','musicVol,62').replace('fxVol,65','fxVol,72').replace('ambienceVol,75','ambienceVol,78');p.write_text(s)
