/* Guided daily study. Every original and guide question is assigned exactly once. */
const sectionIntuition={
1:"Your interviewer wants a coherent career story, not a list of résumé bullets. Connect what first interested you, the experiences that tested it, and why this particular job is the next logical step.",
2:"Use real examples: explain the team's challenge, your personal contribution, the measurable outcome and what you learned. Avoid letting the team’s work stand in for your own.",
3:"Choose strengths backed up by evidence, and a genuine weakness you’re actively improving. Be specific, brief, and consistent with your actual experience.",
4:"Explain a setback honestly. Own your decisions, show what you changed afterward, and describe a concrete lesson rather than pretending the failure was a success.",
5:"Be honest about your recruiting choices. Show that you've researched the role, understand the process and can explain a consistent set of priorities.",
6:"Be ready to explain every detail on your résumé: what you did personally, how you did it, and what resulted. Never invent numbers or experience.",
7:"Banks advise clients on strategic transactions and raise financing. Understand what different industry, product and capital markets teams do.",
8:"Connect the firm's particular work and culture to your own interests. Support your answer using specific evidence, not prestige or generic praise.",
9:"When a question is unexpected, pause and reason clearly. The objective is to show judgment, curiosity and communication, not memorize a perfect script.",
10:"For any transaction, know the buyer, seller, rationale, deal terms, valuation, financing, process and major risks. Separate facts from assumptions and be honest about your involvement.",
11:"Finance links cash flow, timing, risk and value. Future cash is discounted because capital has an opportunity cost; distinguish the value of an asset from its accounting cost.",
12:"The income statement records performance, the balance sheet records resources and claims, and the cash-flow statement explains changes in cash. Trace how a transaction moves through them.",
13:"Start with net income, then reconcile cash flow, then balance assets against liabilities and equity. State the tax assumptions, timing and whether the transaction is cash or noncash.",
14:"Enterprise value is the value of the operating business to capital providers; equity value belongs to common shareholders. Match valuation numerators to the claims the denominator represents.",
15:"Start with current diluted share value and use the EV bridge. Think separately about funding transactions, operating changes and nonoperating assets. Be explicit about assumptions.",
16:"Trading comps, transaction comps, DCF and LBO analysis answer different valuation questions. Compare methods by assumptions, actual price evidence and cash-flow drivers.",
17:"Match EV to pre-financing operating metrics and equity value to shareholder metrics. Growth, profitability, reinvestment and risk explain why apparently similar companies trade differently.",
18:"A DCF projects operating free cash flow, discounts it, estimates terminal value and bridges enterprise to equity value. Focus on the assumptions driving each component.",
19:"WACC reflects the cost of debt and equity using market-value financing weights. Match the discount rate to the cash flows, currency, risk and timing.",
20:"M&A combines businesses and financing decisions. Deal rationale, consideration, synergies, purchase accounting and financing affect pro forma results and risk.",
21:"Accretion compares combined EPS with standalone buyer EPS. Build combined net income and diluted shares, account for financing and purchase adjustments, then compare.",
22:"LBO returns depend on entry price, leverage, cash generation, exit value and the timing of distributions. Debt amplifies both gains and losses.",
23:"Lay out sources and uses, forecast debt repayment, calculate exit enterprise value and subtract remaining net debt. Convert sponsor proceeds to MOIC and IRR.",
24:"Consumer businesses differ by discretionary versus essential demand, channel mix, pricing power, margin and working capital. Use operating drivers that suit the model.",
25:"Debt markets focus on debt capacity, interest coverage, yield, maturity, covenants and refinancing. Compare how leveraged loans and bonds fund companies.",
26:"Distress involves liquidity, capital structure and recoveries. Analyze claims by priority, enterprise value, financing alternatives and reorganization assumptions.",
27:"Equity capital markets help companies issue shares. Consider dilution, pricing, transaction size, investor demand, offering structure and market conditions.",
28:"Banks and insurers use financing as part of their operating model, making capital adequacy, credit quality, returns on equity and book value especially important.",
29:"Sponsors are financial investors focused on acquisition price, leverage, operational cash flows, ownership structure and realized returns.",
30:"Healthcare valuation depends on the business: providers, devices, pharmaceuticals and biotech have different reimbursement, development timelines, regulatory and revenue risks.",
31:"Industrials are influenced by orders, backlog, utilization, cost structure and economic cycles. Compare normalized profitability rather than one unusually good or bad year.",
32:"Mining valuation depends on reserves, grades, production, commodity prices, operating costs and long-term capital spending. Asset-level cash flow and NAV often matter.",
33:"Oil and gas companies differ across upstream, midstream and downstream. Volumes, reserves, commodity exposure, decline rates and capex are important drivers.",
34:"Utilities and power businesses differ by regulation, generation mix, contracted vs merchant revenue, fuel costs and investment requirements.",
35:"Secondaries transactions buy or sell existing private-market interests. NAV, discount/premium, remaining commitments, cash-flow timing and fund quality matter.",
36:"Private companies lack observable public share prices and may have different reporting quality, ownership concentration and liquidity. Account for company-specific risk and normalize financials.",
37:"Project finance typically relies on a specific project’s cash flows, assets and contracts. Analyze debt service coverage, construction and operational risks, and the financing structure.",
38:"Property valuation centers on net operating income, cap rates, occupancy, lease terms, capital spending and potential sale proceeds.",
39:"REIT analysis often uses FFO, AFFO, NAV, property type, occupancy, leases and financing. Understand distributions and why real-estate D&A can make net income misleading.",
40:"Renewable energy valuation depends on generation, project financing, power purchase agreements, resource availability, capex, operating costs and relevant incentives.",
41:"Technology, media and telecom vary by subscription, advertising, semiconductor, network or content economics. Choose metrics that reflect monetization, growth, margins and capital intensity."
};
const dailyCourse=[];
const byId=Object.fromEntries(qs.map(q=>[q.id,q]));
for(let g=0;g<10;g++){
  for(const l of lessons.filter(l=>l.g===g)){
    dailyCourse.push({kind:'lesson',title:l.title,group:g,lesson:l.id,ids:originalQs.filter(q=>q.lesson===l.id).map(q=>q.id),minutes:15});
  }
  for(const s of fullGuide.filter(s=>s.group===g&&s.questions.length)){
    const chunks=[];for(let i=0;i<s.questions.length;i+=5)chunks.push(s.questions.slice(i,i+5));
    chunks.forEach((chunk,j)=>dailyCourse.push({kind:'guide',title:s.title+(chunks.length>1?' · Part '+(j+1):''),group:g,section:s.id,ids:chunk.map(q=>'guide-'+s.id+'-'+q.n),minutes:chunk.length>=4?25:20}));
  }
}
const assignedIds=dailyCourse.flatMap(d=>d.ids);
if(assignedIds.length!==qs.length||new Set(assignedIds).size!==qs.length)throw new Error('Daily course assignment mismatch');
const dailyStore=load('daily-v1',{completed:[],session:null,lastDate:null});
let dailyState={completed:Array.isArray(dailyStore.completed)?dailyStore.completed:[],session:dailyStore.session||null,lastDate:dailyStore.lastDate||null};
let dayStage='overview', dayReveal=false;
const localDay=()=>{let d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const storeDaily=()=>save('daily-v1',dailyState);
const dayIndex=()=>Math.min(dailyState.completed.length,dailyCourse.length);
function completedDayIds(){return new Set(dailyCourse.slice(0,dayIndex()).flatMap(d=>d.ids))}
function dailyReviewIds(){let seen=completedDayIds();return qs.filter(q=>seen.has(q.id)&&ratings[q.id]&&ratings[q.id].grade<2&&ratings[q.id].due<=Date.now()).sort((a,b)=>ratings[a.id].due-ratings[b.id].due).slice(0,2).map(q=>q.id)}
function getDaySession(){let idx=dayIndex();if(!dailyState.session||dailyState.session.day!==idx){dailyState.session={day:idx,stage:'overview',index:0,answers:{},ids:[...dailyReviewIds(),...dailyCourse[idx].ids],typed:{}};storeDaily()}return dailyState.session}
function dailyHeading(title){page='today';document.body.classList.add('daily-mode');set(title);document.body.classList.add('daily-mode')}
function dailyHeader(idx,sub=''){
  let d=dailyCourse[idx];return '<div class="daily-headerline"><div><div class="eyebrow">Day '+(idx+1)+'</div><div class="daily-track-label">'+escape(groups[d.group][0])+'</div></div><div class="daily-counter">'+dailyState.completed.length+' '+(dailyState.completed.length===1?'day':'days')+' complete</div></div>'+bar(pct(dailyState.completed.length,dailyCourse.length))+(sub?'<p class="small">'+sub+'</p>':'')
}
function dailySteps(stage){return '<div class="daily-steps">'+[['learn','Learn'],['practice','Practice'],['finish','Finish']].map(([key,t],i)=>'<div class="daily-step '+(stage===key?'selected':(['learn','practice','finish'].indexOf(stage)>i?'past':''))+'"><span>'+(['learn','practice','finish'].indexOf(stage)>i?'✓':i+1)+'</span>'+t+'</div>').join('')+'</div>'}
function dailyToday(resume=false){
  dailyHeading('Today');
  const idx=dayIndex();
  if(idx>=dailyCourse.length){app.innerHTML='<div class="daily-wrap"><section class="daily-finish"><div class="daily-check">✓</div><h1>Course complete!</h1><p>You’ve finished every assigned lesson and every question. Use the review library to keep improving.</p>'+btn('Open review questions','go(\'flash\')','primary')+'</section></div>';return}
  if(!resume&&dailyState.lastDate===localDay()&&!dailyState.session){dailyFinishView();return}
  const d=dailyCourse[idx], s=getDaySession();dayStage=s.stage||'overview';dayReveal=false;
  if(dayStage==='learn')return dailyLearn();
  if(dayStage==='practice')return dailyPractice();
  if(dayStage==='finish')return dailyComplete();
  app.innerHTML='<div class="daily-wrap">'+dailyHeader(idx)+'<section id="dailyBriefing" class="briefing-card"></section><section class="daily-welcome"><div class="daily-hero-line"><span class="daily-day">TODAY’S LESSON</span><span>'+d.minutes+' min</span></div><h1>'+escape(d.title)+'</h1><p>'+ (idx===0?'Start with the basics. No prior finance knowledge needed.':d.kind==='lesson'?'Learn the concept step by step, then test yourself.':'Build confidence with real interview questions from the guide.')+'</p></section><section class="daily-task"><div class="daily-task-row"><span class="task-icon">1</span><div><h3>Learn the concept</h3><p>Understand the idea and why it matters.</p></div></div><div class="daily-task-row"><span class="task-icon">2</span><div><h3>Practice out loud</h3><p>'+d.ids.length+' new questions'+(s.ids.length>d.ids.length?' + '+(s.ids.length-d.ids.length)+' review':'')+'. Try before revealing the answer.</p></div></div>'+(pendingDailyModel()?'<div class="daily-task-row"><span class="task-icon">3</span><div><h3>Build a model</h3><p>'+escape(pendingDailyModel().title)+' · guided spreadsheet with checks.</p></div></div>':'')+'<div class="daily-task-row"><span class="task-icon">'+(pendingDailyModel()?'4':'3')+'</span><div><h3>Finish today</h3><p>Save your progress and move on tomorrow.</p></div></div><button class="daily-primary" onclick="dailyStart()">Start today’s lesson</button></section><p class="daily-footnote">One day at a time. You don’t need to choose what to study.</p></div>';renderBriefing();refreshBriefing()
}
function dailyStart(){let s=getDaySession();s.stage='learn';storeDaily();dailyLearn()}
function dailyLearn(){
  const idx=dayIndex(),d=dailyCourse[idx],s=getDaySession();dailyHeading(d.title);s.stage='learn';storeDaily();
  let content='';
  if(d.kind==='lesson'){
    let l=lessons[d.lesson];content='<p class="daily-body">'+escape(l.body)+'</p><div class="daily-formula"><div class="eyebrow">Remember this</div><p>'+escape(l.formula)+'</p></div><div class="daily-example"><h3>Worked example</h3><p>'+escape(l.example)+'</p></div>';
  }else{
    let sec=fullGuide[d.section];content='<p class="daily-body">'+escape(sectionIntuition[d.section]||sec.intro)+'</p><div class="daily-example"><h3>Today’s focus</h3><p>Practice '+d.ids.length+' questions from this section. Try each one before seeing the original answer. If you miss it, mark it for review.</p><p class="small">Questions '+byId[d.ids[0]].n+'–'+byId[d.ids[d.ids.length-1]].n+' · '+sourcePdf(byId[d.ids[0]].page,'Read the original guide section')+'</p></div>';
  }
  app.innerHTML='<div class="daily-wrap">'+dailyHeader(idx)+dailySteps('learn')+'<section class="daily-panel"><div class="eyebrow">Part 1 · Learn</div><h1>'+escape(d.title)+'</h1>'+content+'<button class="daily-primary" onclick="dailyBeginPractice()">I understand — practice</button><button class="daily-secondary" onclick="dailyBackOverview()">Back to today</button></section></div>'
}
function dailyBackOverview(){let s=getDaySession();s.stage='overview';storeDaily();dailyToday(true)}
function dailyBeginPractice(){let s=getDaySession();s.stage='practice';storeDaily();dayReveal=false;dailyPractice()}
function dailyPractice(){
  let idx=dayIndex(),d=dailyCourse[idx],s=getDaySession();
  if(s.index>=s.ids.length){s.stage='finish';storeDaily();return dailyComplete()}
  dailyHeading(d.title);s.stage='practice';storeDaily();let q=byId[s.ids[s.index]],review=!d.ids.includes(q.id);
  app.innerHTML='<div class="daily-wrap">'+dailyHeader(idx)+dailySteps('practice')+'<section class="daily-panel"><div class="row between"><span class="eyebrow">'+(review?'Quick review':'Part 2 · Practice')+'</span><span class="daily-counter">Question '+(s.index+1)+' / '+s.ids.length+'</span></div>'+bar(pct(s.index,s.ids.length))+'<h2 class="daily-question">'+escape(q.q)+'</h2><p class="sub">Try to answer out loud or write a quick explanation.</p><textarea class="notes daily-response" id="dayAnswer" placeholder="Optional — write your own answer first" oninput="dailyTyped(this.value)">'+escape(s.typed[q.id]||'')+'</textarea>'+(dayReveal?'<div class="daily-answer"><div class="eyebrow">Compare your answer</div><div class="guide-answer">'+answerHTML(q)+'</div></div><p class="small">Did you understand the idea well enough to explain it without notes?</p><div class="daily-buttons"><button class="daily-outline" onclick="dailyGrade(0)">Not yet · review later</button><button class="daily-primary" onclick="dailyGrade(2)">Got it</button></div>':'<button class="daily-primary" onclick="dailyShowAnswer()">Reveal answer</button>')+'<button class="daily-secondary" onclick="dailyLearn()">Revisit today’s concept</button></section></div>'
}
function dailyTyped(value){let s=getDaySession();s.typed[s.ids[s.index]]=value;storeDaily()}
function dailyShowAnswer(){dayReveal=true;dailyPractice()}
function dailyGrade(g){let s=getDaySession(),id=s.ids[s.index];s.answers[id]=g;rate(id,g);s.index++;dayReveal=false;if(s.index>=s.ids.length)s.stage='finish';storeDaily();dailyPractice()}
function dailyComplete(){
  let idx=dayIndex(),d=dailyCourse[idx],s=getDaySession();dailyHeading('Finish today');s.stage='finish';storeDaily();let yes=Object.values(s.answers).filter(g=>g===2).length;let model=pendingDailyModel();if(model){app.innerHTML='<div class="daily-wrap">'+dailyHeader(idx)+dailySteps('finish')+'<section class="daily-panel"><div class="eyebrow">Part 3 · Hands-on model</div><h1>'+escape(model.title)+'</h1><p class="daily-body">You have finished the interview questions. Now build the provided model, one row at a time. The lab will check your formulas and reconcile your results before you can finish this assignment.</p><p class="small">Estimated '+(model.rows.length>=25?'45–75':'15–30')+' extra minutes · progress saves automatically.</p><button class="daily-primary" onclick="openModel('+model.id+',true)">Start guided model</button></section></div>';return}
  app.innerHTML='<div class="daily-wrap">'+dailyHeader(idx)+dailySteps('finish')+'<section class="daily-finish"><div class="daily-check">✓</div><div class="eyebrow">Part 3 · Complete</div><h1>Lesson finished!</h1><p>You worked through '+s.ids.length+' questions and marked '+yes+' as understood. Anything you missed will return in a future session.</p><div class="daily-result"><div><strong>'+s.ids.length+'</strong><span>Practiced</span></div><div><strong>'+yes+'</strong><span>Got it</span></div><div><strong>'+(s.ids.length-yes)+'</strong><span>To review</span></div></div><button class="daily-primary" onclick="dailySaveDay()">Finish Day '+(idx+1)+'</button></section></div>'
}
function dailySaveDay(){
  let idx=dayIndex(),d=dailyCourse[idx],s=getDaySession();
  if(s.index<s.ids.length)return dailyPractice();if(pendingDailyModel())return dailyComplete();
  if(d.kind==='lesson'&&!done.includes(d.lesson)){done.push(d.lesson);save('done',done)}
  dailyState.completed.push({day:idx,date:localDay(),total:s.ids.length,correct:Object.values(s.answers).filter(x=>x===2).length});dailyState.lastDate=localDay();dailyState.session=null;storeDaily();dailyFinishView()
}
function dailyFinishView(){
  dailyHeading('Today');let idx=dayIndex(),previous=dailyState.completed[dailyState.completed.length-1];
  app.innerHTML='<div class="daily-wrap"><section class="daily-finish"><div class="daily-check">✓</div><div class="eyebrow">Day '+(previous.day+1)+' complete</div><h1>You’re done for today.</h1><p>Nice work. Keep the momentum going. Your progress is saved and your next lesson will be waiting when you come back.</p><div class="daily-result"><div><strong>'+dailyState.completed.length+'</strong><span>Days complete</span></div><div><strong>'+previous.total+'</strong><span>Questions in this session</span></div></div>'+(idx<dailyCourse.length?'<div class="daily-tomorrow"><div class="small">Tomorrow · Day '+(idx+1)+'</div><h3>'+escape(dailyCourse[idx].title)+'</h3><p class="small">'+dailyCourse[idx].minutes+' minute session</p></div><button class="daily-primary" onclick="dailyToday(true)">Continue now (optional)</button><p class="daily-footnote">Or close this page and return tomorrow.</p>':'<p>You’ve finished the full course.</p>'+btn('Review questions','go(\'flash\')','primary'))+'</section></div>'
}
dailyToday()
