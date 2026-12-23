'use strict';
// Aetheria's original score: composed motifs, harmonic modes, meter and orchestration.
// No remote tracks, samples or copyrighted music. Audio is synthesized on demand.
window.AetheriaScore=(()=>{
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const S={major:[0,2,4,5,7,9,11],minor:[0,2,3,5,7,8,10],dorian:[0,2,3,5,7,9,10],lydian:[0,2,4,6,7,9,11],mixolydian:[0,2,4,5,7,9,10],pent:[0,2,4,7,9],minorPent:[0,3,5,7,10]};
const instrument={
 harp:{osc:[['sine',1,.76],['sine',2,.16],['sine',3.01,.07]],attack:.009,release:.75,filter:2800,decay:.35},
 piano:{osc:[['triangle',1,.63],['sine',2.002,.24],['sine',3.01,.08]],attack:.013,release:.45,filter:1750,decay:.30},
 flute:{osc:[['sine',1,.85],['sine',2,.10],['sine',3,.025]],attack:.085,release:.18,filter:2200,decay:.80},
 bell:{osc:[['sine',1,.68],['sine',2.76,.18],['sine',4.08,.07]],attack:.006,release:1.10,filter:3700,decay:.22},
 strings:{osc:[['triangle',1,.55],['sawtooth',1,.10,-8],['sawtooth',1,.10,8]],attack:.30,release:.70,filter:1000,decay:.85},
 pad:{osc:[['sine',1,.60],['triangle',1,.24,7],['sine',.5,.11,-3]],attack:.52,release:1.20,filter:750,decay:.92},
 pluck:{osc:[['triangle',1,.67],['triangle',2,.16],['sine',3,.06]],attack:.010,release:.17,filter:2100,decay:.20},
 mallet:{osc:[['sine',1,.75],['sine',4.01,.10],['sine',9,.028]],attack:.007,release:.31,filter:2800,decay:.28},
 reed:{osc:[['triangle',1,.63],['square',1,.075],['sine',2,.14]],attack:.05,release:.26,filter:1250,decay:.75},
 bass:{osc:[['sine',1,.85],['triangle',2,.12]],attack:.035,release:.23,filter:500,decay:.65},
 drum:{osc:[['sine',1,.80],['triangle',1,.12]],attack:.005,release:.13,filter:600,decay:.12}
};
// [name, root midi, mode, BPM, beats, progression, melody, rhythm, lead, backing, groove]
const defs={
 dawn:['Ochtendgloren',60,'major',82,4,[0,3,1,4,0,5,3,4],[0,2,4,5,4,2,1,3],[0,1.0,2.0,3.0],'harp','strings','flow'],
 forest:['Fluisterbos',62,'dorian',94,6,[0,3,4,0,5,3,1,4],[0,2,3,5,4,2,0,-1],[0,.5,1.5,2.5,4,5],'flute','pluck','dance'],
 dusk:['Amberzon',57,'mixolydian',66,3,[0,5,3,4,0,2,5,4],[4,2,1,0,2,4,6,5],[0,1.0,2.25],'piano','strings','waltz'],
 night:['Sterrenzee',57,'minor',53,4,[0,5,2,6,0,3,5,4],[0,4,7,6,2,3,1,0],[.5,2.5],'bell','pad','slow'],
 rain:['Regendruppels',59,'minor',76,4,[0,3,5,4,2,6,3,4],[2,1,0,4,3,2,1,-1],[0,.75,1.75,2.5,3.25],'piano','harp','flow'],
 lake_dawn:['Spiegelmeer',64,'lydian',72,4,[0,1,3,4,0,2,5,1],[0,3,4,6,7,4,3,1],[0,1.5,2.5],'bell','harp','slow'],
 lake_day:['Zilverwater',65,'major',98,4,[0,4,5,3,2,5,3,4],[0,4,2,5,3,5,7,4],[0,.75,1.5,2.5,3.5],'mallet','pluck','pulse'],
 lake_night:['Maanreflectie',60,'minor',59,3,[0,5,3,2,0,4,5,6],[4,3,2,0,7,6,3,2],[0,1.75],'bell','pad','waltz'],
 coast:['Wind aan de kust',67,'mixolydian',108,6,[0,3,4,0,6,3,5,4],[0,2,4,6,4,3,5,2],[0,.75,1.5,3,4.5,5.25],'reed','pluck','dance'],
 coast_night:['Getijden in het donker',55,'dorian',63,4,[0,3,5,2,0,4,6,3],[0,4,2,1,-2,0,3,2],[0,2,3],'flute','pad','slow'],
 temple:['Het ontwaken der runen',62,'lydian',80,4,[0,4,1,3,5,1,4,0],[0,4,7,9,7,4,6,7],[0,1,2.5,3],'bell','strings','anthem'],
 temple_night:['Stille sterrenwachters',58,'minor',58,3,[0,3,5,4,0,2,6,4],[0,7,4,2,4,5,3,1],[0,1.5],'bell','pad','slow'],
 cave:['Echo’s van steen',50,'minorPent',52,4,[0,3,1,4,0,2,3,4],[0,1,3,2,4,3,1,0],[0,2.75],'mallet','pad','slow'],
 underwater:['Onder de oppervlakte',57,'minor',56,6,[0,2,5,3,1,4,6,5],[0,2,5,4,2,1,3,0],[0,2,3.5,5],'pad','bell','slow'],
 sky:['Hemelkroon',64,'lydian',104,4,[0,4,1,3,0,5,1,4],[0,4,7,8,6,7,4,2],[0,.5,1.5,2.5,3.0],'flute','strings','anthem'],
 sky_night:['Licht boven de wolken',62,'lydian',62,4,[0,1,5,3,4,1,2,0],[7,4,3,0,2,6,5,3],[0,1.75,3.0],'bell','pad','slow'],
 ship:['Zeilen door de wolken',60,'mixolydian',118,6,[0,4,3,0,6,5,3,4],[0,3,4,5,7,6,4,2],[0,.5,1,2,3,4,5],'reed','pluck','march'],
 tree:['Hart van Yggra',59,'dorian',71,6,[0,3,2,5,0,4,6,3],[0,2,4,6,5,2,3,0],[0,1.5,3,4.5,5.25],'flute','harp','flow'],
 deep:['Kristalkoninkrijk',48,'minor',64,4,[0,5,6,2,0,3,4,5],[0,3,7,6,4,1,3,0],[0,1.25,2.75],'mallet','strings','anthem'],
 home:['Bij de haard',60,'major',91,3,[0,5,3,4,2,5,4,0],[2,4,5,4,2,0,1,3],[0,.75,1.75,2.5],'piano','pluck','waltz'],
 home_night:['Een stille thuiskomst',61,'major',60,4,[0,3,5,4,0,2,3,0],[4,2,0,1,3,5,4,0],[0,1.75,3.25],'harp','pad','slow'],
 castle:['Burcht van de wachters',55,'dorian',102,4,[0,4,3,0,5,6,3,4],[0,4,3,7,6,4,3,0],[0,.75,1.5,2.5,3.5],'reed','strings','march'],
 autumn:['Gouden bladeren',57,'dorian',78,3,[0,2,3,5,0,4,1,3],[3,2,1,4,5,3,2,0],[0,1,2.25],'harp','piano','waltz'],
 winter:['Sneeuwlicht',66,'pent',64,4,[0,3,1,4,0,2,3,4],[0,2,4,3,2,1,4,0],[0,1.5,2.75],'bell','strings','slow'],
 dragon:['Vleugels van het oerlicht',50,'minor',116,4,[0,5,6,0,3,5,4,0],[0,4,7,6,4,3,4,7],[0,.5,1,2,2.5,3.5],'strings','reed','march'],
 stars:['Regen van sterren',63,'lydian',88,4,[0,1,4,3,5,1,2,0],[0,3,5,7,9,7,6,4],[0,.75,1.5,2,3,3.5],'bell','harp','anthem']
};
const tracks=Object.fromEntries(Object.entries(defs).map(([id,a])=>[id,{id,name:a[0],root:a[1],scale:S[a[2]],bpm:a[3],meter:a[4],progress:a[5],melody:a[6],rhythm:a[7],lead:a[8],back:a[9],groove:a[10]}]));
const distance=(p,x,z)=>Math.hypot(p.x-x,p.z-z);
function choose(s){if(s.mode==='off')return 'off';if(tracks[s.mode])return s.mode;let p=s.player||{x:0,z:0},hr=Number.isFinite(s.hour)?s.hour:s.night>.55?23:s.gold>.42?18:12,n=hr<5||hr>=21,early=hr>=5&&hr<8,late=hr>=17&&hr<21;
 const realm=window.AetheriaRealmsData?.realmAt(p.x,p.z)?.id;
 if(s.eventKind){if(['dragon','chaos','solar','supernova','galaxy','void','portal'].includes(s.eventKind))return 'dragon';if(['stars','meteor','starfall','aurora','eclipse','moon'].some(k=>s.eventKind.toLowerCase().includes(k)))return 'stars'}
 if(p.swimming||p.diving)return 'underwater';if(realm==='sky')return n?'sky_night':'sky';if(realm==='ship')return 'ship';if(realm==='tree')return 'tree';if(realm==='deep'||realm==='waterfall')return 'deep';if(realm==='home')return n?'home_night':'home';if(realm==='castle')return 'castle';
 if(distance(p,-40,8)<11)return 'cave';if(s.rain>.46)return 'rain';if(window.AetheriaChronicleData?.temples.some(t=>distance(p,t.x,t.z)<12)||distance(p,0,-32)<9)return n?'temple_night':'temple';
 if(distance(p,13,11)<17)return n?'lake_night':early||late?'lake_dawn':'lake_day';
 if(Math.hypot(p.x/102,p.z/90)>.72)return n?'coast_night':'coast';
 if(n)return 'night';if(early)return 'dawn';if(late)return 'dusk';if(s.season===3)return 'winter';if(s.season===2)return 'autumn';return 'forest'
}
const pitch=(p,d,oct=0)=>p.root+p.scale[((d%p.scale.length)+p.scale.length)%p.scale.length]+12*Math.floor(d/p.scale.length)+oct;
function phrase(track,bar){let p=typeof track==='string'?tracks[track]:track;if(!p)return [];let d=p.progress[bar%p.progress.length],next=p.progress[(bar+1)%p.progress.length],b=p.meter,out=[],add=(voice,degree,offset,dur,vel,oct=0)=>out.push({voice,midi:pitch(p,degree,oct),offset,dur,vel});
 const themeIndex=Math.floor(bar/8)%4,section=bar%8; // alternating exposition, answer, high variation and restatement
 const leadOffset=themeIndex===2?1:0;
 add('bass',d,0,p.groove==='march'?1.5:b-.15,.065,-24);
 if(p.groove==='march'||p.groove==='pulse')add('bass',d+4,b/2,b/2-.12,.04,-24);
 if(p.groove==='slow'||p.groove==='anthem'){
  for(let [i,k] of [0,2,4].entries())add(p.back,d+k,.08+i*.12,b-.30,.026,-12+(i===2?12:0));
 }else if(p.groove==='waltz'){
  for(let j=1;j<b;j++){add(p.back,d+2,j,.72,.035,-12);add(p.back,d+4,j+.08,.71,.029)}
 }else{
  let seq=p.groove==='dance'?[0,4,2,4,6,4]:[0,2,4,2,5,4,2,4];
  for(let j=0;j<b*2;j++){let off=j*.5;if(p.groove==='flow'&&j%3===2)continue;add(p.back,d+seq[(j+bar)%seq.length],off,.62,.030,j%3===0?-12:0)}
 }
 for(let [i,off] of p.rhythm.entries()){if(off>=b-.05)continue;let j=(section*p.rhythm.length+i+themeIndex*2)%p.melody.length,degree=p.melody[j]+leadOffset;if(section===7&&i===p.rhythm.length-1)degree=next;let following=p.rhythm[i+1]??b,duration=Math.max(.24,Math.min(p.groove==='slow'?1.9:1.25,following-off+.12));add(p.lead,degree,off,duration,.053+(i===0?.013:0),p.lead==='bell'?12:0)}
 if(p.groove==='march'||p.groove==='dance'||p.groove==='pulse')for(let j=0;j<b;j+=p.groove==='pulse'?2:1.5)add('drum',0,j,.18,.04,-36);
 return out.sort((a,b)=>a.offset-b.offset);
}
class Engine{
 constructor(ctx,bus,reverb){this.ctx=ctx;this.bus=bus;this.reverb=reverb;this.current=null;this.retired=[];this.candidate=null;this.since=0;this.voices=new Set();this.maxVoices=48;this.name='';}
 retire(t){if(!this.current)return;let a=this.current;a.fade.gain.cancelScheduledValues(t);a.fade.gain.setTargetAtTime(0,t,.52);this.retired.push({a,at:t+4});this.current=null}
 switchTo(id,t){this.retire(t);this.name=tracks[id]?.name||'';if(!tracks[id])return;let fade=this.ctx.createGain();fade.gain.setValueAtTime(.0001,t);fade.gain.setTargetAtTime(1,t,.63);fade.connect(this.bus);if(this.reverb)fade.connect(this.reverb);this.current={id,fade,bar:0,index:0,events:phrase(id,0),start:t+.12};}
 cancelVoice(v){try{v.envelope.gain.cancelScheduledValues(this.ctx.currentTime);v.envelope.gain.setTargetAtTime(.0001,this.ctx.currentTime,.035);for(let o of v.osc)o.stop(this.ctx.currentTime+.12)}catch{}}
 voice(e,t,beat,a){if(this.voices.size>=this.maxVoices)return;let ctx=this.ctx,ins=instrument[e.voice];if(!ins)return;let d=Math.max(.12,e.dur*beat),attack=Math.min(ins.attack,d*.4),end=t+d+ins.release,amp=Math.max(.0002,e.vel),envelope=ctx.createGain(),filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=ins.filter;filter.Q.value=.4;envelope.gain.setValueAtTime(.0001,t);envelope.gain.exponentialRampToValueAtTime(amp,t+attack);envelope.gain.exponentialRampToValueAtTime(Math.max(.00015,amp*ins.decay),t+d);envelope.gain.exponentialRampToValueAtTime(.0001,end);envelope.connect(filter);filter.connect(a.fade);
 const v={osc:[],envelope,filter};this.voices.add(v);let done=0;const frequency=440*2**((e.midi-69)/12);
 for(let [type,ratio,vol,detune=0] of ins.osc){let o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.value=frequency*ratio;o.detune.value=detune;g.gain.value=vol;o.connect(g);g.connect(envelope);v.osc.push(o);o.onended=()=>{try{o.disconnect();g.disconnect()}catch{}if(++done===ins.osc.length){this.voices.delete(v);try{envelope.disconnect();filter.disconnect()}catch{}}};o.start(t);o.stop(end+.035)}
 }
 update(id,t,immediate=false){if(!Number.isFinite(t))return;for(let i=this.retired.length-1;i>=0;i--)if(t>=this.retired[i].at){try{this.retired[i].a.fade.disconnect()}catch{}this.retired.splice(i,1)}
 if(id!==(this.candidate)){this.candidate=id;this.since=t}
 if(id!==(this.current?.id||'off')&&(immediate||!this.current||id==='off'||t-this.since>=1.8))this.switchTo(id,t);
 const a=this.current;if(!a||this.ctx.state==='suspended')return;let p=tracks[a.id],beat=60/p.bpm,barLength=beat*p.meter;
 // Resume from the current bar instead of queuing missed music after a frozen tab.
 if(t-a.start>barLength+1){a.bar+=Math.floor((t-a.start)/barLength);a.start=t+.10;a.events=phrase(p,a.bar);a.index=0}
 let limit=32;while(limit--){if(a.index===a.events.length){a.start+=barLength;a.bar++;a.events=phrase(p,a.bar);a.index=0}let e=a.events[a.index],at=a.start+e.offset*beat;if(at>t+.25)break;a.index++;if(at<t-.18)continue;this.voice(e,Math.max(at,t+.006),beat,a)}
 }
 stop(){let t=this.ctx.currentTime;this.retire(t);this.candidate='off';this.name='';for(let v of this.voices)this.cancelVoice(v)}
}
return {tracks,choose,phrase,Engine};
})();
