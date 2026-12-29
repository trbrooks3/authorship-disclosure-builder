"use strict";

// Lookups keep the interface and generated statement in sync.
const ACTIONS = Object.fromEntries(ACTIVITY_LIBRARY.flatMap(g=>g.actions));
const OUTCOMES = Object.fromEntries(OUTCOME_LIBRARY.map(([id,label,sentence])=>[id,{label,sentence}]));
const $ = id => document.getElementById(id);
const lowerFirst = s => s.charAt(0).toLowerCase()+s.slice(1);
const trim = s => (s||"").trim().replace(/\s+/g," ");
const endPunc = s => /[.!?]$/.test(s)?s:s+".";
const joinList = a => !a.length?"":a.length===1?a[0]:a.length===2?a.join(" and "):a.slice(0,-1).join(", ")+", and "+a[a.length-1];
const uid = () => Math.random().toString(36).slice(2)+Date.now().toString(36);
function el(tag,cls,text){
  const n=document.createElement(tag);
  if(cls)n.className=cls;
  if(text!==undefined)n.textContent=text;
  return n;
}
function error(id,msg=""){
  const e=$(id);e.textContent=msg;e.classList.toggle("on",!!msg);
}
function newState(){return {use:"",events:[],verify:[],verifyDetail:"",unfinished:false,demo:false};}
let state=newState(), active=1, editing=null, draftKind=null, duplicateSource=null;
function byId(id){return state.events.find(e=>e.id===id)}
function actor(e){
  if(e.kind==="human")return "My own work";
  if(e.kind==="other")return e.otherName;
  return e.product+(e.provider&&e.provider.toLowerCase()!=="unknown"?" ("+e.provider+")":"");
}
function actionText(e){
  return joinList(e.actions.map(id=>{
    // "Read" is an ordinary human description. For an AI tool,
    // describe processing the supplied source material instead.
    if(id==="R1"&&e.kind==="ai")return "processed the text of a source";
    return lowerFirst(ACTIONS[id]||"did another task");
  }));
}
function show(step){
  active=step;
  for(let i=1;i<=4;i++){
    $("screen"+i).hidden=i!==step;
    const s=document.querySelector('[data-progress="'+i+'"]');
    s.classList.toggle("active",i===step);s.classList.toggle("done",i<step);
    if(i===step)s.setAttribute("aria-current","step");else s.removeAttribute("aria-current");
  }
  $("demoBanner").hidden=!state.demo;
  if(step===1){
    for(const n of document.querySelectorAll('[name=use]'))n.checked=n.value===state.use;
  }
  if(step===2){
    closeEditor();renderEvents();$("addAI").hidden=state.use==="no";
    // The no-AI path begins with one flexible personal-work entry.
    if(state.use==="no"&&!state.events.length)openEditor("human",null,null,false);
  }
  if(step===3){
    for(const n of document.querySelectorAll('[name=verify]'))n.checked=state.verify.includes(n.value);
    $("verifyDetail").value=state.verifyDetail;$("unfinished").checked=state.unfinished;
  }
  if(step===4){
    $("output").value=makeStatement(false);renderEvidence();
    $("copy").disabled=state.demo;$("download").disabled=state.demo;
    $("status").textContent=state.demo?"This is an example. Choose Start my own to build a statement about your work.":"";
  }
  $("heading"+step).focus({preventScroll:true});window.scrollTo({top:0,behavior:"auto"});
}

function checkbox(name,id,label,checked=false){
  const l=el("label","check"),c=el("input");
  c.type="checkbox";c.name=name;c.value=id;c.checked=checked;
  l.append(c,el("span","",label));return l;
}
function selectedValues(name){
  return [...document.querySelectorAll('[name='+name+']:checked')].map(n=>n.value);
}
for(const [id,label] of VERIFICATION_LIBRARY)$("verifyChoices").append(checkbox("verify",id,label));
for(const [id,label] of OUTCOME_LIBRARY)$("dispositionOptions").append(checkbox("outcome",id,label));

