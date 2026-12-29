"use strict";

// Data-driven lookups. The editable wording and project recommendations live in text-library.js.
const ACTIONS = Object.fromEntries(ACTIVITY_LIBRARY.flatMap(g=>g.actions));
const OUTCOMES = Object.fromEntries(OUTCOME_LIBRARY.map(([id,label,sentence])=>[id,{label,sentence}]));
const AREAS = Object.fromEntries(ACTIVITY_LIBRARY.map(g=>[g.id,g]));
const CONTRIBUTOR = Object.fromEntries(CONTRIBUTORS.map(c=>[c.id,c]));
const ROLES = Object.fromEntries(PARTICIPATION_LIBRARY.map(r=>[r.id,r]));
const $ = id => document.getElementById(id);
const lowerFirst = s => s.charAt(0).toLowerCase()+s.slice(1);
const trim = s => (s||"").trim().replace(/\s+/g," ");
const endPunc = s => /[.!?]$/.test(s)?s:s+".";
const joinList = a => !a.length?"":a.length===1?a[0]:a.length===2?a.join(" and "):a.slice(0,-1).join(", ")+", and "+a[a.length-1];
const uid = () => Math.random().toString(36).slice(2)+Date.now().toString(36);
const unique = a => [...new Set(a)];
const isProduct = kind => kind==="ai"||kind==="tool";
const productsFor = kind => kind==="ai"?PRODUCTS:TOOL_PRODUCTS;

function el(tag,cls,text){
  const n=document.createElement(tag);
  if(cls)n.className=cls;
  if(text!==undefined)n.textContent=text;
  return n;
}
function error(id,msg=""){
  const n=$(id);n.textContent=msg;n.classList.toggle("on",!!msg);
}
function newState(){return {projects:[],contributors:["human"],events:[],episodeNames:{},verify:[],verifyDetail:"",unfinished:false,aiConfirmed:false,demo:false};}
let state=newState(),active=1,editing=null,draftKind=null,duplicateSource=null,editorPhase="",showAllAreas=false,showAllChecks=false,pendingEpisode=null,draftEpisode=null;
const areaNodes=new Map(),checkNodes=new Map(),actionLabels=new Map();
const byId=id=>state.events.find(e=>e.id===id);
const suggestedAreas=(projects=state.projects)=>unique(projects.flatMap(id=>PROJECT_PROFILES.find(p=>p.id===id)?.areas||[])).filter(id=>AREAS[id]);
const selectedValues=name=>[...document.querySelectorAll('[name='+name+']:checked')].map(n=>n.value);
const restoreChecks=(name,values)=>document.querySelectorAll('[name='+name+']').forEach(n=>n.checked=values.includes(n.value));
function checkbox(name,id,label,checked=false){
  const l=el("label","check"),c=el("input");
  c.type="checkbox";c.name=name;c.value=id;c.checked=checked;
  l.append(c,el("span","",label));return l;
}
function tile(name,id,label,description,checked=false,locked=false){
  const l=el("label","tile"),c=el("input"),text=el("span");
  c.type="checkbox";c.name=name;c.value=id;c.checked=checked;c.disabled=locked;
  text.append(el("strong","",label),el("small","",description));l.append(c,text);return l;
}
for(const p of PROJECT_PROFILES){
  const t=tile("project",p.id,p.label,p.description);
  t.querySelector("input").addEventListener("change",renderOrientation);$("projectChoices").append(t);
}
for(const c of CONTRIBUTORS)$("contributorChoices").append(tile("contributor",c.id,c.label,c.description,c.id==="human",c.id==="human"));
for(const [id,label] of OUTCOME_LIBRARY)$("dispositionOptions").append(checkbox("outcome",id,label));
for(const r of PARTICIPATION_LIBRARY){const o=el("option","",r.label);o.value=r.id;$("participation").append(o);}
$("participation").addEventListener("change",updateParticipation);

