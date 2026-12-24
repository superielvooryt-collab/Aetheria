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
    p=root/'src'/'index.html'
    s=p.read_text()
    assert '</head>' in s
    s=s.replace('</head>','<style>#worldBuildPanel button:disabled{opacity:.48!important;cursor:not-allowed!important;box-shadow:none!important}#worldBuildPanel #worldBuildPlace:disabled{background:#374740!important;color:#c3ccc4!important;border:1px solid #718076!important}#worldBuildPanel #worldBuildPlace:not(:disabled){background:#a9dfb1!important;color:#163521!important}#worldBuildPanel #worldBuildStatus{min-height:2.5em}#worldBuildPanel button:focus-visible,#craftBar button:focus-visible{outline:2px solid #f1dfab;outline-offset:2px}</style></head>',1)
    p.write_text(s)
