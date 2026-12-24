local World = {}
local Terrain = workspace.Terrain
local Lighting = game:GetService("Lighting")
local scale = 4
local rng = Random.new(8392)
local root
local colors = {
    wood = Color3.fromRGB(105, 78, 50), resin = Color3.fromRGB(164, 112, 51),
    stone = Color3.fromRGB(112, 121, 127), ore = Color3.fromRGB(67, 87, 98),
    crystal = Color3.fromRGB(103, 221, 239), clay = Color3.fromRGB(146, 98, 71),
    herb = Color3.fromRGB(62, 132, 75), berry = Color3.fromRGB(148, 57, 91),
    fiber = Color3.fromRGB(103, 151, 81), shell = Color3.fromRGB(223, 208, 178),
}
local function part(parent, name, size, cf, material, color, collide)
    local p = Instance.new("Part")
    p.Name, p.Size, p.CFrame, p.Material, p.Color = name, size, cf, material, color
    p.Anchored, p.CanCollide = true, collide ~= false
    p.TopSurface, p.BottomSurface = Enum.SurfaceType.Smooth, Enum.SurfaceType.Smooth
    p.Parent = parent
    return p
end
World.Part = part
local function model(name, parent)
    local m = Instance.new("Model")
    m.Name, m.Parent = name, parent
    return m
end
local function height(x,z)
    local bx,bz=x/scale,z/scale
    if math.abs(bx)>145 or math.abs(bz)>127 then return 0 end
    for _, lot in ipairs(World.Data.Lots) do
        if math.abs(bx-lot.x)<=lot.w/2+3 and math.abs(bz-lot.z)<=lot.d/2+3 then
            return math.floor(12+lot.y*2)
        end
    end
    local h=22+math.noise(x/145,z/145,2)*19+math.noise(x/45,z/45,8)*5
    local mountain=math.exp(-((bx+48)^2/950+(bz+94)^2/350))
    h=h+mountain*76
    local lake=((bx-20)/17)^2+((bz-12)/12)^2
    if lake<1 then h=5+8*lake end
    return math.max(3, h)
end
World.Height = height
function World.Surface(x,z)
    local params=RaycastParams.new()
    params.FilterType=Enum.RaycastFilterType.Include
    params.FilterDescendantsInstances={Terrain}
    params.IgnoreWater=true
    local hit=workspace:Raycast(Vector3.new(x,400,z),Vector3.new(0,-600,0),params)
    return hit and hit.Position.Y or height(x,z)
end
function World.Prompt(p,text,object,handler)
    local prompt=Instance.new("ProximityPrompt")
    prompt.ActionText, prompt.ObjectText = text, object
    prompt.MaxActivationDistance, prompt.HoldDuration = 11, 0.35
    prompt.RequiresLineOfSight = false
    prompt.Parent=p
    prompt.Triggered:Connect(function(player)
        local char=player.Character
        local hrp=char and char:FindFirstChild("HumanoidRootPart")
        if hrp and (hrp.Position-p.Position).Magnitude<=15 then handler(player,p) end
    end)
    return prompt
end
local function light(p,color,range,brightness)
    local l=Instance.new("PointLight")
    l.Color,l.Range,l.Brightness=color,range,brightness
    l.Shadows=true
    l.Parent=p
end
local function tree(parent,x,y,z,h,tint)
    local m=model("Eik",parent)
    local trunk=part(m,"Stam",Vector3.new(2.4,h,2.4),CFrame.new(x,y+h/2,z),Enum.Material.Wood,Color3.fromRGB(91,67,48))
    trunk.Shape=Enum.PartType.Cylinder
    trunk.Size=Vector3.new(h,2.4,2.4)
    trunk.CFrame=CFrame.new(x,y+h/2,z)*CFrame.Angles(0,0,math.pi/2)
    for i=1,5 do
        local px=x+rng:NextNumber(-3.3,3.3)
        local pz=z+rng:NextNumber(-3.3,3.3)
        local p=part(m,"Kruin",Vector3.new(8+i*.4,6,8+i*.4),CFrame.new(px,y+h+rng:NextNumber(-2,3),pz),Enum.Material.LeafyGrass,tint,false)
        p.Shape=Enum.PartType.Ball
        p.CanQuery=false
    end
    return trunk
