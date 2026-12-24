local Players=game:GetService("Players")
local ReplicatedStorage=game:GetService("ReplicatedStorage")
local RunService=game:GetService("RunService")
local UserInputService=game:GetService("UserInputService")
local ContextActionService=game:GetService("ContextActionService")
local player=Players.LocalPlayer
local package=ReplicatedStorage:WaitForChild("Aetheria")
local Data=require(package:WaitForChild("Data"))
local remote=package:WaitForChild("Action")
local gui=Instance.new("ScreenGui")
gui.Name="AetheriaInterface"
gui.ResetOnSpawn=false
gui.IgnoreGuiInset=false
gui.Parent=player:WaitForChild("PlayerGui")
local ink=Color3.fromRGB(228,236,222)
local muted=Color3.fromRGB(157,185,173)
local bg=Color3.fromRGB(20,37,42)
local accent=Color3.fromRGB(199,180,118)
local function round(o,r)
    local c=Instance.new("UICorner") c.CornerRadius=UDim.new(0,r or 10) c.Parent=o
end
local function stroke(o,color)
    local s=Instance.new("UIStroke") s.Color=color or Color3.fromRGB(89,116,110) s.Thickness=1 s.Parent=o
end
local function label(parent,text,size,align)
    local t=Instance.new("TextLabel")
    t.BackgroundTransparency=1
    t.Text,t.TextSize,t.TextColor3,t.Font=text,size or 16,ink,Enum.Font.Gotham
    t.TextXAlignment=align or Enum.TextXAlignment.Left
    t.TextWrapped=true
    t.Size=UDim2.new(1,0,0,34)
    t.Parent=parent
    return t
end
local function button(parent,text,callback)
    local b=Instance.new("TextButton")
    b.Text,b.Font,b.TextSize,b.TextColor3=text,Enum.Font.GothamMedium,15,ink
    b.BackgroundColor3=Color3.fromRGB(43,69,67)
    b.AutoButtonColor=true
    b.Size=UDim2.new(1,0,0,43)
    round(b,8)
    b.Parent=parent
    b.Activated:Connect(callback)
    return b
end
local head=Instance.new("Frame")
head.AnchorPoint=Vector2.new(.5,0)
head.Position=UDim2.new(.5,0,0,12)
head.Size=UDim2.new(0,310,0,82)
head.BackgroundColor3=bg
head.BackgroundTransparency=.12
round(head,13) stroke(head,accent)
head.Parent=gui
local title=label(head,"A E T H E R I A",22,Enum.TextXAlignment.Center)
title.TextColor3=accent
title.Size=UDim2.new(1,0,0,40)
local stats=label(head,"Wereld wordt geladen…",13,Enum.TextXAlignment.Center)
stats.Position=UDim2.new(0,0,0,38)
local notice=label(gui,"",16,Enum.TextXAlignment.Center)
notice.AnchorPoint=Vector2.new(.5,0)
notice.Position=UDim2.new(.5,0,0,105)
notice.Size=UDim2.new(.82,0,0,54)
notice.BackgroundColor3=bg
notice.BackgroundTransparency=.13
notice.Visible=false
round(notice,12)
local noticeVersion=0
local function showNotice(text)
    noticeVersion+=1
    local v=noticeVersion
    notice.Text,notice.Visible=text,true
    task.delay(5,function() if noticeVersion==v then notice.Visible=false end end)
end
local dock=Instance.new("Frame")
dock.AnchorPoint=Vector2.new(.5,1)
dock.Position=UDim2.new(.5,0,1,-20)
dock.Size=UDim2.new(.94,0,0,48)
dock.BackgroundTransparency=1
dock.Parent=gui
local dockLimit=Instance.new("UISizeConstraint")
dockLimit.MaxSize=Vector2.new(500,48)
dockLimit.Parent=dock
local dockLayout=Instance.new("UIListLayout")
dockLayout.FillDirection=Enum.FillDirection.Horizontal
dockLayout.HorizontalAlignment=Enum.HorizontalAlignment.Center
dockLayout.Padding=UDim.new(0,6)
dockLayout.Parent=dock
local panel=Instance.new("Frame")
panel.AnchorPoint=Vector2.new(1,.5)
panel.Position=UDim2.new(1,-12,.5,0)
panel.Size=UDim2.new(.92,0,.65,0)
panel.BackgroundColor3=bg
panel.BackgroundTransparency=.04
panel.Visible=false
round(panel,13) stroke(panel,accent)
panel.Parent=gui
local panelLimit=Instance.new("UISizeConstraint")
panelLimit.MaxSize=Vector2.new(340,500)
panelLimit.Parent=panel
local panelTitle=label(panel,"",20)
panelTitle.Position=UDim2.new(0,14,0,8)
panelTitle.Size=UDim2.new(1,-65,0,44)
panelTitle.TextColor3=accent
local close=button(panel,"×",function() panel.Visible=false end)
close.Position=UDim2.new(1,-50,0,10)
close.Size=UDim2.fromOffset(40,38)
local content=Instance.new("ScrollingFrame")
content.Position=UDim2.new(0,12,0,58)
content.Size=UDim2.new(1,-24,1,-70)
content.BackgroundTransparency=1
content.BorderSizePixel=0
content.ScrollBarThickness=4
content.AutomaticCanvasSize=Enum.AutomaticSize.Y
content.CanvasSize=UDim2.new()
content.Parent=panel
local list=Instance.new("UIListLayout")
list.Padding=UDim.new(0,5)
list.SortOrder=Enum.SortOrder.LayoutOrder
list.Parent=content
local received=false
local state={bag={},tools={},materials=0,seals={},spoken={},discovered={},builds={},xp=0}
local mode,selection,rotation,puzzle="Quest",nil,0,nil
local allowed={}
for _,d in ipairs(Data.Items) do
    if d.name=="Bank" or d.name=="Stenen muur" or d.name=="Houten muur" or d.kind=="fence" or d.kind=="fenceGate" or d.kind=="stoneFence" or d.kind=="lamp" or d.kind=="fire" or d.kind=="wall" then table.insert(allowed,d) end
