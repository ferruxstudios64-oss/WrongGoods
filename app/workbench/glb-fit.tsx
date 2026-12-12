'use client';
import {useEffect,useRef,useState} from 'react';
import type {BufferGeometry,Material,Object3D,Texture} from 'three';

const MAX=24*1024*1024;
type Model={name:string;bytes:ArrayBuffer;id:number};
type Vector=[number,number,number];
type Fit={min:Vector;max:Vector;size:Vector;meshes:number};
type Plane='wall'|'floor';

function checkGlb(bytes:ArrayBuffer){
  if(bytes.byteLength<24)throw Error('This file is too short to be a GLB.');
  const d=new DataView(bytes);
  if(d.getUint32(0,true)!==0x46546c67||d.getUint32(4,true)!==2||d.getUint32(8,true)!==bytes.byteLength)throw Error('Choose a valid glTF 2.0 binary (.glb).');
  const length=d.getUint32(12,true);
  if(length>bytes.byteLength-20||d.getUint32(16,true)!==0x4e4f534a)throw Error('Couldn’t find the GLB manifest.');
  type Bundle={buffers?:Array<{uri?:string}>;images?:Array<{uri?:string}>;skins?:unknown[];accessors?:Array<{count?:number}>;extensionsRequired?:string[]};
  let info:Bundle;
  try{info=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,20,length)))}catch{throw Error('Couldn’t read this GLB manifest.')}
  if(!info||typeof info!=='object')throw Error('Couldn’t read this GLB manifest.');
  const embedded=(item:{uri?:string})=>item.uri===undefined||(typeof item.uri==='string'&&item.uri.startsWith('data:'));
  if(![...(info.buffers??[]),...(info.images??[])].every(embedded))throw Error('Export a self-contained GLB with all textures embedded. External files are blocked.');
  if((info.skins?.length??0)>0)throw Error('This pilot measures static props, not rigged models.');
  if(info.extensionsRequired?.some(key=>['KHR_draco_mesh_compression','EXT_meshopt_compression','KHR_texture_basisu'].includes(key)))throw Error('Export an uncompressed GLB for this pilot. Draco, Meshopt and KTX2 are not supported.');
  if((info.accessors??[]).reduce((n,a)=>n+(a.count??0),0)>8_000_000)throw Error('This model is too detailed for the Workbench pilot.');
}
function dispose(root:Object3D){
  const geos=new Set<BufferGeometry>(),mats=new Set<Material>(),texs=new Set<Texture>();
  root.traverse(obj=>{
    const mesh=obj as Object3D&{geometry?:BufferGeometry;material?:Material|Material[]};
    if(mesh.geometry)geos.add(mesh.geometry);
    if(mesh.material)for(const m of Array.isArray(mesh.material)?mesh.material:[mesh.material])mats.add(m);
  });
  for(const m of mats){for(const t of Object.values(m))if(t?.isTexture)texs.add(t);m.dispose()}
  for(const t of texs){const source=t.source.data;if(typeof ImageBitmap!=='undefined'&&source instanceof ImageBitmap)source.close();t.dispose()}
  for(const g of geos)g.dispose();
}
const mm=(m:number)=>new Intl.NumberFormat('en-GB',{maximumFractionDigits:1}).format(Math.abs(m)<1e-7?0:m*1000);
function distance(fit:Fit,plane:Plane){
  const index=plane==='wall'?2:1,[min,max]=[fit.min[index],fit.max[index]];
  const edge=plane==='wall'?'Back of model':'Base of model',target=plane==='wall'?'wall':'floor';
  if(max<-.00005)return `Entirely behind the ${target} plane.`;
  if(min<-.00005)return `Intersects the ${target} plane by ${mm(-min)} mm.`;
  if(min>.00005)return `${edge} sits ${mm(min)} mm from the ${target} plane.`;
  return `${edge} is flush with the ${target} plane (within 0.05 mm).`;
}

