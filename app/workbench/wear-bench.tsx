'use client';
import {useEffect,useRef,useState} from 'react';
import type {Object3D,BufferGeometry,Material,Texture} from 'three';
import {verifyWrongGoodsModel,exportVariant,type WearInfo,type WearOutput} from './wear-core.mjs';
const max=80*1024*1024;
const copy:Record<string,string>={Clean:'Maintained surface and original detail', 'In Service':'Local wear around working areas', 'Heavy Wear':'Pronounced coating failure, grime and corrosion'};
type State={name:string;bytes:ArrayBuffer;info:WearInfo};
type View={position:[number,number,number];target:[number,number,number]};
function dispose(root:Object3D){
 const gs=new Set<BufferGeometry>(),ms=new Set<Material>(),ts=new Set<Texture>();
 root.traverse(obj=>{const m=obj as Object3D&{geometry?:BufferGeometry;material?:Material|Material[]};if(m.geometry)gs.add(m.geometry);if(m.material)for(const mat of Array.isArray(m.material)?m.material:[m.material])ms.add(mat)});
 for(const m of ms){for(const t of Object.values(m))if(t?.isTexture)ts.add(t);m.dispose()}
 for(const t of ts){const source=t.source.data;if(typeof ImageBitmap!=='undefined'&&source instanceof ImageBitmap)source.close();t.dispose()}
 for(const g of gs)g.dispose();
}
const errorText=(e:unknown)=>e instanceof Error?e.message:'Couldn’t process this model.';
export function WearBench(){
 const [loaded,setLoaded]=useState<State|null>(null),[out,setOut]=useState<WearOutput|null>(null),[selected,setSelected]=useState(-1),[busy,setBusy]=useState(false),[error,setError]=useState(''),[preview,setPreview]=useState(''),[reset,setReset]=useState(0);
 const host=useRef<HTMLDivElement>(null),view=useRef<View|null>(null),seq=useRef(0);
 useEffect(()=>{
  if(!out||!host.current)return;
  let dead=false,releasing:(()=>void)|undefined;
  async function render(){
   let releaseModel:(()=>void)|undefined;
   try{
    const [T,{GLTFLoader},{OrbitControls}]=await Promise.all([import('three'),import('three/addons/loaders/GLTFLoader.js'),import('three/addons/controls/OrbitControls.js')]);
    if(dead||!out||!host.current)return;
    const place=host.current;
    const manager=new T.LoadingManager();manager.setURLModifier(url=>{if(!/^(blob|data):/.test(url))throw Error('External resources are blocked.');return url});
    const gltf=await new GLTFLoader(manager).parseAsync(out.bytes.buffer,'');
    releaseModel=()=>dispose(gltf.scene);
    if(dead||!place.isConnected){releaseModel();return}
    const scene=new T.Scene();scene.background=new T.Color('#1d201e');scene.add(gltf.scene);gltf.scene.updateMatrixWorld(true);
    const box=new T.Box3().setFromObject(gltf.scene,true),size=box.getSize(new T.Vector3()),center=box.getCenter(new T.Vector3());
    if(box.isEmpty()||![...box.min.toArray(),...box.max.toArray()].every(Number.isFinite))throw Error('No measurable geometry in the default scene.');
    const span=Math.max(.04,size.length()),renderer=new T.WebGLRenderer({antialias:true,alpha:false});
    renderer.setPixelRatio(Math.min(1.7,window.devicePixelRatio||1));renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.2;
    const grid=new T.GridHelper(span*2.5,16,'#595f50','#3d463d');grid.position.y=Math.min(0,box.min.y)-span*.001;
    scene.add(grid,new T.HemisphereLight('#e9f0fc','#555040',2.8));const lamp=new T.DirectionalLight('#fff0d9',3.0);lamp.position.set(3,4,5);scene.add(lamp);
    renderer.domElement.setAttribute('aria-label','3D preview of selected exported finish');place.replaceChildren(renderer.domElement);
    const camera=new T.PerspectiveCamera(39,1,Math.max(.0001,span/1000),span*100+center.length());
    const orbit=new OrbitControls(camera,renderer.domElement);orbit.enableDamping=true;orbit.enablePan=true;
    if(view.current){camera.position.fromArray(view.current.position);orbit.target.fromArray(view.current.target)}else{camera.position.copy(center).add(new T.Vector3(.86,.55,1.60).normalize().multiplyScalar(span*1.08));orbit.target.copy(center)}
    orbit.update();const record=()=>{view.current={position:camera.position.toArray(),target:orbit.target.toArray()}};orbit.addEventListener('change',record);
    const watcher=new IntersectionObserver(([entry])=>renderer.setAnimationLoop(entry?.isIntersecting?()=>{orbit.update();renderer.render(scene,camera)}:null));watcher.observe(place);
    const resize=new ResizeObserver(()=>{const w=Math.max(1,place.clientWidth),h=Math.max(1,place.clientHeight);camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false)});resize.observe(place);
    releasing=()=>{watcher.disconnect();resize.disconnect();orbit.dispose();renderer.setAnimationLoop(null);dispose(scene);renderer.dispose();renderer.domElement.remove()};
    setPreview('');
   }catch(e){releaseModel?.();if(!dead)setPreview(/WebGL/i.test(errorText(e))?'Interactive preview needs WebGL. Export is still available.':errorText(e))}
  }
  void render();return()=>{dead=true;releasing?.()};
 },[out,reset]);
 function applyFinish(state:State,index:number){try{setOut(exportVariant(state.bytes,index));setSelected(index);setError('');setPreview('Loading preview…')}catch(e){setOut(null);setSelected(-1);setError(errorText(e));setPreview('')}}
 async function choose(file?:File){
  if(!file)return;const token=++seq.current;setBusy(true);setError('');setLoaded(null);setOut(null);setSelected(-1);setPreview('');view.current=null;
  try{
   if(!/\.glb$/i.test(file.name))throw Error('Choose a .glb file.');
   if(file.size>max)throw Error('Choose a GLB under 80 MiB.');
   const bytes=await file.arrayBuffer();if(token!==seq.current)return;
   const info=await verifyWrongGoodsModel(bytes);if(token!==seq.current)return;
   view.current=null;const state={bytes,info,name:file.name};setLoaded(state);
   const d=info.default;applyFinish(state,typeof d==='number'&&Number.isInteger(d)&&d>=0&&d<info.profiles.length?d:0);
  }catch(e){if(token===seq.current)setError(errorText(e))}
  finally{if(token===seq.current)setBusy(false)}
 }
 function clear(){seq.current++;view.current=null;setLoaded(null);setOut(null);setSelected(-1);setBusy(false);setError('');setPreview('')}
 function download(){if(!out||!loaded)return;const url=URL.createObjectURL(new Blob([out.bytes],{type:'model/gltf-binary'}));const a=document.createElement('a');a.href=url;a.download=loaded.name.replace(/\.glb$/i,'')+'_'+out.finish.replace(/[^a-zA-Z0-9]+/g,'_')+'.glb';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)}
 return <div className="wg-bench-tool">
  <div className="wg-bench-controls" onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();void choose(e.dataTransfer.files[0])}}>
   <h3>Choose a model</h3><div className="wg-picker"><label htmlFor="wear-file"><strong>{loaded?'Replace model':'Choose WrongGoods Wear Ready GLB'}</strong><span>or drop it here · original Wear_Ready GLB · up to 80 MiB</span></label><input id="wear-file" type="file" accept=".glb,model/gltf-binary" disabled={busy} onChange={e=>{void choose(e.currentTarget.files?.[0]);e.currentTarget.value=''}}/></div>
   <div className="wg-tool-actions wg-picker-actions">{loaded&&<button type="button" className="text-link" onClick={clear}>Clear model</button>}</div>
   <p className="wg-active-file" role="status">{busy?'Verifying WrongGoods model…':loaded?loaded.name:''}</p>
   {error&&<p role="alert" className="wg-bench-error">{error}</p>}
   {loaded&&<><p className="eyebrow">WRONGGOODS / WEAR READY</p><div className="wg-wear-choices" role="group" aria-label="Condition">{loaded.info.profiles.map((name,index)=><button key={index} type="button" aria-pressed={selected===index} onClick={()=>applyFinish(loaded,index)}><span><strong>{name}</strong><small>{copy[name]??'Authored finish'}</small></span></button>)}</div></>}
   <p className="wg-tool-help">Exclusive to original WrongGoods Wear Ready models. Choose the file from your pack’s Wear_Ready folder. Your original file stays untouched.</p>
   {out&&<dl className="wg-bench-spec"><div><dt>Output</dt><dd>GLB 2.0</dd></div><div><dt>File size</dt><dd>{(out.bytes.byteLength/1024/1024).toFixed(1)} MiB</dd></div></dl>}
   <button className="button primary wg-wear-download" type="button" disabled={!out||busy} onClick={download}>Download selected GLB ↓</button>
  </div>
  <div className="wg-bench-stage"><div className="wg-tool-actions"><span>{out?.finish??'Condition preview'}</span><button type="button" className="text-link" disabled={!out} onClick={()=>{view.current=null;setReset(v=>v+1)}}>Reset view</button></div>
   <div className="wg-fit-preview wg-wear-preview" ref={host} aria-label="Selected GLB preview">{!out&&<p>Load a WrongGoods Wear Ready model to compare its authored finishes.</p>}</div>
   {preview&&<p role="status" className="wg-tool-help">{preview}</p>}<p className="wg-tool-help">Orbit and zoom to examine the same geometry in different conditions. The selected finish exports as a standalone GLB; no online account or tool dependency.</p>
  </div>
 </div>
}