end
local preview=Instance.new("Part")
preview.Name="PlacementPreview"
preview.Anchored,preview.CanCollide,preview.CanQuery,preview.CanTouch=true,false,false,false
preview.Material=Enum.Material.ForceField
preview.Transparency=.4
local reticle=label(gui,"+",27,Enum.TextXAlignment.Center)
reticle.AnchorPoint=Vector2.new(.5,.5)
reticle.Position=UDim2.fromScale(.5,.5)
reticle.Size=UDim2.fromOffset(28,28)
reticle.Visible=false
local candidate,targetId
local function updateAim()
    candidate,targetId=nil,nil
    if not (panel.Visible and mode=="Build") then preview.Parent=nil reticle.Visible=false return end
    reticle.Visible=true
    local camera=workspace.CurrentCamera
    if not camera then return end
    local ray=camera:ViewportPointToRay(camera.ViewportSize.X/2,camera.ViewportSize.Y/2)
    local params=RaycastParams.new()
    params.FilterType=Enum.RaycastFilterType.Exclude
    params.FilterDescendantsInstances={player.Character,preview}
    local hit=workspace:Raycast(ray.Origin,ray.Direction*100,params)
    if not hit then preview.Parent=nil return end
    local ancestor=hit.Instance
    while ancestor and ancestor~=workspace do
        if ancestor:GetAttribute("BuildId") then targetId=ancestor:GetAttribute("BuildId") break end
        ancestor=ancestor.Parent
    end
    if not selection then preview.Parent=nil return end
    local x,z=math.floor(hit.Position.X/2+.5)*2,math.floor(hit.Position.Z/2+.5)*2
    local d=Data.Items[selection]
    local size=Vector3.new(d.w*4,math.max(.15,d.h*4),d.d*4)
    local y,valid=hit.Position.Y,false
    for _,lot in ipairs(Data.Lots) do
        local w,depth=size.X,size.Z
        if rotation%2==1 then w,depth=depth,w end
        if math.abs(x-lot.x*4)+w/2<=lot.w*2-.2 and math.abs(z-lot.z*4)+depth/2<=lot.d*2-.2 then
            y=math.floor(12+lot.y*2)+1.5
            valid=true
            break
        end
    end
    local char=player.Character
    local hrp=char and char:FindFirstChild("HumanoidRootPart")
    valid=valid and hrp~=nil and (hrp.Position-Vector3.new(x,y+size.Y/2,z)).Magnitude<=32 and state.materials>=d.cost
    preview.Size=size
    preview.CFrame=CFrame.new(x,y+size.Y/2,z)*CFrame.Angles(0,rotation*math.pi/2,0)
    preview.Color=valid and Color3.fromRGB(135,226,149) or Color3.fromRGB(228,94,83)
    preview.Parent=workspace
    if valid then candidate=Vector3.new(x,y,z) end
end
local function action(kind)
    if kind=="Build" then
        if candidate and selection then remote:FireServer("Build",selection,candidate,rotation) else showNotice("Richt op vrije bouwgrond binnen bereik.") end
    elseif kind=="Remove" or kind=="Toggle" then
        if targetId then remote:FireServer(kind,targetId) else showNotice("Richt op je eigen bouwwerk.") end
    else remote:FireServer(kind) end
end
local function resetContent()
    for _,child in ipairs(content:GetChildren()) do if child~=list then child:Destroy() end end
end
local function info(text)
    local t=label(content,text,14)
    t.AutomaticSize=Enum.AutomaticSize.Y
    t.Size=UDim2.new(1,-7,0,28)
    t.TextColor3=muted
    return t