function renderOrientation(){
  const areas=suggestedAreas(selectedValues("project")),box=$("orientationAreas");
  box.replaceChildren();
  areas.forEach(id=>box.append(el("span","chip",AREAS[id].title)));
  $("orientationPreview").hidden=!areas.length;
}
function show(step){
  active=step;
  for(let i=1;i<=5;i++){
    $("screen"+i).hidden=i!==step;
    const s=document.querySelector('[data-progress="'+i+'"]');
    s.classList.toggle("active",i===step);s.classList.toggle("done",i<step);
    if(i===step)s.setAttribute("aria-current","step");else s.removeAttribute("aria-current");
  }
  $("demoBanner").hidden=!state.demo;
  if(step===1){restoreChecks("project",state.projects);renderOrientation();}
  if(step===2)restoreChecks("contributor",state.contributors);
  if(step===3){closeEditor();clearLink();renderEvents();renderContributorButtons();}
  if(step===4){showAllChecks=false;renderChecks();$("verifyDetail").value=state.verifyDetail;$("unfinished").checked=state.unfinished;$("aiSummary").textContent=aiDescription(false);$("confirmAI").checked=state.aiConfirmed;error("error4");}
  if(step===5){
    $("output").value=makeStatement(false);renderEvidence();
    $("copy").disabled=state.demo;$("download").disabled=state.demo;
    $("status").textContent=state.demo?"This is a fictional example. Choose Start my own to build your own disclosure.":"";
  }
  $("heading"+step).focus({preventScroll:true});window.scrollTo({top:0,behavior:"auto"});
}
$("next1").addEventListener("click",()=>{
  const chosen=selectedValues("project");
  if(!chosen.length)return error("error1","Choose at least one kind of work. If you are unsure, select Other intellectual work.");
  state.projects=chosen;error("error1");show(2);
});
$("next2").addEventListener("click",()=>{state.contributors=unique(["human",...selectedValues("contributor")]);show(3);});
function renderContributorButtons(){
  const buttons={human:"addHuman",other:"addOther",ai:"addAI",tool:"addTool"};
  for(const [kind,id] of Object.entries(buttons))$(id).classList.toggle("suggested",state.contributors.includes(kind));
}

// Reconstruct: record individual chronological contributions, then use the small editor to fill in each.
function actor(e){
  if(e.kind==="human")return "Myself";
  if(e.kind==="other")return e.otherName;
  return e.product+(e.provider&&e.provider.toLowerCase()!=="unknown"?" ("+e.provider+")":"");
}
function actionText(e){
  const role=ROLES[e.role||"direct"]||ROLES.direct;
  if(role.phrase)return role.phrase+" "+joinList(unique(e.actions.map(id=>ACTION_TOPICS[id]||lowerFirst(ACTIONS[id]||"other work"))));
  return joinList(e.actions.map(id=>{
    if(id==="R1"&&isProduct(e.kind))return "processed the text of a source";
    return lowerFirst(ACTIONS[id]||"did another task");
  }));
}
function episodeGroups(){
  const groups=new Map();
  for(const e of state.events){
    const id=e.episodeId||e.id;
    if(!groups.has(id))groups.set(id,{id,events:[]});
    groups.get(id).events.push(e);
  }
  return [...groups.values()];
}
function episodeTitle(group){
  const name=state.episodeNames[group.id];
  if(name)return name;
  const first=group.events[0];
  const primary=ACTIVITY_LIBRARY.find(g=>g.actions.some(([id])=>first.actions.includes(id)));
  return primary?.title||"Intellectual work";
}
function clearLink(){
  pendingEpisode=null;$("linkContext").hidden=true;$("linkContextText").textContent="";
}
function beginLink(id){
  if(!$("editor").hidden&&!confirm("Discard the unfinished contribution?"))return;
  closeEditor();
  const g=episodeGroups().find(x=>x.id===id);if(!g)return;
  pendingEpisode=id;
  $("linkContextText").textContent="Adding to an existing episode: "+episodeTitle(g)+". Choose the next contributor below.";
  $("linkContext").hidden=false;$("linkContext").scrollIntoView({behavior:"smooth",block:"nearest"});
}
$("cancelLink").addEventListener("click",clearLink);

