const el=id=>document.getElementById(id);
const settings = new URLSearchParams(location.search);
const cd = settings.get("cd_entity") || "";
const prefix = cd.endsWith("marantz_pm7000_cd") ? cd.slice("button.".length, -"marantz_pm7000_cd".length) : "";
const node = settings.get("node")?.replaceAll("-", "_");
const feedback = "sensor." + prefix + "remote_feedback";
const keys=await fetch("keys.json").then(r=>r.json());
let conn,states={},services={},pending=null;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const say=s=>el("msg").textContent=s;
const available=id=>!!states[id]&&states[id].state!=="unavailable";
function online(){el("online").textContent=available(cd)?"XIAO · elérhető":"XIAO · nincs kapcsolat";}
function call(domain,service,service_data={},target){
 const req={type:"call_service",domain,service,service_data};
 if(target)req.target=target;
 return conn.sendMessagePromise(req);
}
const learn=el("learn");
const device=el("device");
const cdCodes={
 "0":0,"1":1,"2":2,"3":3,"4":4,"5":5,"6":6,"7":7,"8":8,"9":9,
 "SOURCE_ON-OFF":12,"PLAY":53,"STOP":54,"PAUSE":48,"OPEN_CLOSE":45,
 "FAST_BCKPLAY":33,"FASTFWDPLAY":32,"MINUS":33,"PLUS":32,"REW":50,"FF":52,"TIME":11,"VOLUME_UP":16,"VOLUME_DOWN":17
};
const ampKeys=new Set(["POWER_ON","POWER_OFF","SOURCE_ON-OFF","PHONO","CD","TUNER","CD-R","AUX-1","AUX-2","TAPE","MD","MUTE","VOLUME_UP","VOLUME_DOWN"]);
function actionName(suffix){
 const name=node+"_"+suffix;
 return services.esphome?.[name] ? name : undefined;
}
async function repeatOnLegacy(send,native){
 const count=native?1:4;
 for(let i=0;i<count;i++){
  if(i)await sleep(95);
  await send();
 }
}
device.addEventListener("change",()=>{clearKeyHighlight();updateMode();});
const enrolled=new Set();
function phase(name,message){el("learnbar").dataset.phase=name;say(message);}
function updateMode(){
 if(!learn.checked)clearKeyHighlight();
 if(!learn.checked&&pending?.learning){pending=null;device.disabled=false;}
 el("flowSvg").hidden=!learn.checked;el("actionLabel").hidden=learn.checked;
 phase("ready",learn.checked?"Válassz gombot a rajzon.":"Válassz gombot a távirányítón.");
}
learn.addEventListener("change",updateMode);
let drag=null,ignoreClick=false;
learn.addEventListener("pointerdown",e=>{
 if(learn.disabled||e.button!==0)return;
 drag={id:e.pointerId,x:e.clientX,on:learn.checked};ignoreClick=false;learn.setPointerCapture(e.pointerId);
});
learn.addEventListener("pointermove",e=>{
 if(drag?.id!==e.pointerId)return;
 const delta=e.clientX-drag.x;
 if(Math.abs(delta)>3){
  learn.parentElement.classList.add("drag");
  learn.parentElement.style.setProperty("--drag",Math.max(0,Math.min(19,(drag.on?19:0)+delta))+"px");
 }
});
function endDrag(e){
 if(drag?.id!==e.pointerId)return;
 const delta=e.clientX-drag.x;
 if(e.type==="pointerup"&&Math.abs(delta)>4){
  ignoreClick=true;learn.checked=delta>0;updateMode();
  setTimeout(()=>{ignoreClick=false},0);
 }
 drag=null;learn.parentElement.classList.remove("drag");learn.parentElement.style.removeProperty("--drag");
}
learn.addEventListener("pointerup",endDrag);learn.addEventListener("pointercancel",endDrag);
learn.addEventListener("click",e=>{if(ignoreClick)e.preventDefault()});
let keyHighlightTimer;
function clearKeyHighlight(){
 clearTimeout(keyHighlightTimer);
 document.querySelector(".key.sel")?.classList.remove("sel");
}
function markKey(i){
 clearKeyHighlight();
 el("key"+i)?.classList.add("sel");
 keyHighlightTimer=setTimeout(clearKeyHighlight,15000);
}
async function press(key,index){
 if(pending||!conn)return;
 const learning=learn.checked;
 const player=device.querySelector("input:checked").value==="cd";
 const cdAction=actionName("send_cd_key");
 const native=!!cdAction;
 const slot=player?index+44:index;

 const chosen=el("mode").value;
 const mode=learning?"learn":chosen==="auto"?(enrolled.has(slot)?"learned":"send"):chosen;
 const operation={learning};
 pending=operation;
 device.disabled=true;
 const current=()=>pending===operation;
 markKey(index);
 phase("ready",key.name+" · …");
 try{
  if(!available(cd))throw Error("A XIAO offline.");
  if(mode==="send"){
   if(player){
    if(!cdAction)throw Error("A CC3000 kódjaihoz a XIAO 2.2-es firmware-e szükséges.");
    const command=cdCodes[key.key];
    if(!Number.isInteger(command))throw Error("Ehhez a CC3000 gombhoz taníts jelet.");
    await call("esphome",cdAction,{command});
   }else{
    if(!ampKeys.has(key.key))throw Error("Ehhez a PM7000 gombhoz taníts jelet.");
    const id=key.key==="CD"?cd:key.entity?"button."+prefix+key.entity:undefined;
    if(!id||!available(id))throw Error(key.blocked?"A PM7000 hangerőkódjaihoz a XIAO 2.2-es firmware-e szükséges.":"Ehhez a gombhoz először taníts jelet.");
    await repeatOnLegacy(()=>call("button","press",{}, {entity_id:id}),native);
   }
   if(current())phase("ready",key.name+" · Küldés kérve.");
   return;
  }
  const suffix=learning?"learn_remote_key":"play_remote_key";
  const service=actionName(suffix);
  if(!service)throw Error("Ehhez a XIAO teljes távirányító-firmware-e szükséges.");
  if(!native&&(player||key.blocked))throw Error("Ehhez a betanításhoz a XIAO 2.2-es firmware-e szükséges.");
  const before=states[feedback];
  if(learning)await call("esphome",service,{key_index:slot});
  else await repeatOnLegacy(()=>call("esphome",service,{key_index:slot}),native);
  if(!current())return;
  if(learning)phase("waiting",key.name+" · Nyomd meg az eredeti távirányítón a XIAO felé.");
  const deadline=Date.now()+(learning?16000:2500);
  const outcomes=learning?["learned","error"]:["sent","empty","error"];
  while(current()&&Date.now()<deadline){
   const state=states[feedback];
   const result=outcomes.find(s=>state?.state===s+":"+slot);
   if(result&&(!learning||state!==before)){
    if(result==="learned"){
     enrolled.add(slot);
     phase("saved",key.name+" · Jel rögzítve. Jöhet a következő gomb.");
     pending=null;device.disabled=false;
     await conn.sendMessagePromise({type:"marantz_remote/mark_learned",entity_id:cd,key:slot});
    }else{
     const message={sent:"Jel elküldve.",empty:"Ehhez a gombhoz még nincs tanult jel.",error:"A XIAO nem tudta menteni a jelet."}[result];
     phase("ready",key.name+" · "+message);
    }
    return;
   }
   await sleep(80);
  }
  if(current())phase("ready",key.name+" · Nem érkezett visszaigazolás. Próbáld újra.");
 }catch(error){
  if(current())phase("ready",error.message||String(error));
  else console.error(error);
 }finally{
  if(current()){pending=null;device.disabled=false;}
 }
}
keys.forEach((k,i)=>{
 const b=document.createElement("button");b.className="key";b.id="key"+i;b.disabled=false;
 b.title=k.name;b.setAttribute("aria-label",b.title);
 Object.assign(b.style,{left:100*k.x/172+"%",top:100*k.y/614+"%",width:100*28/172+"%",height:100*25/614+"%"});
 b.onclick=()=>press(k,i);el("remote").append(b);
});