end
local function monument(name,x,y,z,color,parent)
    local m=model(name,parent)
    local stone=Color3.fromRGB(121,132,131)
    part(m,"Fundering",Vector3.new(18,1,16),CFrame.new(x,y+.5,z),Enum.Material.Slate,stone)
    for side=-1,1,2 do
        for depth=-1,1,2 do
            part(m,"Pilaar",Vector3.new(2.2,12,2.2),CFrame.new(x+side*7,y+6.5,z+depth*5),Enum.Material.Marble,stone)
            part(m,"Kapiteel",Vector3.new(3.2,1.3,3.2),CFrame.new(x+side*7,y+12.6,z+depth*5),Enum.Material.Marble,stone)
        end
    end
    part(m,"Dwarsbalk",Vector3.new(17,2,2.5),CFrame.new(x,y+14,z-5),Enum.Material.Slate,stone)
    local rune=part(m,"Runesteen",Vector3.new(2.4,4,2.4),CFrame.new(x,y+3,z)*CFrame.Angles(0,math.pi/4,math.rad(15)),Enum.Material.Neon,color,false)
    light(rune,color,15,1.2)
    return rune
end
local function mark(name,x,z,callback,color)
    local y=World.Surface(x,z)
    if y<16 or math.abs(x)>555 or math.abs(z)>490 then
        y=20
        Terrain:FillBall(Vector3.new(x,9,z),17,Enum.Material.Rock)
        Terrain:FillBlock(CFrame.new(x,18,z),Vector3.new(28,4,26),Enum.Material.Grass)
    end
    local p=monument(name,x,y,z,color or Color3.fromRGB(112,219,207),root)
    World.Prompt(p,"Ontdekken",name,callback)
    return Vector3.new(x,y+5,z+12)
end
local function setupLighting()
    Lighting.ClockTime=8.5
    Lighting.Brightness=2.2
    Lighting.GlobalShadows=true
    Lighting.Ambient=Color3.fromRGB(94,103,116)
    Lighting.OutdoorAmbient=Color3.fromRGB(135,143,148)
    local atmosphere=Instance.new("Atmosphere")
    atmosphere.Name="AetheriaAtmosphere"
    atmosphere.Density,atmosphere.Haze,atmosphere.Glare=0.28,1.3,0.22
    atmosphere.Color,atmosphere.Decay=Color3.fromRGB(200,218,237),Color3.fromRGB(123,143,165)
    atmosphere.Parent=Lighting
    local grade=Instance.new("ColorCorrectionEffect")
    grade.Name="AetheriaGrade"
    grade.Contrast,grade.Saturation,grade.TintColor=.08,-.04,Color3.fromRGB(255,244,226)
    grade.Parent=Lighting
    local bloom=Instance.new("BloomEffect")
    bloom.Name="AetheriaBloom"
    bloom.Intensity,bloom.Size,bloom.Threshold=.18,32,1.4
    bloom.Parent=Lighting
    local sun=Instance.new("SunRaysEffect")
    sun.Intensity,sun.Spread=.09,.7
    sun.Parent=Lighting
    local clouds=Instance.new("Clouds")
    clouds.Cover,clouds.Density=.37,.48
    clouds.Parent=Terrain
    Terrain.WaterColor=Color3.fromRGB(39,112,135)
    Terrain.WaterTransparency=.24
    Terrain.WaterReflectance=.55
    Terrain.WaterWaveSize=.18
    Terrain.WaterWaveSpeed=11
    task.spawn(function()
        local tickCount=0
        while true do
            task.wait(2)
            tickCount+=1
            Lighting.ClockTime=(8.5+tickCount/45)%24
            local weather=math.floor(tickCount/150)%3
            atmosphere.Density=({.28,.48,.36})[weather+1]
            clouds.Cover=({.37,.8,.58})[weather+1]
            workspace:SetAttribute("AetheriaWeather",({"Helder","Mist","Bewolkt"})[weather+1])
            workspace:SetAttribute("AetheriaSeason",World.Data.Seasons[math.floor(tickCount/1200)%4+1])
        end
    end)
