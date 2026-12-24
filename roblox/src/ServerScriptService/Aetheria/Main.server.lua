local Players=game:GetService("Players")
local ReplicatedStorage=game:GetService("ReplicatedStorage")
local DataStoreService=game:GetService("DataStoreService")
local HttpService=game:GetService("HttpService")
local RunService=game:GetService("RunService")
local Data=require(script.Parent.Data)
local World=require(script.Parent.World)
local remote=Instance.new("RemoteEvent")
remote.Name="Action"
remote.Parent=ReplicatedStorage:WaitForChild("Aetheria")
local profiles,pending,rates,models={},{},{},{}
local store=DataStoreService:GetDataStore("AetheriaProfile_v1")
local session=game.JobId~="" and game.JobId or HttpService:GenerateGUID(false)
local studio=RunService:IsStudio()
local closing=false
local byRecipe,byTemple,byNpc={},{},{}
for _,r in ipairs(Data.Recipes) do byRecipe[r.id]=r end
for i,t in ipairs(Data.Temples) do byTemple[t.id]={index=i,data=t} end
for _,n in ipairs(Data.Npcs) do byNpc[n.id]=n end
local function finite(n) return type(n)=="number" and n==n and math.abs(n)<1e12 end
local function int(n,lo,hi) return finite(n) and math.clamp(math.floor(n),lo,hi) or lo end
local function fresh()
    local bag={}
    for k in pairs(Data.ResourceNames) do bag[k]=0 end
    return {bag=bag,tools={},materials=8,seals={},spoken={},discovered={start=true},finished=false,builds={},xp=0,fish=0,harvests=0,cropAt=0}
end
-- Narrow data validation; never trust client-provided balances, roles, positions or saves.
local supported={}
for _,d in ipairs(Data.Items) do
    if d.name=="Bank" or d.name=="Stenen muur" or d.name=="Houten muur" or d.kind=="fence" or d.kind=="fenceGate" or d.kind=="stoneFence" or d.kind=="lamp" or d.kind=="fire" or d.kind=="wall" then supported[d.id]=true end
end
local function normalize(raw)
    local p=fresh()
    if type(raw)~="table" then return p end
    if type(raw.bag)=="table" then
        for k in pairs(p.bag) do p.bag[k]=int(raw.bag[k],0,999) end
    end
    p.materials=int(raw.materials,0,10000)
    p.xp=int(raw.xp,0,100000)
    p.fish=int(raw.fish,0,9999)
    p.harvests=int(raw.harvests,0,9999)
    p.cropAt=int(raw.cropAt,0,2000000000)
    if type(raw.tools)=="table" then for _,k in ipairs({"axe","pick"}) do p.tools[k]=raw.tools[k]==true end end
    if type(raw.seals)=="table" then for _,t in ipairs(Data.Temples) do if raw.seals[t.id]==true then p.seals[t.id]=true end end end
    if type(raw.spoken)=="table" then for _,n in ipairs(Data.Npcs) do if raw.spoken[n.id]==true then p.spoken[n.id]=true end end end
    if type(raw.discovered)=="table" then for k in pairs(World.Travel) do if raw.discovered[k]==true then p.discovered[k]=true end end end
    p.finished=raw.finished==true
    if type(raw.builds)=="table" then
        local seen={}
        for _,b in ipairs(raw.builds) do
            if #p.builds>=72 then break end
            if type(b)=="table" and type(b.id)=="string" and #b.id<=40 and not seen[b.id] and supported[b.item] and finite(b.x) and finite(b.z) and finite(b.rot) then
                seen[b.id]=true
                table.insert(p.builds,{id=b.id,item=b.item,x=math.floor(b.x/2+.5)*2,z=math.floor(b.z/2+.5)*2,rot=int(b.rot,0,3),on=b.on==true})
            end
        end
    end
    return p
end
local function notify(player,text)
    remote:FireClient(player,"Notice",text)