async function connect() {
 if(!prefix||!node)throw Error("Add meg az ESPHome CD entitását és a készülék ESPHome-nevét a nézet címében.");
 const parentApp = window.parent !== window && window.parent.document.querySelector("home-assistant");
 if(!parentApp)throw Error("Nyisd meg a Home Assistant irányítópultba ágyazva.");
 for(let attempt=0;attempt<40&&!parentApp.hass;attempt++)await sleep(250);
 const hass=parentApp.hass;
 if(!hass)throw Error("A Home Assistant kapcsolata nem érhető el.");
 conn=hass.connection;
 states=hass.states;
 online();
 conn.subscribeEvents(event=>{
  const {entity_id,new_state}=event.data;
  if(entity_id===feedback||entity_id.startsWith("button."+prefix)){
   states={...states,[entity_id]:new_state};online();
  }
 },"state_changed");
 conn.addEventListener("disconnected",()=>{states={};online()});
 conn.addEventListener("ready",async()=>{
  const all=await conn.sendMessagePromise({type:"get_states"});
  states=Object.fromEntries(all.map(state=>[state.entity_id,state]));online();
  services=await conn.sendMessagePromise({type:"get_services"});
 });
 services=await conn.sendMessagePromise({type:"get_services"});
 const remembered=await conn.sendMessagePromise({type:"marantz_remote/learned",entity_id:cd});
 for(const key of remembered)enrolled.add(key);
}
connect().catch(error=>say(error.message||String(error)));