function followUp(e){
  if(!e)return "Think about the first meaningful step. It can be your own work, someone else's contribution, or a tool.";
  const has=(...ids)=>ids.some(id=>e.actions.includes(id));
  if(e.kind==="ai"&&has("T14","T15"))return "If relevant, who reviewed, changed, or ran the code next?";
  if(e.kind==="ai"&&has("D2","D3","D4"))return "If relevant, did you revise, discard, or build on the draft in a later step?";
  if(e.kind==="other"&&has("C1","C2","C3","E4"))return "If relevant, who acted on the feedback?";
  if(e.kind==="tool"&&has("T16","T17","T18","T22","T23"))return "If relevant, who reviewed the output or interpreted the results?";
  if(e.kind==="human"&&has("Q3","Q7","L3","S1"))return "If another person or tool helped develop this decision, you can record that contribution as a separate step.";
  return "Anything else happen after this? Add another contribution if there is one, or review your documented workflow.";
}
function markWorkflowChanged(){state.aiConfirmed=false;state.verify=state.verify||[];}
function renderEvents(){
  const box=$("workflow");box.replaceChildren();
  const groups=episodeGroups(),n=state.events.length;
  $("stepCount").textContent=n+" "+(n===1?"contribution":"contributions")+" · "+groups.length+" "+(groups.length===1?"episode":"episodes");
  if(!n)box.append(el("div","empty","No contributions recorded yet."));
  else{
    const timeline=el("div","timeline");
    function btn(label,aria,fn,disabled=false){
      const b=el("button","button secondary smallbtn",label);b.type="button";b.setAttribute("aria-label",aria);b.disabled=disabled;b.addEventListener("click",fn);return b;
    }
    groups.forEach((g,i)=>{
      const episode=el("section","episode"),head=el("div","episode-head");
      head.append(el("span","episode-title","Episode "+(i+1)+" · "+episodeTitle(g)));
      const groupControls=el("div","episode-controls");
      groupControls.append(btn("↑","Move episode "+(i+1)+" earlier",()=>moveEpisode(g.id,-1),i===0),
        btn("↓","Move episode "+(i+1)+" later",()=>moveEpisode(g.id,1),i===groups.length-1));
      head.append(groupControls);episode.append(head);
      if(g.events.length>1){
        const row=el("div","row"),input=el("input","episode-name");
        input.type="text";input.maxLength=100;input.placeholder="Optional name for this episode";input.value=state.episodeNames[g.id]||"";
        input.setAttribute("aria-label","Name for episode "+(i+1));
        input.addEventListener("change",()=>{
          const name=trim(input.value);if(name)state.episodeNames[g.id]=name;else delete state.episodeNames[g.id];
          head.children[0].textContent="Episode "+(i+1)+" · "+episodeTitle(g);
          $("previewText").textContent=makeStatement(true);
        });
        row.append(input);row.style.marginBottom="8px";episode.append(row);
      }
      g.events.forEach((e,j)=>{
        const card=el("div","event");card.append(el("div","count "+e.kind,g.events.length>1?String(j+1):"1"));
        const desc=el("div");
        desc.append(el("div","who",actor(e)+(e.kind==="ai"&&e.certainty==="unsure"?" · AI use uncertain":"")));
        desc.append(el("div","small muted",CONTRIBUTOR[e.kind]?.label||"Contribution"));
        if(e.role&&e.role!=="direct")desc.append(el("div","role-chip",ROLES[e.role]?.label||"Contribution"));
        const a=actionText(e);
        desc.append(el("p","summary",a.charAt(0).toUpperCase()+a.slice(1)+(e.detail?" — "+e.detail:"")));
        if(e.kind==="ai"&&e.outcomes.length)desc.append(el("p","summary",e.outcomes.map(id=>OUTCOMES[id].label).join(" · ")));
        card.append(desc);
        const controls=el("div","controls");
        if(g.events.length>1){
          controls.append(btn("↑","Move contribution "+(j+1)+" earlier in episode",()=>moveWithin(g.id,e.id,-1),j===0),
            btn("↓","Move contribution "+(j+1)+" later in episode",()=>moveWithin(g.id,e.id,1),j===g.events.length-1));
        }
        controls.append(btn("Edit","Edit contribution",()=>openEditor(e.kind,e.id)),
          btn("Duplicate","Duplicate contribution",()=>openEditor(e.kind,null,e)),
          btn("Remove","Remove contribution",()=>{
            if(editing===e.id)closeEditor();
            state.events=state.events.filter(x=>x.id!==e.id);
            if(!episodeGroups().some(x=>x.id===g.id)){delete state.episodeNames[g.id];if(pendingEpisode===g.id)clearLink();}
            markWorkflowChanged();renderEvents();
          }));
        card.append(controls);episode.append(card);
      });
      const link=btn("+ Add linked contribution","Add another contributor to episode "+(i+1),()=>beginLink(g.id));link.className+=" episode-link";episode.append(link);
      timeline.append(episode);
    });
    box.append(timeline);
  }
  $("contextPrompt").textContent=followUp(state.events[n-1]);$("contextPrompt").hidden=false;
  $("livePreview").hidden=!n;$("previewText").textContent=n?makeStatement(true):"";
}
function moveEpisode(id,delta){
  const groups=episodeGroups(),i=groups.findIndex(g=>g.id===id),j=i+delta;
  if(i<0||j<0||j>=groups.length)return;
  [groups[i],groups[j]]=[groups[j],groups[i]];
  state.events=groups.flatMap(g=>g.events);markWorkflowChanged();renderEvents();
}
function moveWithin(id,eventId,delta){
  const groups=episodeGroups(),g=groups.find(x=>x.id===id);if(!g)return;
  const i=g.events.findIndex(e=>e.id===eventId),j=i+delta;if(i<0||j<0||j>=g.events.length)return;
  [g.events[i],g.events[j]]=[g.events[j],g.events[i]];
  state.events=groups.flatMap(g=>g.events);markWorkflowChanged();renderEvents();
}
function closeEditor(){
  $("editor").hidden=true;editing=null;draftKind=null;duplicateSource=null;draftEpisode=null;editorPhase="";error("errorEditor");
}