end
local function snapshot(player)
    local s=profiles[player]
    if not s then return end
    local p=s.data
    remote:FireClient(player,"State",{bag=p.bag,tools=p.tools,materials=p.materials,seals=p.seals,spoken=p.spoken,discovered=p.discovered,finished=p.finished,builds=p.builds,xp=p.xp,fish=p.fish,harvests=p.harvests,temporary=s.temporary})
end
local function root(player) return player.Character and player.Character:FindFirstChild("HumanoidRootPart") end
local function nearby(player,position,dist)
    local hrp=root(player)
    return hrp and (hrp.Position-position).Magnitude<=dist
end
local function save(player,release)
    local s=profiles[player]
    if not s or s.temporary or s.saving then return false end
    s.saving=true
    local ok,result=pcall(function()
        return store:UpdateAsync("u:"..player.UserId,function(old)
            if type(old)~="table" or old.session~=session then return nil end
            return {data=s.data,session=release and "" or session,expires=release and 0 or os.time()+180}
        end)
    end)
    s.saving=false
    if not ok or not result then
        warn("Aetheria save failed for user "..player.UserId)
        if player.Parent==Players then notify(player,"Opslag tijdelijk niet beschikbaar.") end
        return false
    end
    return true
end
local function loadProfile(player)
    if studio then return {data=fresh(),temporary=true,cooldowns={},redo={}} end
    local ok,result=pcall(function()
        return store:UpdateAsync("u:"..player.UserId,function(old)
            if type(old)=="table" and old.session and old.session~="" and old.session~=session and (tonumber(old.expires) or 0)>os.time() then return nil end
            return {data=normalize(type(old)=="table" and old.data or nil),session=session,expires=os.time()+180}
        end)
    end)
    if not ok or not result or result.session~=session then return nil end
    return {data=normalize(result.data),temporary=false,cooldowns={},redo={}}
end
local function buildBounds(b)
    local d=Data.Items[b.item]
    if not d or not supported[b.item] or d.ownerOnly then return nil end
    local w,h,z=d.w*4,math.max(.15,d.h*4),d.d*4
    local width,depth=w,z
    if b.rot%2==1 then width,depth=z,w end
    for _,lot in ipairs(World.Lots) do
        if math.abs(b.x-lot.x)+width/2<=lot.w/2-.2 and math.abs(b.z-lot.z)+depth/2<=lot.d/2-.2 then
            return Vector3.new(b.x,lot.y+h/2,b.z),Vector3.new(w,h,z),Vector2.new(width,depth)
        end
    end
end
local function clear(b,ignore)
    local pos,size,foot=buildBounds(b)
    if not pos then return false end
    for id,m in pairs(models) do
        if id~=ignore then
            local q=m.record
            local qp,_,qfoot=buildBounds(q)
            if qp and math.abs(b.x-q.x)<(foot.X+qfoot.X)/2-.025 and math.abs(b.z-q.z)<(foot.Y+qfoot.Y)/2-.025 then return false end
        end
    end
    for _,player in ipairs(Players:GetPlayers()) do
        local hrp=root(player)
        if hrp and math.abs(hrp.Position.X-b.x)<foot.X/2+1.5 and math.abs(hrp.Position.Z-b.z)<foot.Y/2+1.5 and math.abs(hrp.Position.Y-pos.Y)<size.Y/2+3 then return false end
    end
    return true
