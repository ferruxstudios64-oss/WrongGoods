'use client';
import {useSyncExternalStore} from 'react';
import {Box, Image, Layers3, SlidersHorizontal} from 'lucide-react';

const tools=[
  {id:'textures',name:'Texture Bench',detail:'Alpha & padding',icon:Image},
  {id:'materials',name:'Material Packer',detail:'glTF ORM maps',icon:Layers3},
  {id:'props',name:'GLB Fit Check',detail:'Scale & clearance',icon:Box},
  {id:'wear',name:'Wear Bench',detail:'Asset conditions',icon:SlidersHorizontal}
];
const subscribe=(fn:()=>void)=>{window.addEventListener('hashchange',fn);return()=>window.removeEventListener('hashchange',fn)};
const server=()=> 'textures';
const getTool=()=>{const hash=window.location.hash.slice(1);return tools.some(t=>t.id===hash)?hash:server()};
export function WorkbenchNav(){
  const active=useSyncExternalStore(subscribe,getTool,server);
  return <nav className="wg-tool-index" aria-label="Workbench tools">{tools.map(({id,name,detail,icon:Icon})=>
    <a key={id} href={`#${id}`} aria-current={active===id?'location':undefined}>
      <Icon size={18} aria-hidden="true"/>
      <span className="wg-tool-tab-text"><strong>{name}</strong><small>{detail}</small></span>
    </a>
  )}</nav>
}