function renderProductOptions(kind){
  const select=$("productSelect");select.replaceChildren();
  function option(value,text){const o=el("option","",text);o.value=value;select.append(o);}
  option("","Choose a product");
  for(const p of Object.keys(productsFor(kind)))option(p,p);
  option("Other","Other product or feature");
  select.value="";
}
function fillProduct(e){
  $("productSelect").value=Object.hasOwn(productsFor(draftKind),e.product)?e.product:"Other";
  $("productName").value=e.product||"";$("provider").value=e.provider||"";
  $("model").value=e.model||"";$("certainty").value=e.certainty||"yes";
}
function renderRecent(){
  const rec=$("recentButtons");rec.replaceChildren();
  const seen=new Set(),recent=state.events.filter(e=>e.kind===draftKind&&isProduct(e.kind)).reverse().filter(e=>{
    const key=e.product+"|"+e.provider;if(seen.has(key))return false;seen.add(key);return true;
  }).slice(0,5);
  $("recentProducts").hidden=!recent.length;
  recent.forEach(e=>{const b=el("button","button secondary smallbtn",e.product);b.type="button";b.addEventListener("click",()=>fillProduct(e));rec.append(b);});
}
$("productSelect").addEventListener("change",()=>{
  const name=$("productSelect").value,provider=productsFor(draftKind)[name];
  $("productName").value=provider?name:"";$("provider").value=provider||"";$("model").value="";
});
function renderActions(selected=[]){
  showAllAreas=false;areaNodes.clear();actionLabels.clear();const box=$("activityGroups");box.replaceChildren();
  // Suggested areas are placed first; remaining areas stay available with one click.
  const order=unique([...suggestedAreas(),...ACTIVITY_LIBRARY.map(g=>g.id)]);
  for(const id of order){
    const group=AREAS[id],d=el("details","activity-group"),s=el("summary"),count=el("span","selected-count");
    s.append(el("span","",group.title),count);const items=el("div","checklist");
    function update(){const n=items.querySelectorAll('[name=specific]:checked').length;count.textContent=n?n+" selected":"";updateActivityCount();}
    for(const [action,label] of group.actions){
      const c=checkbox("specific",action,label,selected.includes(action));c.querySelector("input").addEventListener("change",update);actionLabels.set(action,c.querySelector("span"));items.append(c);
    }
    d.append(s,items);box.append(d);areaNodes.set(id,d);
    const n=items.querySelectorAll('[name=specific]:checked').length;count.textContent=n?n+" selected":"";
    d.open=n>0;
  }
  updateAreaVisibility();updateParticipation();
}
function updateParticipation(){
  const role=ROLES[$("participation").value]||ROLES.direct;
  const direct=role.id==="direct";
  $("specificLabel").textContent=direct?(draftKind==="human"?"What did you do?":draftKind==="other"?"What did this person do?":draftKind==="ai"?"What did the agent do?":"What did the tool do?"):"Which parts of the work did this contribution concern?";
  $("roleHint").textContent=direct?"Use this for actions the contributor performed. This does not imply exclusive ownership.":"Choose the topics involved. This describes the kind of input, without implying the contributor performed the work.";
  for(const [id,node] of actionLabels)node.textContent=direct?ACTIONS[id]:ACTION_TOPICS[id]||ACTIONS[id];
  updateActivityCount();
}
function updateActivityCount(){
  const n=selectedValues("specific").length,direct=$("participation").value==="direct";
  const noun=direct?"action":"topic";
  $("activityCount").textContent=n?n+" "+noun+(n===1?"":"s")+" selected":"Choose at least one "+noun+".";
}
function updateAreaVisibility(){
  const suggested=suggestedAreas(),selected=new Set(selectedValues("specific"));
  for(const [id,node] of areaNodes){
    const containsSelection=AREAS[id].actions.some(([a])=>selected.has(a));
    node.hidden=!showAllAreas&&!suggested.includes(id)&&!containsSelection;
  }
  $("toggleAreas").textContent=showAllAreas?"Show suggested areas":"Show all areas";
  $("toggleAreas").setAttribute("aria-expanded",String(showAllAreas));
  $("areaMode").textContent=showAllAreas?"All activity areas":"Suggested and selected areas";
}
$("toggleAreas").addEventListener("click",()=>{showAllAreas=!showAllAreas;updateAreaVisibility();});
function phases(){return draftKind==="human"?["activities","details"]:["identity","activities","details"];}
function setEditorPhase(phase){
  editorPhase=phase;
  $("editorIdentity").hidden=phase!=="identity";$("editorActivities").hidden=phase!=="activities";$("editorDetails").hidden=phase!=="details";
  const list=phases(),i=list.indexOf(phase);
  $("editorPhase").textContent=(i+1)+" of "+list.length+" · "+({identity:"Contributor",activities:"Activities",details:"Context"}[phase]);
  $("editorBack").hidden=i<1;$("editorNext").hidden=phase==="details";$("saveEvent").hidden=phase!=="details";
  if(phase==="details"){
    const a=selectedValues("specific");
    $("contributionSummary").textContent=a.length?"Contribution: "+endPunc(actionText({kind:draftKind,actions:a,role:$("participation").value})):"";
  }
  error("errorEditor");$("editorTitle").focus({preventScroll:true});
}
function openEditor(kind,id=null,dup=null){
  if(!$("editor").hidden&&!confirm("Discard the unfinished contribution?"))return;
  draftKind=kind;editing=id;duplicateSource=dup?.id||null;const e=id?byId(id):dup;
  const sameEpisode=e&&(e.episodeId||e.id);
  const grouped=dup&&episodeGroups().some(g=>g.id===sameEpisode&&g.events.length>1);
  draftEpisode=id||grouped?sameEpisode:(dup?uid():(pendingEpisode||uid()));
  clearLink();
  $("editorTitle").textContent=(id?"Edit · ":dup?"Duplicate · ":"Add · ")+CONTRIBUTOR[kind].label;
  $("productFields").hidden=!isProduct(kind);$("otherFields").hidden=kind!=="other";
  $("certaintyField").hidden=kind!=="ai";$("toolHelp").hidden=kind!=="tool";$("dispositionWrap").hidden=kind!=="ai";
  $("participation").value=e?.role||"direct";
  $("otherName").value=e?.otherName||"";$("detail").value=e?.detail||"";
  $("productName").value="";$("provider").value="";$("model").value="";$("certainty").value="yes";
  if(isProduct(kind)){renderProductOptions(kind);if(e)fillProduct(e);renderRecent();}
  restoreChecks("outcome",e?.outcomes||[]);renderActions(e?.actions||[]);
  $("editor").hidden=false;setEditorPhase(phases()[0]);$("editor").scrollIntoView({behavior:"smooth",block:"nearest"});
}
const validateIdentity=()=>{
  if(isProduct(draftKind)&&(!trim($("productName").value)||!trim($("provider").value)))return "Enter the product or feature and its developer/provider. Use “unknown” if needed.";
  if(draftKind==="other"&&!trim($("otherName").value))return "Describe who contributed. Their role is sufficient.";
  return "";
};
function validateActivities(){return selectedValues("specific").length?"":"Select at least one action or topic. Open a suggested area or show all areas.";}
$("editorNext").addEventListener("click",()=>{
  const validation=editorPhase==="identity"?validateIdentity():validateActivities();
  if(validation)return error("errorEditor",validation);
  const list=phases();setEditorPhase(list[list.indexOf(editorPhase)+1]);
});
$("editorBack").addEventListener("click",()=>{const list=phases();setEditorPhase(list[list.indexOf(editorPhase)-1]);});
$("cancelEditor").addEventListener("click",()=>{closeEditor();clearLink();});
$("addHuman").addEventListener("click",()=>openEditor("human"));
$("addOther").addEventListener("click",()=>openEditor("other"));
$("addAI").addEventListener("click",()=>openEditor("ai"));
$("addTool").addEventListener("click",()=>openEditor("tool"));
$("saveEvent").addEventListener("click",()=>{
  const identityError=validateIdentity(),actionError=validateActivities();
  if(identityError){setEditorPhase("identity");return error("errorEditor",identityError);}
  if(actionError){setEditorPhase("activities");return error("errorEditor",actionError);}
  const actions=selectedValues("specific"),detail=trim($("detail").value),outcomes=selectedValues("outcome");
  if(actions.includes("O1")&&!detail)return error("errorEditor","Describe the other work in the context box.");
  if(draftKind==="ai"&&!outcomes.length)return error("errorEditor","Select what happened to the agent's results.");
  const e={id:editing||uid(),episodeId:draftEpisode,kind:draftKind,role:$("participation").value||"direct",actions,detail,
    product:isProduct(draftKind)?trim($("productName").value):"",
    provider:isProduct(draftKind)?trim($("provider").value):"",
    model:isProduct(draftKind)?trim($("model").value):"",
    certainty:draftKind==="ai"?$("certainty").value:"",
    outcomes:draftKind==="ai"?outcomes:[],
    otherName:draftKind==="other"?trim($("otherName").value):""};
  if(editing)state.events=state.events.map(x=>x.id===editing?e:x);
  else if(duplicateSource){
    const i=state.events.findIndex(x=>x.id===duplicateSource);state.events.splice(i<0?state.events.length:i+1,0,e);
  }else{
    const last=state.events.findLastIndex(x=>(x.episodeId||x.id)===e.episodeId);
    if(last>=0)state.events.splice(last+1,0,e);else state.events.push(e);
  }
  state.contributors=unique([...state.contributors,e.kind]);
  markWorkflowChanged();closeEditor();renderEvents();renderContributorButtons();error("error3");
  $("addHuman").focus({preventScroll:true});
});
$("next3").addEventListener("click",()=>{
  if(!$("editor").hidden)return error("error3","Save or cancel the open contribution first.");
  if(!state.events.some(e=>e.kind==="human"))return error("error3","Record at least one contribution that describes your own work.");
  error("error3");show(4);
});