end
local function render(player,b)
    local pos,size=buildBounds(b)
    if not pos then return end
    local d=Data.Items[b.item]
    local m=Instance.new("Model")
    m.Name=d.name
    m:SetAttribute("BuildId",b.id)
    m:SetAttribute("OwnerUserId",player.UserId)
    m.Parent=World.Builds
    local origin=CFrame.new(pos)*CFrame.Angles(0,b.rot*math.pi/2,0)
    local color=Color3.fromHex(d.color)
    local function component(name,s,offset,material,c,collide)
        return World.Part(m,name,s,origin*CFrame.new(offset),material,c or color,collide)
    end
    local wood=Enum.Material.WoodPlanks
    local stone=Enum.Material.Cobblestone
    if d.kind=="fence" or d.kind=="fenceGate" or d.kind=="stoneFence" then
        local mat=d.kind=="stoneFence" and stone or wood
        for side=-1,1,2 do
            component("Paal",Vector3.new(.42,size.Y,.42),Vector3.new(side*(size.X/2-.22),0,0),mat)
        end
        local gate=d.kind=="fenceGate"
        if not (gate and b.on) then
            for _,y in ipairs({-.25,.25}) do component("Ligregel",Vector3.new(size.X,.42,size.Z),Vector3.new(0,size.Y*y,0),mat) end
        end
    elseif d.name=="Bank" then
        component("Zitting",Vector3.new(size.X,.45,size.Z),Vector3.new(0,.15,0),wood)
        component("Rug",Vector3.new(size.X,1.4,.4),Vector3.new(0,.9,-size.Z/2+.2),wood)
        for side=-1,1,2 do component("Poot",Vector3.new(.6,size.Y/2,size.Z*.65),Vector3.new(side*size.X*.36,-size.Y/4,0),wood) end
    elseif d.kind=="lamp" then
        component("Paal",Vector3.new(.5,size.Y,.5),Vector3.zero,Enum.Material.Metal)
        local lantern=component("Kap",Vector3.new(1.7,1.6,1.7),Vector3.new(0,size.Y/2-.6,0),b.on and Enum.Material.Neon or Enum.Material.Glass)
        local l=Instance.new("PointLight")
        l.Enabled,l.Color,l.Range,l.Brightness=b.on,Color3.fromRGB(255,215,154),18,2
        l.Parent=lantern
    elseif d.kind=="fire" then
        component("Vuurplaats",Vector3.new(size.X,.7,size.Z),Vector3.new(0,-size.Y/2+.35,0),stone)
        local ember=component("Gloeiend hout",Vector3.new(2,.8,2),Vector3.new(0,0,0),b.on and Enum.Material.Neon or wood)
        local fire=Instance.new("Fire")
        fire.Enabled,fire.Size,fire.Heat=b.on,5,4
        fire.Parent=ember
    else
        component("Muur",size,Vector3.zero,d.name=="Stenen muur" and stone or wood)
    end
    models[b.id]={model=m,record=b,owner=player}
end
local function eraseModel(id)
    local entry=models[id]
    if entry then entry.model:Destroy() models[id]=nil end
end
local function findBuild(s,id)
    if type(id)~="string" then return end
    for index,b in ipairs(s.data.builds) do if b.id==id then return b,index end end
end
local function craft(p,recipe)
    local s=profiles[p]
    local r=byRecipe[recipe]
    if not s or not r then return end
    if r.tool and s.data.tools[r.tool] then notify(p,"Dit gereedschap heb je al.") return end
    for k,n in pairs(r.cost) do if s.data.bag[k]<n then notify(p,"Niet genoeg grondstoffen.") return end end
    if r.materials and s.data.materials+r.materials>10000 then notify(p,"Bouwmaterialen vol.") return end
    for k,n in pairs(r.cost) do s.data.bag[k]-=n end
    if r.tool then s.data.tools[r.tool]=true end
    if r.materials then s.data.materials+=r.materials end
    s.data.xp=math.min(100000,s.data.xp+15)
    notify(p,r.name.." gemaakt.")
    snapshot(p)
end
local handlers={}
function handlers.gather(p,node)
    local s=profiles[p]
    if not s then return end
    local now=os.clock()
    if now-(s.lastGather or -100)<1.25 or now<(s.cooldowns[node.id] or 0) then notify(p,"Deze grondstof heeft tijd nodig om aan te groeien.") return end
    local tool=(node.type=="wood" or node.type=="resin") and "axe" or (table.find({"stone","ore","clay","crystal"},node.type) and "pick")
    local amount=math.min(999-s.data.bag[node.type],(node.type=="crystal" and 1 or 2)+(tool and s.data.tools[tool] and 2 or 0))
    if amount<=0 then return end
    s.data.bag[node.type]+=amount
    s.data.xp=math.min(100000,s.data.xp+5)
    s.lastGather=now
    s.cooldowns[node.id]=now+25
    notify(p,"+"..amount.." "..Data.ResourceNames[node.type])
    snapshot(p)
