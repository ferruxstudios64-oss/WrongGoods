'use client';
import {useEffect,useRef,useState} from 'react';
import {Download} from 'lucide-react';

type Asset={bitmap:ImageBitmap;name:string;bytes:number;alpha:number};
const LIMIT=4096,MAX_BYTES=16*1024*1024;
const pot=(n:number)=>2**Math.ceil(Math.log2(n));
const size=(bytes:number)=>bytes>=1024*1024?`${(bytes/1048576).toFixed(2)} MiB`:`${(bytes/1024).toFixed(1)} KiB`;

export function TextureBench(){
  const [asset,setAsset]=useState<Asset|null>(null);
  const [background,setBackground]=useState('check');
  const [padding,setPadding]=useState(true);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  const [status,setStatus]=useState('');
  const current=useRef<Asset|null>(null);
  const preview=useRef<HTMLCanvasElement>(null);
  useEffect(()=>()=>current.current?.bitmap.close(),[]);
  const width=asset?.bitmap.width??0,height=asset?.bitmap.height??0;
  const outW=padding&&width>0?pot(width):width,outH=padding&&height>0?pot(height):height;
  const offsetX=Math.floor((outW-width)/2),offsetY=Math.floor((outH-height)/2);
  useEffect(()=>{
    if(!asset||!preview.current)return;
    const canvas=preview.current;
    const ratio=Math.min(1,900/Math.max(outW,outH));
    canvas.width=Math.max(1,Math.round(outW*ratio));canvas.height=Math.max(1,Math.round(outH*ratio));
    canvas.getContext('2d')?.drawImage(asset.bitmap,offsetX*ratio,offsetY*ratio,width*ratio,height*ratio);
  },[asset,width,height,outW,outH,offsetX,offsetY]);

  async function load(source:Blob,name:string){
    if(source.size>MAX_BYTES)throw Error('Choose a file smaller than 16 MiB.');
    let bitmap:ImageBitmap|undefined;
    try {
      bitmap=await createImageBitmap(source);
      if(bitmap.width>LIMIT||bitmap.height>LIMIT)throw Error('Choose an image up to 4096 × 4096 px.');
      const canvas=document.createElement('canvas');canvas.width=bitmap.width;canvas.height=bitmap.height;
      const ctx=canvas.getContext('2d',{willReadFrequently:true});
      if(!ctx)throw Error('This browser could not open the canvas.');
      ctx.drawImage(bitmap,0,0);
      const data=ctx.getImageData(0,0,bitmap.width,bitmap.height).data;
      let alpha=0;
      for(let i=3;i<data.length;i+=4)if(data[i]<255)alpha++;
      const next={bitmap,name,bytes:source.size,alpha};
      current.current?.bitmap.close();current.current=next;setAsset(next);setStatus(`Loaded ${name}.`);bitmap=undefined;
    } finally {bitmap?.close()}
  }
  async function choose(file?:File){
    if(!file||busy)return;
    setError('');setStatus('');
    if(!/^image\/(png|jpeg|webp)$/.test(file.type)&&!(file.type===''&&/\.(png|jpe?g|webp)$/i.test(file.name))){setError('Choose a PNG, JPEG or WebP file.');return}
    setBusy(true);
    try {await load(file,file.name)}catch(e){setError(e instanceof Error&&e.name!=='InvalidStateError'?e.message:'That image couldn’t be opened. Try a PNG, JPEG or WebP.')}finally{setBusy(false)}
  }

  async function example(){
    setError('');setStatus('');setBusy(true);
    try{const r=await fetch('/workbench/goods-in-sample.png');if(!r.ok)throw Error('The sample couldn’t load. Try your own file.');await load(await r.blob(),'goods-in-sample.png')}catch(e){setError(e instanceof Error?e.message:'The sample couldn’t load.')}finally{setBusy(false)}
  }
  function download(){
    if(!asset)return;
    setError('');setStatus('');
    const canvas=document.createElement('canvas');canvas.width=outW;canvas.height=outH;
    const ctx=canvas.getContext('2d');
    if(!ctx){setError('Couldn’t export from this browser.');return}
    ctx.drawImage(asset.bitmap,offsetX,offsetY);
    canvas.toBlob(blob=>{
      if(!blob){setError('Couldn’t export the PNG.');return}
      const link=document.createElement('a');const url=URL.createObjectURL(blob);
      const stem=asset.name.replace(/\.[^.]+$/,'')||'texture';
      link.href=url;link.download=`${stem}-${outW}x${outH}.png`;document.body.appendChild(link);link.click();link.remove();
      setTimeout(()=>URL.revokeObjectURL(url),30000);setStatus(`Exported ${outW} × ${outH} PNG.`);
    },'image/png');
  }
  return <div className="wg-bench-tool">
    <div className="wg-bench-controls"
      onDragOver={e=>{e.preventDefault();e.dataTransfer.dropEffect='copy'}}
      onDrop={e=>{e.preventDefault();void choose(e.dataTransfer.files[0])}}>
      <div className="wg-picker">
        <label htmlFor="texture-file"><strong>{asset?'Replace image':'Choose an image'}</strong><span>or drop it here · PNG, JPEG or WebP · up to 4096 px</span></label>
        <input id="texture-file" type="file" accept="image/png,image/jpeg,image/webp" disabled={busy} onChange={e=>{void choose(e.currentTarget.files?.[0]);e.currentTarget.value=''}}/>
      </div>
      <div className="wg-tool-actions wg-picker-actions"><button type="button" className="text-link" onClick={example} disabled={busy}>Try our Goods In decal</button>{asset&&<button type="button" className="text-link" disabled={busy} onClick={()=>{current.current?.bitmap.close();current.current=null;setAsset(null);setStatus('');setError('')}}>Clear image</button>}</div>
      {asset&&<p className="wg-active-file" title={asset.name}>{asset.name}</p>}
      <p role="status" className={status.startsWith('Loaded ')&&!busy?'sr-only':undefined}>{busy?'Reading image…':status}</p>
      {error&&<p className="wg-bench-error" role="alert">{error}</p>}
      {asset&&<>
        <label className="wg-bench-check"><input type="checkbox" checked={padding} onChange={e=>setPadding(e.currentTarget.checked)}/> Pad to the next power of two on each axis</label>
        <button type="button" className="button" onClick={download}>Export transparent PNG <Download size={16} aria-hidden="true"/></button>
        <dl className="wg-bench-spec"><div><dt>Input</dt><dd>{width} × {height} px · {size(asset.bytes)}</dd></div><div><dt>Transparency</dt><dd>{asset.alpha? `${(100*asset.alpha/(width*height)).toFixed(2)}% of pixels`:'No transparent pixels'}</dd></div><div><dt>Power of two</dt><dd>{pot(width)===width&&pot(height)===height?'Both dimensions':'Not both dimensions'}</dd></div><div><dt>Output</dt><dd>{outW} × {outH} px{offsetX||offsetY?` · artwork offset ${offsetX}, ${offsetY} px`:''}</dd></div></dl>
      </>}
    </div>
    <div className="wg-bench-stage">
      <div className="wg-preview-toolbar"><strong>Output preview</strong><div><label htmlFor="texture-background">Background</label>
      <select id="texture-background" value={background} onChange={e=>setBackground(e.currentTarget.value)}><option value="check">Checkerboard</option><option value="dark">Dark</option><option value="light">Light</option></select></div></div>
      <div className={`wg-bench-preview ${background}`}>{asset?<canvas ref={preview} role="img" aria-label={`Preview of ${asset.name}, ${outW} by ${outH} output pixels`}/>:<p>Add an image or try the sample to check its edges.</p>}</div>
    </div>
  </div>
}