// Verify: recommendations derive from the actual activities, not the project preset.
function relevantChecks(){
  const ids=new Set(state.events.flatMap(e=>e.actions));
  const groups=ACTIVITY_LIBRARY.filter(g=>g.actions.some(([id])=>ids.has(id))).map(g=>g.id);
  const defaults=["V10",...groups.flatMap(id=>VERIFICATION_AREAS[id]||[])];
  if(state.events.some(e=>e.kind==="ai"))defaults.push("V8");
  return unique(defaults);
}
function renderChecks(){
  checkNodes.clear();const box=$("verifyChoices");box.replaceChildren();
  const suggested=new Set(relevantChecks()),order=[...VERIFICATION_LIBRARY.filter(([id])=>suggested.has(id)),...VERIFICATION_LIBRARY.filter(([id])=>!suggested.has(id))];
  for(const [id,label] of order){const c=checkbox("verify",id,label,state.verify.includes(id));box.append(c);checkNodes.set(id,c);}
  updateCheckVisibility();
}
function updateCheckVisibility(){
  const suggested=new Set(relevantChecks());
  for(const [id,node] of checkNodes)node.hidden=!showAllChecks&&!suggested.has(id)&&!node.querySelector("input").checked;
  $("toggleChecks").textContent=showAllChecks?"Show suggested checks":"Show all checks";
  $("toggleChecks").setAttribute("aria-expanded",String(showAllChecks));
  $("verifyMode").textContent=showAllChecks?"All checks":"Suggested and selected checks";
}
$("toggleChecks").addEventListener("click",()=>{showAllChecks=!showAllChecks;updateCheckVisibility();});
function captureVerify(){
  state.verify=selectedValues("verify");state.verifyDetail=trim($("verifyDetail").value);state.unfinished=$("unfinished").checked;state.aiConfirmed=$("confirmAI").checked;
}
$("next4").addEventListener("click",()=>{
  captureVerify();
  if(!state.aiConfirmed)return error("error4","Confirm the AI-use summary, or go back and add or edit a contribution.");
  show(5);
});
document.querySelectorAll("[data-back]").forEach(b=>b.addEventListener("click",()=>{
  if(active===2)state.contributors=unique(["human",...selectedValues("contributor")]);
  if(active===4)captureVerify();
  if(active===3&&!$("editor").hidden&&!confirm("Discard the unfinished contribution?"))return;
  if(active===5&&$("output").value!==makeStatement(false)&&!confirm("Returning will regenerate the statement. Discard your manual edits?"))return;
  show(Number(b.dataset.back));
}));