end
function handlers.travel(p,id)
    local s=profiles[p]
    local dest=World.Travel[id]
    if not s or not dest or not p.Character then return end
    s.data.discovered[id]=true
    p.Character:PivotTo(CFrame.new(dest))
    snapshot(p)
end
function handlers.discover(p,id,name)
    local s=profiles[p]
    if not s then return end
    if not s.data.discovered[id] then s.data.xp=math.min(100000,s.data.xp+20) end
    s.data.discovered[id]=true
    notify(p,name.." ontdekt.")
    snapshot(p)
end
function handlers.npc(p,id)
    local s=profiles[p]
    if not s or not byNpc[id] then return end
    s.data.spoken[id]=true
    if id=="lyra" then
        local complete=true
        for _,t in ipairs(Data.Temples) do if not s.data.seals[t.id] then complete=false break end end
        if complete and not s.data.finished then
            s.data.finished=true
            s.data.xp=math.min(100000,s.data.xp+250)
            notify(p,"De zeven zegels zijn herenigd! Aetheria herinnert zich het licht.")
        else notify(p,byNpc[id].lore) end
    else notify(p,byNpc[id].lore) end
    snapshot(p)
end
function handlers.temple(p,id,stone)
    local s=profiles[p]
    local temple=byTemple[id]
    if not s or not temple then return end
    if not s.data.spoken.mira then notify(p,"Praat eerst met Mira bij de vallei.") return end
    if s.data.seals[id] then notify(p,"Dit zegel is al gevonden.") return end
    pending[p]={id=id,stone=stone,expires=os.clock()+50}
    remote:FireClient(p,"Puzzle",{id=id,name=temple.data.name,clue=temple.data.clue,choices=temple.data.choices})
end
function handlers.fish(p)
    local s=profiles[p]
    if not s then return end
    local now=os.clock()
    if not s.cast then s.cast=now notify(p,"Lijn uitgegooid. Wacht vier seconden en vis opnieuw.") return end
    if now-s.cast<4 then notify(p,"Even geduld…") return end
    if now-s.cast>30 then s.cast=nil notify(p,"Je lijn is losgekomen. Probeer opnieuw.") return end
    s.cast=nil
    s.data.fish=math.min(9999,s.data.fish+1)
    s.data.xp=math.min(100000,s.data.xp+8)
    notify(p,"Een vis gevangen!") snapshot(p)
end
function handlers.garden(p)
    local s=profiles[p]
    if not s then return end
    local now=os.time()
    if s.data.cropAt==0 then s.data.cropAt=now+35 notify(p,"Kruiden geplant. Kom over 35 seconden terug.") return end
    if now<s.data.cropAt then notify(p,"De kruiden groeien nog.") return end
    s.data.cropAt=0
    s.data.bag.herb=math.min(999,s.data.bag.herb+3)
    s.data.harvests=math.min(9999,s.data.harvests+1)
    s.data.xp=math.min(100000,s.data.xp+8)
    notify(p,"Drie kruiden geoogst.") snapshot(p)
end
local worldReady=false
World.Build(Data,handlers)
worldReady=true
local function onJoin(player)
    if not worldReady or profiles[player] then return end
    local s=loadProfile(player)
    if not s then player:Kick("Je voortgang kon niet veilig worden geladen. Probeer later opnieuw.") return end
    if player.Parent~=Players then return end
    profiles[player]=s
    player.RespawnLocation=World.Spawn
    if player.Character then player.Character:PivotTo(CFrame.new(World.Travel.start)) end
    for _,b in ipairs(s.data.builds) do if clear(b) then render(player,b) end end
    if s.temporary then notify(player,"Studio-test: voortgang wordt niet permanent opgeslagen.") end
    snapshot(player)
