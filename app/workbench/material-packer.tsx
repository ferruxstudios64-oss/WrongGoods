'use client';
import {useEffect,useRef,useState} from 'react';

type MapSlot='ao'|'rough'|'metal';
type Mask={name:string;pixels:Uint8Array;w:number;h:number};
type Slots=Partial<Record<MapSlot,Mask>>;
const slots=[
  {key:'ao',letter:'R',label:'Ambient occlusion',fallback:255},
  {key:'rough',letter:'G',label:'Roughness',fallback:255},
  {key:'metal',letter:'B',label:'Metallic',fallback:0}
] as const;
const LIMIT=2048;
const labels={packed:'Packed RGB',ao:'Occlusion only',rough:'Roughness only',metal:'Metallic only'} as const;
type View=keyof typeof labels;

function readPixels(ctx:CanvasRenderingContext2D,w:number,h:number){
  const source=ctx.getImageData(0,0,w,h).data;
  const pixels=new Uint8Array(w*h);
  for(let i=0;i<pixels.length;i++){
    if(source[4*i+3]!==255)throw Error('Use opaque grayscale maps. This image has transparent pixels.');
    pixels[i]=source[4*i];
  }
  return pixels;
}
async function loadMask(file:File):Promise<Mask>{
  if(file.size>12*1024*1024)throw Error('Choose a file smaller than 12 MiB.');
  if(!/^image\/(png|jpeg|webp)$/.test(file.type)&&!(file.type===''&&/\.(png|jpe?g|webp)$/i.test(file.name)))throw Error('Choose a PNG, JPEG or WebP map.');
  const bitmap=await createImageBitmap(file,{colorSpaceConversion:'none',premultiplyAlpha:'none'});
  try {
    const {width:w,height:h}=bitmap;
    if(w>LIMIT||h>LIMIT)throw Error('Use maps up to 2048 × 2048 px in this pilot.');
    const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
    const ctx=canvas.getContext('2d',{willReadFrequently:true});
    if(!ctx)throw Error('Couldn’t read the image in this browser.');
    ctx.drawImage(bitmap,0,0);
    return {name:file.name,w,h,pixels:readPixels(ctx,w,h)};
  }finally{bitmap.close()}
}
function compose(canvas:HTMLCanvasElement,maps:Slots,w:number,h:number,invert:boolean,view:View){
  canvas.width=w;canvas.height=h;
  const ctx=canvas.getContext('2d');if(!ctx)return false;
  const img=ctx.createImageData(w,h);
  const {data}=img;
  const ao=maps.ao?.pixels,rough=maps.rough?.pixels,metal=maps.metal?.pixels;
  for(let i=0;i<w*h;i++){
    const r=ao?.[i]??255,g=rough?(invert?255-rough[i]:rough[i]):255,b=metal?.[i]??0;
    const grey=view==='ao'?r:view==='rough'?g:b;
    data[4*i]=view==='packed'?r:grey;data[4*i+1]=view==='packed'?g:grey;data[4*i+2]=view==='packed'?b:grey;data[4*i+3]=255;
  }
  ctx.putImageData(img,0,0);
  return true;
}
export function MaterialPacker(){
  const [maps,setMaps]=useState<Slots>({});
  const [invert,setInvert]=useState(false);
  const [view,setView]=useState<View>('packed');
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  const [status,setStatus]=useState('');
  const ref=useRef<HTMLCanvasElement>(null);
  const present=Object.values(maps).filter((map):map is Mask=>Boolean(map)),first=present[0];
  const w=first?.w??0,h=first?.h??0;
  const same=present.every(m=>m.w===w&&m.h===h);
  const canPack=present.length>0&&same;
  useEffect(()=>{if(canPack&&ref.current)compose(ref.current,maps,w,h,invert,view)},[maps,w,h,canPack,invert,view]);
  async function read(key:MapSlot,file?:File){
    if(!file||busy)return;
    setError('');setStatus('');setBusy(true);
    try{const map=await loadMask(file);setMaps(prev=>({...prev,[key]:map}));setStatus('Map added.')}
    catch(e){setError(e instanceof Error&&e.name!=='InvalidStateError'?e.message:'Couldn’t decode that map.')}
    finally{setBusy(false)}
  }
  function demo(){
    const w=256,h=256;const result:Slots={};
    for(const {key} of slots){const pixels=new Uint8Array(w*h);
      for(let i=0;i<pixels.length;i++){const x=i%w,y=Math.floor(i/w),edge=Math.min(x,y,255-x,255-y),bolt=[32,224].some(a=>[32,224].some(b=>Math.hypot(x-a,y-b)<13));
        pixels[i]=key==='ao'?Math.min(255,106+edge*7):key==='rough'? (bolt?65:155+((x+y)%18)):bolt?235:5;
      }
      result[key]={name:`demo-${key}.png`,w,h,pixels};
    }
    setMaps(result);setInvert(false);setView('packed');setError('');setStatus('Demo loaded.');
  }
  function save(){
    if(!canPack)return;
    const canvas=document.createElement('canvas');if(!compose(canvas,maps,w,h,invert,'packed')){setError('Couldn’t make the export.');return}
    canvas.toBlob(blob=>{
      if(!blob){setError('Couldn’t make the export.');return}
      const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`material_ORM_${w}x${h}.png`;
      document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
      setStatus(`Exported ${w} × ${h} ORM PNG.`);
    },'image/png');
  }
  return <div className="wg-bench-tool">
    <div className="wg-bench-controls">
      <h3>Pack a glTF ORM map</h3>
      <p className="wg-tool-help">Add opaque grayscale PNG, JPEG or WebP maps. Each map must have the same dimensions. Max 2048 px per side.</p>
      <div className="wg-mask-stack">{slots.map(({key,letter,label,fallback})=><div key={key} className="wg-mask-row">
        <div className="wg-mask-heading"><span className={`wg-mask-letter ${key}`} aria-hidden="true">{letter}</span>{label}</div>
        <label className="wg-mask-pick" htmlFor={`mask-${key}`} aria-label={`Choose ${label} map`}>{maps[key]?'Replace':'Choose map'}</label>
        <input id={`mask-${key}`} aria-label={`Choose ${label} map`} type="file" accept="image/png,image/jpeg,image/webp" disabled={busy} onChange={e=>{void read(key,e.currentTarget.files?.[0]);e.currentTarget.value=''}}/>
        <p className="wg-mask-name">{maps[key]?`${maps[key].name} · ${maps[key].w} × ${maps[key].h}`:`Empty → ${fallback===255?'white':'black'}`}</p>
        {maps[key]&&<button type="button" className="text-link" onClick={()=>setMaps(prev=>({...prev,[key]:undefined}))} aria-label={`Remove ${label}`}>Remove</button>}
      </div>)}</div>
      {canPack&&<p className="wg-active-file">Output · {w} × {h} px</p>}
      <label className="wg-bench-check"><input type="checkbox" checked={invert} onChange={e=>setInvert(e.currentTarget.checked)}/> Green input is smoothness; invert it to roughness</label>
      <div className="wg-tool-actions"><button className="button" type="button" disabled={!canPack||busy} onClick={save}>Export ORM PNG</button><button className="text-link" type="button" disabled={busy} onClick={demo}>Try demo maps</button></div>
      {error&&<p role="alert" className="wg-bench-error">{error}</p>}
      {!same&&<p role="alert" className="wg-bench-error">Dimensions don’t match. Replace a map before exporting. Nothing is resized automatically.</p>}
      <p role="status">{busy?'Reading map…':status}</p>
    </div>
    <div className="wg-bench-stage">
      <div className="wg-preview-toolbar"><strong>Channel preview</strong><div><label htmlFor="orm-view">View</label><select id="orm-view" value={view} onChange={e=>setView(e.currentTarget.value as View)}>{Object.entries(labels).map(([v,label])=><option key={v} value={v}>{label}</option>)}</select></div></div>
      <div className="wg-bench-preview dark">{canPack?<canvas ref={ref} role="img" aria-label={`${labels[view]} preview, ${w} by ${h} pixels`}/>:<p>{same?'Add a map or load the demo.':'Match map dimensions to preview.'}</p>}</div>
      <p className="wg-tool-help">The output is data, not colour artwork. Import without sRGB conversion. This preset is glTF ORM, not a Unity HDRP mask map.</p>
    </div>
  </div>
}