// Disclosure: retain explicit AI status, distinguish agents from ordinary tools, and preserve chronology.
function productName(e){
  return e.product+" — "+(e.provider.toLowerCase()==="unknown"?"provider unknown":e.provider)+(e.model?" (model/version: "+e.model+")":"");
}
function aiDescription(preview=false){
  const ai=state.events.filter(e=>e.kind==="ai"),confirmed=ai.some(e=>e.certainty==="yes"),uncertain=ai.some(e=>e.certainty==="unsure");
  if(confirmed&&uncertain)return "I used generative AI in preparing this work. I also used features whose use of generative AI I could not confirm.";
  if(confirmed)return "I used generative AI in preparing this work.";
  if(uncertain)return "I used one or more features that may involve generative AI; I could not confirm whether they did.";
  return preview?"No generative AI use recorded so far.":"I did not use generative AI in preparing this work.";
}
function softwareReference(){
  return APP_INFO.author+" ("+APP_INFO.year+"). "+APP_INFO.title+" (Version "+APP_INFO.version+") [Computer software]. "+APP_INFO.url;
}
function makeStatement(preview=false){
  const ai=state.events.filter(e=>e.kind==="ai"),confirmed=ai.filter(e=>e.certainty==="yes"),uncertain=ai.filter(e=>e.certainty==="unsure"),tools=state.events.filter(e=>e.kind==="tool");
  const lines=["SCHOLARLY LABOR AND AUTHORSHIP DISCLOSURE","","AI use: "+aiDescription(preview)];
  if(confirmed.length)lines.push("Generative agents and developers/providers: "+unique(confirmed.map(productName)).join("; ")+".");
  if(uncertain.length)lines.push("Features with uncertain AI use and developers/providers: "+unique(uncertain.map(productName)).join("; ")+".");
  if(tools.length)lines.push("Non-generative tools and developers/providers: "+unique(tools.map(productName)).join("; ")+".");
  lines.push("","Workflow and contributions:");
  function contributionText(e){
    let text;
    if(e.kind==="human")text="I "+actionText(e);
    else if(e.kind==="other")text="A person contributing to the work ("+e.otherName+") "+actionText(e);
    else {
      const provider=e.provider.toLowerCase()==="unknown"?"provider unknown":"developed/provided by "+e.provider;
      text=e.product+" ("+provider+(e.kind==="ai"&&e.certainty==="unsure"?"; use of generative AI uncertain":e.kind==="tool"?"; non-generative use":"")+") "+actionText(e);
    }
    text=endPunc(text);
    if(e.detail)text+=" Scope/context: "+endPunc(e.detail);
    if(e.kind==="ai"&&e.outcomes.length)text+=" "+e.outcomes.map(id=>OUTCOMES[id].sentence).join(" ");
    return text;
  }
  episodeGroups().forEach((g,i)=>{
    if(g.events.length===1){lines.push((i+1)+". "+contributionText(g.events[0]));return;}
    lines.push((i+1)+". "+episodeTitle(g)+" — linked contributions:");
    g.events.forEach((e,j)=>lines.push("   "+(j+1)+") "+contributionText(e)));
  });
  if(!preview){
    const checks=VERIFICATION_LIBRARY.filter(([id])=>state.verify.includes(id)).map(([,label])=>lowerFirst(label));
    let verification=checks.length?"I "+joinList(checks)+".":"No specific personal verification steps are documented in this statement.";
    if(state.verifyDetail)verification+=" "+endPunc(state.verifyDetail);
    if(state.unfinished)verification+=" I still need to check some parts of my work.";
    lines.push("","Verification: "+verification);
  }
  // Always disclose the assembly tool, even for an otherwise AI-free workflow.
  lines.push("","Disclosure preparation: I used "+APP_INFO.name+" (a non-generative, browser-based application) to assemble this statement from my own entries ("+APP_INFO.citation+"). The application does not independently verify the accuracy of the information I entered.","","Reference: "+softwareReference());
  return lines.join("\n");
}
function evidenceSuggestions(){
  const ids=new Set(state.events.flatMap(e=>e.actions)),groups=ACTIVITY_LIBRARY.filter(g=>g.actions.some(([id])=>ids.has(id)));
  const ideas=groups.map(g=>g.evidence[0]);
  if(state.events.some(e=>e.kind==="ai"))ideas.unshift("Relevant portions of inputs, outputs, or editing suggestions. Avoid sharing confidential material.");
  if(state.events.some(e=>e.kind==="tool"))ideas.push("Relevant tool settings, scripts, logs, or output, with private details removed.");
  if(state.events.some(e=>e.kind==="other"))ideas.push("Notes about help or feedback from another person.");
  if(state.verify.length)ideas.push("A record of a check you personally made.");
  const extra=groups.flatMap(g=>g.evidence.slice(1));
  if(state.events.some(e=>e.kind==="ai"&&e.outcomes.includes("U4")))extra.push("A note or selected excerpt showing why you chose not to use an AI result.");
  return unique([...ideas,...extra]);
}
function renderEvidence(){
  const all=evidenceSuggestions(),main=$("evidenceList"),more=$("evidenceMore");
  main.replaceChildren();more.replaceChildren();
  all.slice(0,6).forEach(t=>main.append(el("li","",t)));all.slice(6).forEach(t=>more.append(el("li","",t)));
  $("moreEvidence").hidden=all.length<=6;$("moreEvidence").open=false;
}
$("copy").addEventListener("click",async()=>{
  if(state.demo)return;
  try{await navigator.clipboard.writeText($("output").value);$("status").textContent="Statement copied. Paste it wherever you need to share it.";}
  catch{
    $("output").focus();$("output").select();
    try{$("status").textContent=document.execCommand("copy")?"Statement copied.":"Statement selected. Use your device's copy command.";}
    catch{$("status").textContent="Statement selected. Use your device's copy command.";}
  }
});
$("download").addEventListener("click",()=>{
  if(state.demo)return;
  const url=URL.createObjectURL(new Blob([$("output").value],{type:"text/plain;charset=utf-8"}));
  const a=el("a");a.href=url;a.download="Scholarly_Labor_Disclosure.txt";document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1000);$("status").textContent="Text file prepared for download.";
});
function reset(){state=newState();["error1","error3","error4"].forEach(id=>error(id));closeEditor();clearLink();show(1);}
$("reset").addEventListener("click",()=>{if(confirm("Clear this workflow and start again? Unsaved entries will be lost."))reset();});
$("exitDemo").addEventListener("click",reset);