end
remote.OnServerEvent:Connect(function(player,action,a,b,c)
    local s=profiles[player]
    if not s or closing or type(action)~="string" or #action>24 then return end
    local now=os.clock()
    if now-(rates[player] or -10)<.22 then return end
    rates[player]=now
    if action=="Sync" then snapshot(player)
    elseif action=="Craft" and type(a)=="string" then craft(player,a)
    elseif action=="Travel" and type(a)=="string" and s.data.discovered[a] then handlers.travel(player,a)
    elseif action=="Answer" then
        local puzzle=pending[player]
        if not puzzle or puzzle.id~=a or now>puzzle.expires or not puzzle.stone.Parent or not nearby(player,puzzle.stone.Position,16) then return end
        pending[player]=nil
        local t=byTemple[a].data
        if type(b)=="number" and b==t.answer+1 and not s.data.seals[a] then
            s.data.seals[a]=true
            s.data.xp=math.min(100000,s.data.xp+75)
            notify(player,t.lore.." Zegel gevonden!")
        else notify(player,"De rune reageert niet. Probeer de puzzel opnieuw.") end
        snapshot(player)
    elseif action=="Build" and type(a)=="number" and supported[a] and typeof(b)=="Vector3" and finite(b.X) and finite(b.Z) and finite(c) then
        local d=Data.Items[a]
        local record={id=HttpService:GenerateGUID(false),item=a,x=math.floor(b.X/2+.5)*2,z=math.floor(b.Z/2+.5)*2,rot=int(c,0,3),on=false}
        local pos=buildBounds(record)
        if not pos or not nearby(player,pos,32) or not clear(record) or #s.data.builds>=72 or s.data.materials<d.cost then notify(player,"Niet vrij, te ver, geen bouwgrond of onvoldoende materialen.") return end
        s.data.materials-=d.cost
        table.insert(s.data.builds,record)
        s.redo={}
        render(player,record)
        snapshot(player)
    elseif action=="Remove" or action=="Toggle" or action=="Undo" then
        local record,index=findBuild(s,action=="Undo" and (s.data.builds[#s.data.builds] or {}).id or a)
        if not record then return end
        local pos=buildBounds(record)
        if not pos or not nearby(player,pos,32) then return end
        if action=="Toggle" then
            local kind=Data.Items[record.item].kind
            if kind~="lamp" and kind~="fire" and kind~="fenceGate" then return end
            record.on=not record.on
            eraseModel(record.id)
            render(player,record)
        else
            table.remove(s.data.builds,index)
            s.data.materials=math.min(10000,s.data.materials+Data.Items[record.item].cost)
            eraseModel(record.id)
            if action=="Undo" then table.insert(s.redo,record) else s.redo={} end
        end
        snapshot(player)
    elseif action=="Redo" then
        local record=s.redo[#s.redo]
        if not record then return end
        local d=Data.Items[record.item]
        local pos=buildBounds(record)
        if not pos or not nearby(player,pos,32) or not clear(record) or #s.data.builds>=72 or s.data.materials<d.cost then notify(player,"Opnieuw plaatsen niet mogelijk.") return end
        table.remove(s.redo)
        s.data.materials-=d.cost
        table.insert(s.data.builds,record)
        render(player,record)
        snapshot(player)
    end
end)
Players.PlayerAdded:Connect(onJoin)
for _,p in ipairs(Players:GetPlayers()) do task.spawn(onJoin,p) end
Players.PlayerRemoving:Connect(function(player)
    local s=profiles[player]
    if not s then return end
    while s.saving do task.wait(.1) end
    save(player,true)
    for _,b in ipairs(s.data.builds) do eraseModel(b.id) end
    profiles[player],rates[player],pending[player]=nil,nil,nil
end)
task.spawn(function()
    while not closing do
        task.wait(55)
        for p in pairs(profiles) do task.spawn(save,p,false) end
    end
end)
game:BindToClose(function()
    closing=true
    local left=0
    for p,s in pairs(profiles) do
        if not s.temporary then
            left+=1
            task.spawn(function()
                while s.saving do task.wait(.1) end
                save(p,true)
                left-=1
            end)
        end
    end
    local start=os.clock()
    while left>0 and os.clock()-start<25 do task.wait(.1) end
end)
