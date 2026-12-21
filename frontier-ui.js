'use strict';
(()=>{
const $=id=>document.getElementById(id);let pending=null,lastDance=0,data=null;
const button=(text,fn)=>{let b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=fn;return b};
function send(type,code){if(window.AetheriaSolo)return;pending={type,code};$('partyStatus').textContent='Versturen…'}
window.AetheriaSocial={take(){let p=pending;pending=null;return p},receive(s){if(!s)return;data=s;if(s.note)$('partyStatus').textContent=s.note;let box=$('partyMembers');box.replaceChildren();if(s.party){let t=document.createElement('p');t.textContent='Partycode: '+s.party.code+' · '+s.party.members.length+'/6';box.append(t,button('Kopieer code',()=>navigator.clipboard.writeText(s.party.code).catch(()=>{})),button('Verlaat party',()=>send('leave')),button('Nodig uit om te dansen',()=>send('dance')));for(let c of s.party.members){let e=document.createElement('div');e.textContent=c;box.append(e)}if(s.party.dance>lastDance){lastDance=s.party.dance;$('partyDance').hidden=false}}else{box.append(button('Maak party',()=>send('create')));$('partyDance').hidden=true}
let friends=$('friendList');friends.replaceChildren();for(let f of s.friends){let row=document.createElement('div');row.textContent=f.code+(f.online?' · online':' · offline')+' ';row.append(button('Verwijder',()=>send('remove',f.code)));friends.append(row)}for(let c of s.incoming){let row=document.createElement('div');row.textContent='Verzoek van '+c+' ';row.append(button('Accepteer',()=>send('accept',c)),button('Weiger',()=>send('decline',c)));friends.append(row)}
}};
$('partyCreate').onclick=()=>send('create');$('partyJoin').onclick=()=>send('join',$('partyCode').value.trim().toUpperCase());$('friendSend').onclick=()=>send('request',$('friendCode').value.trim().toUpperCase());$('partyDance').onclick=()=>{window.AetheriaDance?.();$('partyDance').hidden=true};
})();