export function GlbFit(){
  const [model,setModel]=useState<Model|null>(null);
  const [stats,setStats]=useState<(Fit&{id:number})|null>(null);
  const [plane,setPlane]=useState<Plane>('wall');
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  const [previewError,setPreviewError]=useState('');
  const [reset,setReset]=useState(0);
  const host=useRef<HTMLDivElement>(null);
  const seq=useRef(0);
  const calc=stats?.id===model?.id?stats:null;
  useEffect(()=>{
    if(!model||!host.current)return;
    let dead=false;let disposeAll:(()=>void)|undefined;
    async function render(){
      let releaseModel:(()=>void)|undefined;
      try{
        const [three,{GLTFLoader},{OrbitControls}]=await Promise.all([import('three'),import('three/addons/loaders/GLTFLoader.js'),import('three/addons/controls/OrbitControls.js')]);
        if(dead||!model||!host.current)return;
        const T=three,place=host.current;
        const manager=new T.LoadingManager();manager.setURLModifier(url=>{if(!/^(blob|data):/.test(url))throw Error('External resources are blocked.');return url});
        const gltf=await new GLTFLoader(manager).parseAsync(model.bytes,'');
        releaseModel=()=>dispose(gltf.scene);
        if(dead||!place.isConnected){releaseModel();return}
        const scene=new T.Scene();scene.background=new T.Color('#1d201e');scene.add(gltf.scene);gltf.scene.updateMatrixWorld(true);
        const box=new T.Box3().setFromObject(gltf.scene,true),size=box.getSize(new T.Vector3()),center=box.getCenter(new T.Vector3());
        if(box.isEmpty()||![...box.min.toArray(),...box.max.toArray()].every(Number.isFinite))throw Error('No measurable geometry in the default scene.');
        let meshes=0;gltf.scene.traverse(o=>{if((o as {isMesh?:boolean}).isMesh)meshes++});
        setStats({id:model.id,min:box.min.toArray(),max:box.max.toArray(),size:size.toArray(),meshes});
        const span=Math.max(.04,size.length());
        const renderer=new T.WebGLRenderer({antialias:true,alpha:false});
        const grid=new T.GridHelper(span*2.5,16,'#595f50','#3d463d');
        if(plane==='wall')grid.rotation.x=Math.PI/2;
        const axes=new T.AxesHelper(span*.36);
        const bbox=new T.Box3Helper(box,'#cbd173');
        const pivot=new T.Mesh(new T.SphereGeometry(span*.013,12,8),new T.MeshBasicMaterial({color:'#e6ee39',depthTest:false}));pivot.renderOrder=5;
        scene.add(grid,axes,bbox,pivot,new T.HemisphereLight('#e9f0fc','#555040',2.4));
        const lamp=new T.DirectionalLight('#fff0d9',2.4);lamp.position.set(3,4,5);scene.add(lamp);
        renderer.setPixelRatio(Math.min(1.7,window.devicePixelRatio||1));
        renderer.domElement.setAttribute('aria-label','3D preview with mesh bounds, reference grid and origin marker');
        place.replaceChildren(renderer.domElement);
        const camera=new T.PerspectiveCamera(39,1,Math.max(.0001,span/1000),span*100+center.length());
        camera.position.copy(center).add(new T.Vector3(.86,.55,1.60).multiplyScalar(span));
        const orbit=new OrbitControls(camera,renderer.domElement);orbit.target.copy(center);orbit.enableDamping=true;orbit.enablePan=true;orbit.update();
        let visible=false;
        const watcher=new IntersectionObserver(([entry])=>{
          visible=Boolean(entry?.isIntersecting);
          renderer.setAnimationLoop(visible?()=>{orbit.update();renderer.render(scene,camera)}:null);
        });
        watcher.observe(place);
        const resize=new ResizeObserver(()=>{const w=Math.max(1,place.clientWidth),h=Math.max(1,place.clientHeight);camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false)});
        resize.observe(place);
        disposeAll=()=>{watcher.disconnect();resize.disconnect();orbit.dispose();renderer.setAnimationLoop(null);dispose(scene);renderer.dispose();renderer.domElement.remove()};
      }catch(e){
        releaseModel?.();
        if(!dead)setPreviewError(e instanceof Error&&/WebGL/i.test(e.message)?'Interactive preview needs WebGL.':e instanceof Error?e.message:'Could not preview this GLB.');
      }
    }
    void render();
    return()=>{dead=true;disposeAll?.()};
  },[model,plane,reset]);

  async function apply(blob:Blob,name:string){
    if(blob.size>MAX)throw Error('Choose a GLB smaller than 24 MiB.');
    const bytes=await blob.arrayBuffer();checkGlb(bytes);setPreviewError('');setModel({name,bytes,id:++seq.current});
  }
  async function choose(file?:File){
    if(!file||busy)return;setError('');setBusy(true);
    try{if(!/\.glb$/i.test(file.name))throw Error('Choose a .glb file.');await apply(file,file.name)}
    catch(e){setError(e instanceof Error?e.message:'Couldn’t read that GLB.')}finally{setBusy(false)}
  }
  async function demo(){
    setBusy(true);setError('');
    try{const r=await fetch('/workbench/goods-in-sample.glb');if(!r.ok)throw Error('The sample couldn’t load.');await apply(await r.blob(),'Goods In · WrongGoods sample')}
    catch(e){setError(e instanceof Error?e.message:'The sample couldn’t load.')}finally{setBusy(false)}
  }
  return <div className="wg-bench-tool">
    <div className="wg-bench-controls" onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();void choose(e.dataTransfer.files[0])}}>
      <h3>Measure a static prop</h3>
      <div className="wg-picker"><label htmlFor="fit-glb"><strong>{model?'Replace model':'Choose a GLB'}</strong><span>or drop it here · self-contained glTF 2.0 · up to 24 MiB</span></label>
      <input id="fit-glb" type="file" accept=".glb,model/gltf-binary" disabled={busy} onChange={e=>{void choose(e.currentTarget.files?.[0]);e.currentTarget.value=''}}/></div>
      <div className="wg-tool-actions wg-picker-actions"><button type="button" className="text-link" onClick={demo} disabled={busy}>Try the Goods In model</button>{model&&<button type="button" className="text-link" disabled={busy} onClick={()=>{setModel(null);setStats(null);setError('');setPreviewError('')}}>Clear model</button>}</div>
      {error&&<p role="alert" className="wg-bench-error">{error}</p>}
      <p className="wg-active-file" role="status">{busy?'Reading model…':model?model.name:''}</p>
      {calc&&<dl className="wg-bench-spec"><div><dt>Width X</dt><dd>{mm(calc.size[0])} mm</dd></div><div><dt>Height Y</dt><dd>{mm(calc.size[1])} mm</dd></div><div><dt>Depth Z</dt><dd>{mm(calc.size[2])} mm</dd></div><div><dt>Mesh nodes</dt><dd>{calc.meshes}</dd></div><div><dt>Min from origin</dt><dd>{calc.min.map(mm).join(', ')} mm (X, Y, Z)</dd></div></dl>}
      <p className="wg-tool-help">Measurements use the exported default scene with transforms applied. The yellow dot is scene origin (0, 0, 0), not a game engine’s imported pivot.</p>
    </div>
    <div className="wg-bench-stage">
      <div className="wg-tool-actions"><label htmlFor="fit-plane">Reference plane</label><select id="fit-plane" value={plane} onChange={e=>{setPreviewError('');setPlane(e.currentTarget.value as Plane)}}><option value="wall">Wall · Z = 0</option><option value="floor">Floor · Y = 0</option></select><button type="button" className="text-link" disabled={!model} onClick={()=>{setPreviewError('');setReset(v=>v+1)}}>Reset view</button></div>
      <div className="wg-fit-preview" ref={host} aria-label="Model preview"/>
      {!model&&<p className="wg-tool-help">Load a model to see its bounds and origin.</p>}
      {previewError&&<p className="wg-bench-error" role="alert">{previewError}{calc?' Measurements are still available.':''}</p>}
      {calc&&<p className="wg-fit-result">{distance(calc,plane)}</p>}
      <p className="wg-tool-help">Drag to orbit. Scroll or pinch to zoom. Reference planes don’t change the exported model.</p>
    </div>
  </div>
}
