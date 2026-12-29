'use client';
import {useEffect,useRef,useState,type CSSProperties,type PointerEvent} from 'react';
import {MarketCards,countMatches} from './studio-cards';

export function StoreCatalogue(){
 const [filter,setFilter]=useState('all'); const [query,setQuery]=useState('');
 const count=countMatches(filter,query);
 return <>
  <div className="searchbar">
   <div className="filters" aria-label="Filter packs">{[['all','All goods'],['buildings','Buildings'],['signage','Signage'],['props','Props'],['free','Free']].map(([id,name])=><button key={id} type="button" aria-pressed={filter===id} onClick={()=>setFilter(id)}>{name}</button>)}</div>
   <input type="search" value={query} onChange={e=>setQuery(e.target.value)} aria-label="Search the goods" placeholder="Search the goods"/>
  </div>
  <div className="market-section"><div><span className="label">Series</span><h2>Keldmere Trade Estate.</h2></div><span className="label" aria-live="polite">{count} {count===1?'resource':'resources'}</span></div>
  <MarketCards filter={filter} query={query}/>
  {count===0&&<p className="quiet">No matching resources. Try another search.</p>}
 </>;
}

export function WearCompare(){
 const [value,setValue]=useState(50);
 const target=useRef<HTMLDivElement>(null);
 const touched=useRef(false), dragging=useRef(false);
 useEffect(()=>{
  const element=target.current;
  if(!element||!('IntersectionObserver' in window)||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  let frame=0;
  const observer=new IntersectionObserver(entries=>{
   if(!entries.some(e=>e.isIntersecting))return;
   observer.disconnect();if(touched.current)return;
   const start=performance.now();
   const animate=(now:number)=>{
    if(touched.current||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const t=Math.min(1,(now-start)/850);
    setValue(Math.round(20+30*(1-Math.pow(1-t,3))));
    if(t<1)frame=requestAnimationFrame(animate);
   };
   frame=requestAnimationFrame(animate);
  },{threshold:.55});
  observer.observe(element);
  return ()=>{observer.disconnect();cancelAnimationFrame(frame)};
 },[]);
 function move(e:PointerEvent<HTMLDivElement>){
  const r=e.currentTarget.getBoundingClientRect();setValue(Math.round(Math.max(0,Math.min(100,100*(e.clientX-r.left)/r.width))));
 }
 return <section className="wear-spot" aria-labelledby="inspect-home">
  <div className="wear-spot-copy"><span className="label signal">Condition study / Trade Units</span><h2 id="inspect-home">Same asset.<br/>Different history.</h2><p>Drag to compare the clean and heavy wear versions of the same building. Actual GLB renders, matched camera and lighting.</p><div className="actions"><a className="button" href="/store/trade-units#inspect">Inspect all four buildings</a><a className="text-link" href="/workbench#wear">Wear Bench</a></div></div>
  <div className="wear-spot-view">
   <div className="compare-frame" ref={target} style={{'--split':value+'%'} as CSSProperties} aria-label="Clean versus heavy wear model renders"
    onPointerDown={e=>{if(e.button!==0)return;touched.current=true;dragging.current=true;e.currentTarget.setPointerCapture(e.pointerId);move(e)}}
    onPointerMove={e=>{if(dragging.current)move(e)}} onPointerUp={()=>{dragging.current=false}} onPointerCancel={()=>{dragging.current=false}}>
     <div className="condition-render base-render" role="img" aria-label="Clean loading depot"/>
     <div className="condition-render worn-render" role="img" aria-label="Heavy wear loading depot"/>
     <div className="compare-handle" aria-hidden="true"><span>↔</span></div><span className="condition-label condition-left">CLEAN</span><span className="condition-label condition-right">HEAVY WEAR</span>
   </div>
   <div className="range-row"><label htmlFor="home-compare">Clean reveal</label><input id="home-compare" type="range" min="0" max="100" value={value} onFocus={()=>{touched.current=true}} onChange={e=>{touched.current=true;setValue(Number(e.target.value))}} aria-label="Reveal clean finish over heavy wear"/><output htmlFor="home-compare">{value}%</output></div>
  </div>
 </section>;
}

const buildings=[['Slate loading depot','12 × 9 m'],['Teal open depot','12 × 9 m'],['Glazed trade counter','9 × 8 m'],['Oxide service workshop','15 × 10 m']];
const finishes=['Clean','In Service','Heavy Wear'];
export function ModelInspector(){
 const [building,setBuilding]=useState(0),[condition,setCondition]=useState(0);
 return <section className="model-inspect" id="inspect" aria-labelledby="inspect-title">
  <div className="market-section"><div><span className="label signal">Trade Units / Actual exported models</span><h2 id="inspect-title">Inspect the pack.</h2></div><span className="label">4 buildings · 3 finishes</span></div>
  <div className="inspect-layout"><aside className="inspect-controls">
   <p className="label">Building</p><div className="inspect-tabs" role="group" aria-label="Select building">{buildings.map(([name,measure],i)=><button key={name} type="button" aria-pressed={building===i} onClick={()=>setBuilding(i)}>{name}<span>{measure}</span></button>)}</div>
   <p className="label">Condition</p><div className="finish-tabs" role="group" aria-label="Select finish">{finishes.map((finish,i)=><button key={finish} type="button" aria-pressed={condition===i} onClick={()=>setCondition(i)}>{finish}</button>)}</div>
   <p className="quiet">Compare the three authored finishes. These are actual renders, not a live 3D editor.</p>
   <a className="button alt" href="/workbench#wear">Open Wear Bench</a>
   </aside><figure className="inspect-view"><img key={building+'-'+condition} className="inspect-image change" src={'/images/conditions/'+building+'-'+condition+'.webp'} alt={buildings[building][0]+', '+finishes[condition]}/><figcaption><strong>{buildings[building][0]}</strong><span>{finishes[condition]} · actual GLB render</span></figcaption></figure>
  </div>
 </section>;
}

export function CheckoutButton({slug,price}: {slug:'trade-units'|'british-depot-signs'|'yard-hardware';price:string}){
 const campaign=slug.replaceAll('-','_');
 const url='https://wronggoods.itch.io/'+slug;
 const params='?utm_source=wronggoods.com&utm_medium=referral&utm_campaign='+campaign+'&utm_content=product_checkout';
 // itch's official popup API opens the purchase endpoint. Direct navigation is touch-friendly and
 // works without JS or popup permissions; a separate listing link is retained for recovery.
 return <div className="checkout-actions"><a className="button" href={url+'/purchase'+params} aria-label={'Buy pack for $'+price+' on itch.io'}>Buy pack</a><a className="text-link" href={url+params}>View on itch.io</a></div>;
}
