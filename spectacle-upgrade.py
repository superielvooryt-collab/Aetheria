from pathlib import Path
def apply(root):
    src=root/'src';base=Path(__file__).parent
    (src/'spectacle.js').write_text((base/'spectacle.js').read_text())
    def edit(file,pairs):
        p=src/file;s=p.read_text()
        for a,b in pairs:
            assert a in s,(file,a)
            s=s.replace(a,b,1)
        p.write_text(s)
    edit('index.html',[('<script src="celestial.js"></script>','<script src="celestial.js"></script><script src="spectacle.js"></script>')])
    edit('game.js',[
      ("window.AetheriaCelestial.trigger(a.site,clock,a.x,a.z,tone);","window.AetheriaCelestial.trigger(a.site,clock,a.x,a.z,tone);window.AetheriaSpectacle.begin(a.site,clock,a.x,a.z,tone);"),
      ("window.AetheriaCelestial.trigger('temple',clock,a.x,a.z,tone);","window.AetheriaCelestial.trigger('temple',clock,a.x,a.z,tone);window.AetheriaSpectacle.begin('temple',clock,a.x,a.z,tone);"),
      ("window.AetheriaAdminFX.stop();worldOverride=null;active=false;","window.AetheriaAdminFX.stop();window.AetheriaSpectacle.stop();worldOverride=null;active=false;"),
      ("window.AetheriaAdminFX.stop()};window.receiveWorldEvent","window.AetheriaAdminFX.stop();window.AetheriaSpectacle.stop()};window.receiveWorldEvent"),
      ("window.AetheriaAdminFX.start(kind,clock,left,age,age<2?tone:null);","window.AetheriaAdminFX.start(kind,clock,left,age,age<2?tone:null);const show=({portal:'portal',dragon:'dragon',supernova:'supernova',planet:'planet',tree:'tree',chaos:'chaos',galaxy:'skyreach',aurora:'aurora',solar:'sunspire',void:'portal',crystals:'violet',tide:'tide',petals:'petal'})[kind];if(show)window.AetheriaSpectacle.begin(show,clock,player.x+Math.sin(yaw)*8,player.z-Math.cos(yaw)*8,age<2?tone:null,left,age);"),
      ("window.AetheriaWorldQuests.draw(W,H,DPR,clock,now,window.aetheriaThree?window.aetheriaThree.project:project,height,player,quality);","window.AetheriaWorldQuests.draw(W,H,DPR,clock,now,window.aetheriaThree?window.aetheriaThree.project:project,height,player,quality);window.AetheriaSpectacle.draw(W,H,DPR,clock,window.aetheriaThree?window.aetheriaThree.project:project,height,quality);")])
