const codeOk=s=>typeof s==='string'&&/^[A-F0-9]{10}$/.test(s);
export class FrontierSocial {
 constructor(){this.parties=new Map();this.requests=new Map();this.friends=new Map();this.seq=0;}
 hydrate(rows){if(Array.isArray(rows))for(const [code,vs] of rows){if(codeOk(code)&&Array.isArray(vs))this.friends.set(code,new Set(vs.filter(codeOk).slice(0,50)))}}
 dump(){return [...this.friends].map(([c,v])=>[c,[...v]])}
 friendSet(code){if(!this.friends.has(code))this.friends.set(code,new Set());return this.friends.get(code)}
 party(code){return [...this.parties.values()].find(p=>p.members.has(code))}
 clean(peers,now){const online=new Set(peers.map(p=>p.account.code));for(const [k,p] of this.parties){for(const m of p.members)if(!online.has(m))p.members.delete(m);if(!p.members.size)this.parties.delete(k);else if(!p.members.has(p.host))p.host=p.members.values().next().value}for(const [k,r] of this.requests)if(now-r.at>120000)this.requests.delete(k)}
 update(p,action,peers,now){const me=p.account.code;this.clean(peers,now);let note='';const byCode=c=>peers.find(x=>x.account.code===c),safe=q=>q&&q!==p&&!q.blocks.has(me)&&!p.blocks.has(q.account.code)&&!q.account.restricted;let party=this.party(me);
 if(action&&(p.account.mutedUntil<=now||action.type==='leave')){const type=action.type,target=action.code;
 if(type==='create'&&!party){let invite;do{invite=Array.from(crypto.getRandomValues(new Uint8Array(4)),v=>v.toString(16).padStart(2,'0')).join('').toUpperCase()}while(this.parties.has(invite));party={invite,host:me,members:new Set([me]),dance:0,access:'code'};this.parties.set(invite,party);note='Party gemaakt'}
 if(type==='join'&&!party&&typeof target==='string'&&/^[A-F0-9]{8}$/.test(target)){let q=this.parties.get(target);if(q&&q.members.size<6&&q.access!=='closed'&&(q.access!=='friends'||this.friendSet(q.host).has(me))&&[...q.members].every(c=>safe(byCode(c)))){q.members.add(me);party=q;note='Party verbonden'}else note='Code niet beschikbaar of party vol'}
 if(type==='leave'&&party){party.members.delete(me);party=null;this.clean(peers,now);note='Party verlaten'}
 if(type==='partyAccess'&&party?.host===me&&['code','friends','closed'].includes(target)){party.access=target;note='Toegang gewijzigd: '+target}
 if(type==='partyKick'&&party?.host===me&&codeOk(target)&&target!==me&&party.members.has(target)){party.members.delete(target);note='Speler uit de party verwijderd'}
 if(type==='dance'&&party){party.dance=now;note='Dans-uitnodiging gedeeld'}
 if(type==='request'&&codeOk(target)&&safe(byCode(target))&&this.friendSet(me).size<50&&this.requests.size<250){this.requests.set(me+':'+target,{from:me,to:target,at:now});note='Vriendschapsverzoek verstuurd'}
 if(type==='accept'&&codeOk(target)&&safe(byCode(target))&&this.requests.has(target+':'+me)&&this.friendSet(me).size<50&&this.friendSet(target).size<50){this.requests.delete(target+':'+me);this.friendSet(me).add(target);this.friendSet(target).add(me);note='Vriend toegevoegd'}
 if(type==='decline'&&codeOk(target)){this.requests.delete(target+':'+me);note='Verzoek geweigerd'}
 if(type==='remove'&&codeOk(target)){this.friendSet(me).delete(target);this.friendSet(target).delete(me);note='Vriend verwijderd'}
 }
 const friends=[...this.friendSet(me)].filter(c=>!p.blocks.has(c)&&(!byCode(c)||safe(byCode(c)))).map(code=>({code,online:!!byCode(code)}));const incoming=[...this.requests.values()].filter(r=>r.to===me&&safe(byCode(r.from))).map(r=>r.from);
 party=this.party(me);const visible=party?[...party.members].filter(c=>c===me||safe(byCode(c))):[];
 return {note,friends,incoming,party:party?{code:party.invite,members:visible,host:party.host,dance:party.dance,access:party.access||'code'}:null};
 }
}
