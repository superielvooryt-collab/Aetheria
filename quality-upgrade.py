def apply(root):
    p=root/'src'/'game.js'
    s=p.read_text()
    pairs=[
        ("function interact(){if(window.AetheriaWorldBuilder", "function interact(){if(!active||!$('nativeAuth').hidden||document.querySelector('.panel.show:not(#worldBuildPanel)')||document.body.classList.contains('photoMode')||!$('emoteWheel').hidden)return;if(window.AetheriaWorldBuilder"),
        ("blocked:(x,z)=>window.AetheriaWorldBuilder.blocks(player.x,player.z,x,z)||cameraTrees", "blocked:(x,z)=>window.AetheriaWorldBuilder.blocks(player.x,player.z,x,z)||homes.some(h=>(h.solids||[h]).some(o=>window.AetheriaPlacement.blocks(o,player.x,player.z,x,z)))||cameraTrees")
    ]
    for a,b in pairs:
        assert a in s,a
        s=s.replace(a,b,1)
    p.write_text(s)