// Fictional cases: use the same workflow and category logic as the actual builder.
function exampleStep(kind,actions,detail="",product="",provider="",outcomes=[],certainty="yes",otherName="",role="direct",episodeId=""){
  const id=uid();return {id,episodeId:episodeId||id,role,kind,actions,detail,product,provider,outcomes,certainty:kind==="ai"?certainty:"",otherName,model:""};
}
const examples={
  independent:{projects:["writing"],events:[
    exampleStep("human",["P2","F3","F5","R1","R2","A8","D2","E2","E3"],"I selected two articles, then drafted and revised my response.")
  ],verify:["V1","V4","V5","V10"]},
  empirical:{projects:["empirical"],episodeNames:{"design-demo":"Refining the study design"},events:[
    exampleStep("human",["Q5","Q7","L1","L4"],"I selected the question and defined the constructs."),
    exampleStep("human",["S1"],"I selected the initial design.","","",[],"yes","","direct","design-demo"),
    exampleStep("other",["S1","S14"],"A colleague suggested a design that would better test the theory and reduce bias.","","",[],"yes","Research colleague","suggest","design-demo"),
    exampleStep("human",["S1","S3","S4"],"I evaluated those suggestions and decided on a revised design and sampling approach.","","",[],"yes","","decide","design-demo"),
    exampleStep("human",["T4","T7"],"I organized the data and decided how to handle missing values."),
    exampleStep("ai",["T15"],"I requested example R code and adapted it.","ChatGPT","OpenAI",["U2"]),
    exampleStep("tool",["T16","T18"],"I executed the analysis using the revised code.","R","R Core Team"),
    exampleStep("human",["T19","T21","D2"],"I reviewed assumptions, interpreted results, and drafted the report."),
    exampleStep("tool",["E13","E14"],"The reference manager formatted references.","Zotero","Corporation for Digital Scholarship")
  ],verify:["V11","V12","V14","V15","V16","V17","V18","V19"]},
  statistics:{projects:["statistics"],events:[
    exampleStep("human",["T4","T7","T13"],"I organized data, handled missing values, and chose a statistical test."),
    exampleStep("tool",["T16","T18","T22"],"I ran the test and generated the results table.","JASP","JASP Team"),
    exampleStep("human",["T19","T21"],"I checked assumptions and interpreted the result.")
  ],verify:["V11","V12","V15"]},
  layered:{projects:["theory","writing"],events:[
    exampleStep("ai",["D2"],"Opening attempt.","Gemini","Google",["U4"]),
    exampleStep("human",["A8","D2"],"Developed a new response independently."),
    exampleStep("ai",["A8","A3"],"Critical feedback on my interpretation.","ChatGPT","OpenAI",["U3","U5"],"yes","","feedback"),
    exampleStep("ai",["E1","E2","E3"],"Copy-editing with features whose generative function was unclear.","Grammarly","Grammarly",["U1","U2"],"unsure"),
    exampleStep("human",["E6","E8","C11"],"Completed final revisions.")
  ],verify:["V1","V4","V5","V6","V7","V10"]},
  media:{projects:["media"],events:[
    exampleStep("human",["P7","F5","R1","A7"],"Chose a multimedia exhibit topic."),
    exampleStep("ai",["M2"],"Generated illustrations, not photographs of real observations.","Adobe Firefly","Adobe",["U2"]),
    exampleStep("ai",["D4"],"Drafted narration from notes.","ChatGPT","OpenAI",["U2"]),
    exampleStep("human",["M11","M12"],"Edited and assembled the final video.")
  ],verify:["V1","V4","V8","V9","V10"]}
};
document.querySelectorAll("[data-demo]").forEach(b=>b.addEventListener("click",()=>{
  state={...newState(),...JSON.parse(JSON.stringify(examples[b.dataset.demo])),demo:true};
  state.contributors=unique(state.events.map(e=>e.kind));show(3);
}));
show(1);