function renderActions(selected=[]){
  const box=$("activityGroups");box.replaceChildren();
  for(const group of ACTIVITY_LIBRARY){
    const d=el("details","activity-group"),s=el("summary");
    const count=el("span","selected-count");
    s.append(el("span","",group.title),count);
    const items=el("div","checklist");
    function update(){
      const n=[...items.querySelectorAll('[name=specific]:checked')].length;
      count.textContent=n?n+" selected":"";
    }
    for(const [id,label] of group.actions){
      const c=checkbox("specific",id,label,selected.includes(id));
      c.querySelector("input").addEventListener("change",update);items.append(c);
    }
    d.append(s,items);box.append(d);update();
    d.open=group.actions.some(([id])=>selected.includes(id));
  }
}
function renderEvents(){
  const box=$("workflow");box.replaceChildren();
  if(!state.events.length)box.append(el("div","empty","No steps yet. Add the first important contribution."));
  else {
    const timeline=el("div","timeline");
    state.events.forEach((e,i)=>{
      const card=el("div","event");card.append(el("div","count",String(i+1)));
      const desc=el("div");
      const name=actor(e)+(e.kind==="ai"&&e.certainty==="unsure"?" · AI use uncertain":"");
      desc.append(el("div","who",name));
      desc.append(el("p","summary",actionText(e).charAt(0).toUpperCase()+actionText(e).slice(1)+(e.detail?" — "+e.detail:"")));
      if(e.kind==="ai"&&e.outcomes.length)desc.append(el("p","summary",e.outcomes.map(id=>OUTCOMES[id].label).join(" · ")));
      card.append(desc);
      const controls=el("div","controls");
      function btn(label,aria,fn,disabled=false){
        const b=el("button","button secondary smallbtn",label);
        b.type="button";b.setAttribute("aria-label",aria);b.disabled=disabled;b.addEventListener("click",fn);controls.append(b);
      }
      btn("↑","Move step "+(i+1)+" earlier",()=>move(i,-1),i===0);
      btn("↓","Move step "+(i+1)+" later",()=>move(i,1),i===state.events.length-1);
      btn("Edit","Edit step "+(i+1),()=>openEditor(e.kind,e.id));
      btn("Duplicate","Duplicate step "+(i+1),()=>openEditor(e.kind,null,e));
      btn("Remove","Remove step "+(i+1),()=>{
        if(editing===e.id)closeEditor();
        state.events=state.events.filter(x=>x.id!==e.id);renderEvents();
      });
      card.append(controls);timeline.append(card);
    });
    box.append(timeline);
  }
  $("livePreview").hidden=!state.events.length;
  $("previewText").textContent=state.events.length?makeStatement(true):"";
}
function move(i,delta){
  const j=i+delta;
  if(j<0||j>=state.events.length)return;
  [state.events[i],state.events[j]]=[state.events[j],state.events[i]];
  renderEvents();
}
function closeEditor(){
  $("editor").hidden=true;editing=null;draftKind=null;duplicateSource=null;error("errorEditor");
}
function renderRecent(){
  const rec=$("recentButtons");rec.replaceChildren();
  const seen=new Set();
  const recent=state.events.filter(e=>e.kind==="ai").reverse().filter(e=>{
    const key=e.product+"|"+e.provider;if(seen.has(key))return false;seen.add(key);return true;
  }).slice(0,5);
  $("recentProducts").hidden=!recent.length;
  for(const e of recent){
    const b=el("button","button secondary smallbtn",e.product);
    b.type="button";b.addEventListener("click",()=>fillProduct(e));rec.append(b);
  }
}
function fillProduct(e){
  $("productSelect").value=PRODUCTS[e.product]?e.product:"Other";
  $("productName").value=e.product||"";$("provider").value=e.provider||"";
  $("model").value=e.model||"";$("certainty").value=e.certainty||"yes";
}
function openEditor(kind,id=null,dup=null,scroll=true){
  // Prompt before replacing unsaved work by switching contributor.
  if(!$("editor").hidden&&scroll&&!confirm("Discard the unfinished step?"))return;
  draftKind=kind;editing=id;duplicateSource=dup?.id||null;
  const e=id?byId(id):dup;
  $("editorTitle").textContent=(id?"Edit ":dup?"Duplicate ":"Add ")+(kind==="ai"?"an AI contribution":kind==="human"?"your own work":"help from another person");
  $("aiFields").hidden=kind!=="ai";$("otherFields").hidden=kind!=="other";
  $("dispositionWrap").hidden=kind!=="ai";
  $("specificLabel").textContent=kind==="ai"?"What did the tool do?":kind==="other"?"What did this person do?":"What did you do?";
  $("productSelect").value="";$("productName").value="";$("provider").value="";$("model").value="";
  $("certainty").value=state.use==="unsure"?"unsure":"yes";
  $("otherName").value=e?.otherName||"";$("detail").value=e?.detail||"";
  if(kind==="ai"&&e)fillProduct(e);
  for(const n of document.querySelectorAll('[name=outcome]'))n.checked=!!e?.outcomes?.includes(n.value);
  renderActions(e?.actions||[]);renderRecent();error("errorEditor");
  $("editor").hidden=false;
  if(scroll){$("editorTitle").focus({preventScroll:true});$("editor").scrollIntoView({behavior:"smooth",block:"nearest"});}
}
$("productSelect").addEventListener("change",()=>{
  const p=$("productSelect").value;
  if(PRODUCTS[p]){$("productName").value=p;$("provider").value=PRODUCTS[p];$("model").value=""}
  else{$("productName").value="";$("provider").value="";$("model").value=""}
});
$("addHuman").addEventListener("click",()=>openEditor("human"));
$("addAI").addEventListener("click",()=>openEditor("ai"));
$("addOther").addEventListener("click",()=>openEditor("other"));
$("cancelEditor").addEventListener("click",closeEditor);
$("saveEvent").addEventListener("click",()=>{
  const actions=selectedValues("specific"),detail=trim($("detail").value);
  const product=trim($("productName").value),provider=trim($("provider").value),
        model=trim($("model").value),otherName=trim($("otherName").value),outcomes=selectedValues("outcome");
  if(draftKind==="ai"&&(!product||!provider))return error("errorEditor","Enter the tool or feature and who made or provided it. If you don't know the provider, enter “unknown.”");
  if(draftKind==="other"&&!otherName)return error("errorEditor","Describe the other person's role.");
  if(!actions.length)return error("errorEditor","Choose at least one action. Open an activity group to see its choices.");
  if(actions.includes("O1")&&!detail)return error("errorEditor","Describe the other work in the box below the activity groups.");
  if(draftKind==="ai"&&!outcomes.length)return error("errorEditor","Choose what happened to the tool's results.");
  const e={id:editing||uid(),kind:draftKind,actions,detail,
    product:draftKind==="ai"?product:"",provider:draftKind==="ai"?provider:"",model:draftKind==="ai"?model:"",
    certainty:draftKind==="ai"?$("certainty").value:"",outcomes:draftKind==="ai"?outcomes:[],
    otherName:draftKind==="other"?otherName:""};
  if(editing)state.events=state.events.map(x=>x.id===editing?e:x);
  else if(duplicateSource){
    const i=state.events.findIndex(x=>x.id===duplicateSource);
    state.events.splice(i+1,0,e);
  }else state.events.push(e);
  closeEditor();renderEvents();error("error2");$("addHuman").focus();
});
$("next1").addEventListener("click",()=>{
  const chosen=document.querySelector('[name=use]:checked')?.value;
  if(!chosen)return error("error1","Choose the option that best describes your work.");
  if(chosen==="no"&&state.events.some(e=>e.kind==="ai")){
    if(!confirm("Changing to No will remove your AI-tool steps. Continue?"))return;
    state.events=state.events.filter(e=>e.kind!=="ai");
  }
  state.use=chosen;error("error1");show(2);
});
$("next2").addEventListener("click",()=>{
  if(!$("editor").hidden)return error("error2","Save or cancel the open step first.");
  if(!state.events.some(e=>e.kind==="human"))return error("error2","Add at least one step that describes your own work.");
  if(state.use!=="no"&&!state.events.some(e=>e.kind==="ai"))return error("error2","Add the AI tool or uncertain feature you used, or go back to change your answer.");
  error("error2");show(3);
});
function captureVerify(){
  state.verify=selectedValues("verify");
  state.verifyDetail=trim($("verifyDetail").value);state.unfinished=$("unfinished").checked;
}
$("next3").addEventListener("click",()=>{captureVerify();show(4)});
document.querySelectorAll("[data-back]").forEach(b=>b.addEventListener("click",()=>{
  if(active===3)captureVerify();
  if(active===2&&!$("editor").hidden&&!confirm("Discard the unfinished step?"))return;
  show(Number(b.dataset.back));
}));