end
function World.Build(data, handlers)
    World.Data=data
    assert(not workspace:FindFirstChild("AetheriaWorld"),"AetheriaWorld exists; use a separate Roblox place")
    root=Instance.new("Folder")
    root.Name,root.Parent="AetheriaWorld",workspace
    World.Root=root
    local builds=Instance.new("Folder")
    builds.Name,builds.Parent="Constructions",root
    World.Builds=builds
    setupLighting()
    -- A bounded region, generated once per server. No terrain clearing or asset downloads.
    Terrain:FillBlock(CFrame.new(0,-2,0),Vector3.new(1320,32,1160),Enum.Material.Water)
    for x=-560,560,16 do
        for z=-496,496,16 do
            if (x/620)^2+(z/565)^2<1.12 then
                local y=height(x,z)
                local mat=y>74 and Enum.Material.Snow or y>48 and Enum.Material.Rock or y<15 and Enum.Material.Sand or Enum.Material.Grass
                Terrain:FillBlock(CFrame.new(x,(y-20)/2,z),Vector3.new(16,y+20,16),mat)
            end
        end
        if x%64==0 then task.wait() end
    end
    -- Flatten every canonical editable plot to a stable, known surface.
    World.Lots={}
    for i,lot in ipairs(data.Lots) do
        local x,z=lot.x*scale,lot.z*scale
        local y=math.floor(12+lot.y*2)
        Terrain:FillBlock(CFrame.new(x,(y-20)/2,z),Vector3.new(lot.w*scale,y+20,lot.d*scale),Enum.Material.Ground)
        local floor=part(root,lot.name,Vector3.new(lot.w*scale,1,lot.d*scale),CFrame.new(x,y+1,z),Enum.Material.Ground,Color3.fromRGB(114,125,83))
        World.Lots[i]={x=x,z=z,w=floor.Size.X,d=floor.Size.Z,y=floor.Position.Y+.5}
    end
    World.Travel={}
    local spawnPos=Vector3.new(16,World.Surface(16,56)+5,56)
    World.Travel.start=spawnPos
    local spawn=Instance.new("SpawnLocation")
    spawn.Name,spawn.Size,spawn.Anchored,spawn.Neutral="AetheriaSpawn",Vector3.new(8,1,8),true,true
    spawn.Position=spawnPos-Vector3.new(0,3.8,0)
    spawn.Transparency=.65
    spawn.Parent=root
    World.Spawn=spawn
    local forest=Instance.new("Folder")
    forest.Name,forest.Parent="Bos",root
    for i=1,160 do
        local x,z=rng:NextNumber(-455,455),rng:NextNumber(-400,400)
        local y=World.Surface(x,z)
        local free=y>17 and y<61 and (Vector2.new(x,z)-Vector2.new(16,56)).Magnitude>40
        for _,lot in ipairs(World.Lots) do if math.abs(x-lot.x)<lot.w/2+6 and math.abs(z-lot.z)<lot.d/2+6 then free=false end end
        for _,t in ipairs(data.Temples) do if (Vector2.new(x,z)-Vector2.new(t.x*scale,t.z*scale)).Magnitude<16 then free=false end end
        if free then tree(forest,x,y,z,rng:NextNumber(13,25),Color3.fromHSV(rng:NextNumber(.23,.36),.45,.42)) end
    end
    for _,realm in ipairs(data.Realms) do
        if realm.id~="home" then
            local x,z=realm.x*scale,realm.z*scale
            local sky=realm.id=="sky" or realm.id=="ship" or realm.id=="tree"
            local y=sky and 95+realm.y*2 or 25
            Terrain:FillBlock(CFrame.new(x,y-8,z),Vector3.new(realm.w*scale,16,realm.d*scale),sky and Enum.Material.Rock or Enum.Material.Slate)
            if realm.id=="deep" or realm.id=="waterfall" then
                local w,d=realm.w*scale,realm.d*scale
                Terrain:FillBlock(CFrame.new(x,y+20,z-d/2),Vector3.new(w,40,12),Enum.Material.Rock)
                Terrain:FillBlock(CFrame.new(x,y+20,z+d/2),Vector3.new(w,40,12),Enum.Material.Rock)
                Terrain:FillBlock(CFrame.new(x,y+42,z),Vector3.new(w,12,d),Enum.Material.Rock)
            end
            local color=Color3.fromHex(realm.color)
            local p=monument(realm.name,x,y,z,color,root)
            World.Travel[realm.id]=Vector3.new(x,y+5,z+12)
            World.Prompt(p,"Terug naar vallei",realm.name,function(player) handlers.travel(player,"start") end)
            local gx,gz=realm.gate.x*scale,realm.gate.z*scale
            local gy=World.Surface(gx,gz)
            local gate=monument("Poort naar "..realm.name,gx,gy,gz,color,root)
            World.Prompt(gate,"Reizen",realm.name,function(player) handlers.travel(player,realm.id) end)
        end
    end
    for _,s in ipairs(data.Expeditions) do
        local id=s.id
        World.Travel[id]=mark(s.name,s.x*scale,s.z*scale,function(p) handlers.discover(p,id,s.name) end)
    end
    World.Travel.emerald=mark("Smaragdeiland",99*scale,30*scale,function(p) handlers.discover(p,"emerald","Smaragdeiland") end,Color3.fromRGB(91,224,151))
    for _,t in ipairs(data.Temples) do
        local id=t.id
        mark("Tempel van "..t.name,t.x*scale,t.z*scale,function(p,stone) handlers.temple(p,id,stone) end,Color3.fromRGB(231,188,112))
    end
    for _,n in ipairs(data.Npcs) do
        local x,z=n.x*scale,n.z*scale
        local y=World.Surface(x,z)
        local m=model(n.name,root)
        local body=part(m,"Gewaad",Vector3.new(2.5,4,1.8),CFrame.new(x,y+2,z),Enum.Material.Fabric,Color3.fromRGB(84,125,125),false)
        local head=part(m,"Hoofd",Vector3.new(1.7,1.7,1.7),CFrame.new(x,y+4.8,z),Enum.Material.SmoothPlastic,Color3.fromRGB(198,163,129),false)
        head.Shape=Enum.PartType.Ball
        World.Prompt(body,"Praten",n.name,function(p) handlers.npc(p,n.id) end)
    end
    local f=data.Sites.fish
    local fx,fz=f.x*scale,f.z*scale
    local fy=math.max(15,World.Surface(fx,fz))
    local pier=part(root,"Vissteiger",Vector3.new(13,1,7),CFrame.new(fx,fy+.5,fz),Enum.Material.WoodPlanks,Color3.fromRGB(117,87,56))
    World.Prompt(pier,"Vissen","Vissteiger",handlers.fish)
    local garden=data.Sites.garden
    local gx,gz=garden.x*scale+8,garden.z*scale
    local gy=World.Surface(gx,gz)
    local bed=part(root,"Kruidentuin",Vector3.new(9,.7,6),CFrame.new(gx,gy+.35,gz),Enum.Material.Ground,Color3.fromRGB(95,65,41))
    World.Prompt(bed,"Planten / oogsten","Kruidentuin",handlers.garden)
    local camp=World.Travel.camp
    if camp then
        local center=camp+Vector3.new(12,-4,0)
        local hearth=part(root,"Kampvuur",Vector3.new(3,1,3),CFrame.new(center),Enum.Material.Cobblestone,Color3.fromRGB(92,81,69))
        local fire=Instance.new("Fire") fire.Size=4 fire.Heat=3 fire.Parent=hearth
        light(hearth,Color3.fromRGB(255,168,77),18,2)
        local seat=Instance.new("Seat") seat.Name="Rustbank" seat.Size=Vector3.new(4,1,2) seat.Anchored=true seat.Position=center+Vector3.new(0,1.1,5) seat.Material=Enum.Material.WoodPlanks seat.Parent=root
    end
    local resources=Instance.new("Folder")
    resources.Name,resources.Parent="Grondstoffen",root
    for _,n in ipairs(data.Resources) do
        local x,z=n.x*scale,n.z*scale
        local y=World.Surface(x,z)
        if n.realm=="deep" or n.realm=="waterfall" then y=25 end
        local nearPlot=false
        for _,lot in ipairs(World.Lots) do
            if math.abs(x-lot.x)<lot.w/2+2 and math.abs(z-lot.z)<lot.d/2+2 then nearPlot=true break end
        end
        if not nearPlot and y>14 then
            local p
            if n.type=="wood" or n.type=="resin" then
                p=tree(resources,x,y,z,12,Color3.fromRGB(69,113,72))
            else
                local material=n.type=="crystal" and Enum.Material.Neon or Enum.Material.Slate
                p=part(resources,n.id,Vector3.new(2.8,2.5,2.5),CFrame.new(x,y+1.25,z)*CFrame.Angles(.15,.55,.3),material,colors[n.type] or Color3.new(1,1,1))
            end
            p:SetAttribute("ResourceId",n.id)
            World.Prompt(p,"Verzamelen",data.ResourceNames[n.type],function(player) handlers.gather(player,n) end)
        end
    end
    return World
end
return World