end
local function render()
    local count=0
    for _,v in pairs(state.seals) do if v then count+=1 end end
    stats.Text=string.format("%d/7 zegels  •  %d materialen  •  %d XP",count,state.materials,state.xp)
    resetContent()
    panelTitle.Text=({Inventory="Rugzak & atelier",Build="Bouwgrond",Quest="Kroniek",Atlas="Reisatlas",Puzzle="Tempelproef"})[mode] or mode
    if mode=="Inventory" then
        info("Vissen: "..(state.fish or 0).."  ·  Oogsten: "..(state.harvests or 0))
        local keys={} for k in pairs(Data.ResourceNames) do table.insert(keys,k) end table.sort(keys)
        for _,k in ipairs(keys) do info(Data.ResourceNames[k].."  ·  "..(state.bag[k] or 0)) end
        info("Recepten")
        for _,r in ipairs(Data.Recipes) do
            local cost={} for k,n in pairs(r.cost) do table.insert(cost,n.." "..Data.ResourceNames[k]) end table.sort(cost)
            button(content,r.name,function() remote:FireServer("Craft",r.id) end)
            info(table.concat(cost," · "))
        end
    elseif mode=="Build" then
        info("Richt het kruis op een bouwkavel. Kies een object en draai of plaats. Groen is een eerste controle; de server beslist.")
        button(content,"Plaatsen",function() action("Build") end)
        button(content,"Draaien 90°",function() rotation=(rotation+1)%4 end)
        button(content,"Verwijderen",function() action("Remove") end)
        button(content,"Openen / bedienen",function() action("Toggle") end)
        button(content,"Ongedaan maken",function() action("Undo") end)
        button(content,"Opnieuw",function() action("Redo") end)
        for _,d in ipairs(allowed) do
            local b=button(content,d.name.."  ·  "..d.cost,function() selection=d.id rotation=0 render() end)
            if selection==d.id then b.BackgroundColor3=Color3.fromRGB(86,106,76) end
        end
    elseif mode=="Quest" then
        info(state.finished and "De zeven zegels zijn herenigd." or not state.spoken.mira and "Praat met Mira in de vallei om je reis te beginnen." or "Ontdek de zeven tempels en los hun runenproeven op.")
        for _,t in ipairs(Data.Temples) do info((state.seals[t.id] and "✓  " or "○  ")..t.name) end
        info(count==7 and "Keer terug naar Lyra bij het Lichtaltaar." or "Mira, Oren en Lyra wachten in de vallei.")
        if state.temporary then info("Studio-test — voortgang blijft alleen tijdens deze sessie.") end
    elseif mode=="Atlas" then
        info("Bezoek een poort of monument om een bestemming vrij te spelen.")
        button(content,"Vallei",function() remote:FireServer("Travel","start") end)
        for _,r in ipairs(Data.Realms) do
            if r.id~="home" then
                if state.discovered[r.id] then button(content,r.name,function() remote:FireServer("Travel",r.id) end)
                else info("○  "..r.name) end
            end
        end
        for _,r in ipairs(Data.Expeditions) do
            if state.discovered[r.id] then button(content,r.name,function() remote:FireServer("Travel",r.id) end)
            else info("○  "..r.name) end
        end
        if state.discovered.emerald then button(content,"Smaragdeiland",function() remote:FireServer("Travel","emerald") end) else info("○  Smaragdeiland") end
    elseif mode=="Puzzle" and puzzle then
        info(puzzle.name)
        info(puzzle.clue)
        for i,choice in ipairs(puzzle.choices) do
            button(content,choice,function()
                remote:FireServer("Answer",puzzle.id,i)
                puzzle=nil
                mode="Quest"
                render()
            end)
        end
    end
end
local function open(tab)
    mode=tab
    panel.Visible=true
    render()
end
for _,pair in ipairs({{"Quest","Kroniek"},{"Inventory","Atelier"},{"Build","Bouwen"},{"Atlas","Atlas"}}) do
    local b=button(dock,pair[2],function() open(pair[1]) end)
    b.Size=UDim2.new(.25,-5,1,0)
    b.TextSize=14
    stroke(b)
end
remote.OnClientEvent:Connect(function(kind,payload)
    if kind=="State" and type(payload)=="table" then received=true state=payload render()
    elseif kind=="Notice" then showNotice(tostring(payload))
    elseif kind=="Puzzle" then puzzle=payload open("Puzzle") end
end)
ContextActionService:BindAction("AetheriaBuildToggle",function(_,input)
    if input==Enum.UserInputState.Begin then open("Build") end
    return Enum.ContextActionResult.Pass
end,false,Enum.KeyCode.B)
ContextActionService:BindAction("AetheriaPlace",function(_,input)
    if input==Enum.UserInputState.Begin and panel.Visible and mode=="Build" then action("Build") return Enum.ContextActionResult.Sink end
    return Enum.ContextActionResult.Pass
end,false,Enum.KeyCode.T,Enum.KeyCode.ButtonX)
RunService.RenderStepped:Connect(updateAim)
-- Retry the initial snapshot while the world or profile is loading.
task.spawn(function()
    while not received do
        remote:FireServer("Sync")
        task.wait(3)
    end
end)
render()