function productName(e){
  return e.product+" — "+(e.provider.toLowerCase()==="unknown"?"provider unknown":e.provider)+(e.model?" (model/version: "+e.model+")":"");
}
function makeStatement(preview=false){
  const ai=state.events.filter(e=>e.kind==="ai");
  const confirmed=ai.filter(e=>e.certainty==="yes"),uncertain=ai.filter(e=>e.certainty==="unsure");
  let intro;
  if(confirmed.length&&uncertain.length)intro="I used generative AI in preparing this assignment. I also used features whose use of generative AI I could not confirm.";
  else if(confirmed.length)intro="I used generative AI in preparing this assignment.";
  else if(uncertain.length)intro="I used one or more features that may involve generative AI; I could not confirm whether they did.";
  else if(state.use==="no")intro="I did not use generative AI in preparing this assignment.";
  else intro="AI use is not yet fully documented.";
  const lines=["AUTHORSHIP AND AI-USE DISCLOSURE","","AI use: "+intro];
  if(confirmed.length)lines.push("Products and developers/providers (confirmed use): "+[...new Set(confirmed.map(productName))].join("; ")+".");
  if(uncertain.length)lines.push("Products and developers/providers (uncertain use): "+[...new Set(uncertain.map(productName))].join("; ")+".");
  if(!ai.length&&state.use==="no")lines.push("Products and developers/providers: Not applicable.");
  lines.push("","Workflow and contributions:");
  state.events.forEach((e,i)=>{
    let text;
    if(e.kind==="human")text="I "+actionText(e);
    else if(e.kind==="ai"){
      const provider=e.provider.toLowerCase()==="unknown"?"provider unknown":"developed/provided by "+e.provider;
      text=e.product+" ("+provider+(e.certainty==="unsure"?"; use of generative AI uncertain":"")+") "+actionText(e);
    }else text="A person assisting me ("+e.otherName+") "+actionText(e);
    text=endPunc(text);
    if(e.detail)text+=" Scope/context: "+endPunc(e.detail);
    if(e.kind==="ai"&&e.outcomes.length)text+=" "+e.outcomes.map(id=>OUTCOMES[id].sentence).join(" ");
    lines.push((i+1)+". "+text);
  });
  if(!preview){
    const checks=VERIFICATION_LIBRARY.filter(([id])=>state.verify.includes(id)).map(([,label])=>lowerFirst(label));
    let verification=checks.length?"I "+joinList(checks)+".":"No specific personal verification steps are documented in this statement.";
    if(state.verifyDetail)verification+=" "+endPunc(state.verifyDetail);
    if(state.unfinished)verification+=" I still need to check some parts of my work.";
    lines.push("","Verification: "+verification);
  }
  return lines.join("\n");
}

