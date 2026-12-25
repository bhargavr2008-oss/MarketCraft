const feeds=[
{category:'Finance',source:'CNBC Finance',url:'https://www.cnbc.com/id/10000664/device/rss/rss.html'},
{category:'Finance',source:'Federal Reserve',url:'https://www.federalreserve.gov/feeds/press_all.xml'},
{category:'Technology',source:'CNBC Technology',url:'https://www.cnbc.com/id/19854910/device/rss/rss.html'},
{category:'Technology',source:'TechCrunch',url:'https://techcrunch.com/feed/'}
];
function clean(s){return (s||'').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g,'$1').replace(/<[^>]*>/g,' ').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&apos;|&#39;|&#8217;/g,"'").replace(/&#(\d+);/g,(_,n)=>{try{return String.fromCodePoint(Number(n))}catch{return ''}}).replace(/&#x([\da-f]+);/gi,(_,n)=>{try{return String.fromCodePoint(parseInt(n,16))}catch{return ''}}).replace(/\s+/g,' ').trim()}
function field(x,name){return x.match(new RegExp('<'+name+'(?:\\s[^>]*)?>([\\s\\S]*?)<\\/'+name+'>','i'))?.[1]||''}
// Use the publisher's RSS synopsis rather than claiming to have read a paywalled article.
function synopsis(item,title){
  const raw=clean(field(item,'description')||field(item,'summary')||field(item,'content:encoded'));
  const text=raw.replace(/(?:Read more|Continue reading|The post .*? appeared first on .*?)\.?$/i,'').trim();
  if(!text||text.toLowerCase()===title.toLowerCase())return '';
  const words=text.split(/\s+/);
  // Bound quotes from the feed; prefer complete sentences.
  const short=words.slice(0,25).join(' ');
  if(words.length<=25)return short;
  const end=Math.max(short.lastIndexOf('. '),short.lastIndexOf('! '),short.lastIndexOf('? '));
  return end>=55?short.slice(0,end+1):short.replace(/[,:;]$/,'')+'…';
}
async function fetchFeed(f){const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),6500);try{let r=await fetch(f.url,{signal:controller.signal,headers:{'User-Agent':'MarketCraftEducation/1.0','Accept':'application/rss+xml, application/xml, text/xml'}});if(!r.ok)throw Error('RSS '+r.status);let xml=await r.text();if(xml.length>3000000)throw Error('Feed too large');let items=[];for(let m of xml.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/gi)){let b=m[1],title=clean(field(b,'title')),url=clean(field(b,'link')),date=new Date(clean(field(b,'pubDate')||field(b,'dc:date')));const description=synopsis(b,title);if(!description||!title||!/^https:\/\//i.test(url)||!Number.isFinite(date.getTime())||date.getTime()>Date.now()+86400000)continue;items.push({category:f.category,source:f.source,title:title.slice(0,220),description,summaryType:'publisher',url,date:date.toISOString()});if(items.length>=12)break}return items}finally{clearTimeout(timeout)}}
async function researchedBrief(){
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),4500);
 try{const r=await fetch('https://raw.githubusercontent.com/bhargavr2008-oss/MarketCraft/main/static-src/daily-briefing.json',{signal:controller.signal,headers:{'Accept':'application/json'}});if(!r.ok)return null;const d=await r.json();if(!/^\d{4}-\d{2}-\d{2}$/.test(d.briefingDate)||!Array.isArray(d.items)||d.items.length<1||d.items.length>6||Date.now()-Date.parse(d.briefingDate)>48*3600000)return null;
 const items=d.items.filter(x=>['Technology','Finance'].includes(x.category)&&['source','title','date','description','meaning','finance','watch','interview'].every(k=>typeof x[k]==='string'&&x[k].length>0&&x[k].length<3500)&&/^https:\/\//i.test(x.url)&&Number.isFinite(Date.parse(x.date))).map(x=>({...x,summaryType:'editorial'}));
 return items.length?{items,briefingDate:d.briefingDate,marketPulse:d.marketPulse,fetchedAt:new Date().toISOString(),coverage:[...new Set(items.map(x=>x.category))]}:null;
 }catch{return null}finally{clearTimeout(timer)}
}
let lastBrief=null,lastTime=0;
async function news(){if(lastBrief&&Date.now()-lastTime<15*60*1000)return lastBrief;const curated=await researchedBrief();if(curated){lastBrief=curated;lastTime=Date.now();return curated}const results=await Promise.allSettled(feeds.map(fetchFeed));let items=results.flatMap(x=>x.status==='fulfilled'?x.value:[]);let seen=new Set();items=items.sort((a,b)=>b.date.localeCompare(a.date)).filter(i=>{if(seen.has(i.url)||seen.has(i.title.toLowerCase()))return false;seen.add(i.url);seen.add(i.title.toLowerCase());return true});let selected=['Technology','Finance'].flatMap(c=>items.filter(i=>i.category===c).slice(0,2));if(selected.length){lastBrief={items:selected,fetchedAt:new Date().toISOString(),coverage:['Technology','Finance'].filter(c=>selected.some(i=>i.category===c))};lastTime=Date.now();return lastBrief}return {items:[],fetchedAt:new Date().toISOString(),coverage:[]}}