// Record-keeping suggestions derive from the selected actions.
// No evidence is required or submitted by the builder itself.
function evidenceSuggestions(){
  const actionIds=new Set(state.events.flatMap(e=>e.actions));
  const groups=ACTIVITY_LIBRARY.filter(g=>g.actions.some(([id])=>actionIds.has(id)));
  const ideas=groups.map(g=>g.evidence[0]);
  if(state.events.some(e=>e.kind==="ai"))
    ideas.unshift("Relevant portions of inputs, outputs, or editing suggestions from the tools you used.");
  if(state.events.some(e=>e.kind==="other"))
    ideas.push("Notes about help or feedback you received from another person.");
  if(state.verify.length)
    ideas.push("A record of a fact, source, or reference you personally checked.");
  const extra=groups.flatMap(g=>g.evidence.slice(1));
  if(state.events.some(e=>e.kind==="ai"&&e.outcomes.includes("U4")))
    extra.push("A note or selected excerpt showing why you chose not to use an AI result.");
  return [...new Set([...ideas,...extra])];
}
function renderEvidence(){
  const all=evidenceSuggestions(),main=$("evidenceList"),more=$("evidenceMore");
  main.replaceChildren();more.replaceChildren();
  all.slice(0,6).forEach(t=>main.append(el("li","",t)));
  all.slice(6).forEach(t=>more.append(el("li","",t)));
  $("moreEvidence").hidden=all.length<=6;$("moreEvidence").open=false;
}

$("copy").addEventListener("click",async()=>{
  if(state.demo)return;
  const text=$("output").value;
  try{
    await navigator.clipboard.writeText(text);
    $("status").textContent="Statement copied. Paste it into your course submission.";
  }catch{
    $("output").focus();$("output").select();
    try{if(document.execCommand("copy"))$("status").textContent="Statement copied.";
    else $("status").textContent="Statement selected. Use your device's copy command."}
    catch{$("status").textContent="Statement selected. Use your device's copy command."}
  }
});
$("download").addEventListener("click",()=>{
  if(state.demo)return;
  const url=URL.createObjectURL(new Blob([$("output").value],{type:"text/plain;charset=utf-8"}));
  const a=el("a");a.href=url;a.download="Authorship_and_AI_Disclosure.txt";document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1000);$("status").textContent="Text file prepared for download.";
});
function reset(){
  state=newState();error("error1");error("error2");closeEditor();show(1);
}
$("reset").addEventListener("click",()=>{if(confirm("Clear this workflow and start again? Unsaved entries will be lost."))reset()});
$("exitDemo").addEventListener("click",reset);

function exampleStep(kind,actions,detail="",product="",provider="",outcomes=[],certainty="yes",otherName=""){
  return {id:uid(),kind,actions,detail,product,provider,outcomes,certainty,otherName,model:""};
}
const examples={
  independent:{use:"no",events:[exampleStep("human",["P2","F3","F5","R1","R2","A8","D2","E2","E3"],"I found and selected two articles, then drafted and revised my response.")],verify:["V1","V4","V5","V10"]},
  feedback:{use:"yes",events:[
    exampleStep("human",["F5","R1","D2"]),
    exampleStep("ai",["C1","E4"],"Asked for feedback on clarity and argument structure.","ChatGPT","OpenAI",["U3","U5"]),
    exampleStep("human",["E6","E7"],"Revised after considering the feedback.")
  ],verify:["V1","V3","V4"]},
  layered:{use:"yes",events:[
    exampleStep("ai",["D2"],"Opening attempt.","Gemini","Google",["U4"]),
    exampleStep("human",["A8","D2"],"Developed a new response independently."),
    exampleStep("ai",["A3","C1"],"Critical feedback on the new interpretation.","ChatGPT","OpenAI",["U3","U5"]),
    exampleStep("ai",["E1","E2","E3"],"Copy-editing.","Grammarly","Grammarly",["U1","U2"],"unsure"),
    exampleStep("human",["E6","E8","C11"],"Completed the final revisions myself.")
  ],verify:["V1","V4","V5","V6","V7","V10"]},
  media:{use:"yes",events:[
    exampleStep("human",["P7","F5","R1","A7"],"Chose an exhibit about men's experiences."),
    exampleStep("ai",["M2"],"Illustrative images, not photographs of real observations.","Adobe Firefly","Adobe",["U2"]),
    exampleStep("ai",["D4"],"Drafted narration from my notes.","ChatGPT","OpenAI",["U2"]),
    exampleStep("human",["M11","M12"],"Edited and assembled the final video.")
  ],verify:["V1","V4","V8","V9","V10"]}
};
document.querySelectorAll("[data-demo]").forEach(b=>b.addEventListener("click",()=>{
  state={...newState(),...JSON.parse(JSON.stringify(examples[b.dataset.demo])),demo:true};
  show(2);
}));
show(1);
