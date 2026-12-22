// Workbench Wear Bench: client-side GLB variant selection, no upload, no paid API.
// Only original catalogued WrongGoods Wear Ready files are accepted by the UI.
// The hash catalogue identifies the shipped files, not a purchase entitlement.
// Exports are ordinary glTF with selected materials and no website dependency.
const EXT="KHR_materials_variants";
const GLB=0x46546c67, JSON_TYPE=0x4e4f534a, BIN=0x004e4942;
const align=n=>(n+3)&~3;
export function parseGlb(input){
 const a=input instanceof Uint8Array?input:new Uint8Array(input);
 const v=new DataView(a.buffer,a.byteOffset,a.byteLength);
 if(a.byteLength<28||v.getUint32(0,true)!==GLB||v.getUint32(4,true)!==2||v.getUint32(8,true)!==a.byteLength)throw Error("Not a complete GLB 2.0 file.");
 const n=v.getUint32(12,true),b=20+n;
 if(n%4||b+8>a.byteLength||v.getUint32(16,true)!==JSON_TYPE||v.getUint32(b+4,true)!==BIN||b+8+v.getUint32(b,true)!==a.byteLength)throw Error("Unsupported GLB chunk layout.");
 const doc=JSON.parse(new TextDecoder().decode(a.subarray(20,b)).trim());
 if(doc.buffers?.length!==1||doc.buffers[0].uri||doc.images?.some(x=>x.uri!==undefined))throw Error("Use a self-contained GLB.");
 if(doc.asset?.version!=="2.0"||!Array.isArray(doc.meshes)||!Array.isArray(doc.accessors)||doc.accessors.reduce((n,a)=>n+(a.count??0),0)>8_000_000)throw Error("Choose a supported static glTF 2.0 model.");
 if(doc.skins?.length||doc.animations?.length)throw Error("Wear Bench currently supports static models.");
 const blob=a.subarray(b+8);
 if(doc.buffers[0].byteLength>blob.length||doc.bufferViews?.some(q=>q.buffer!==0||!Number.isSafeInteger(q.byteLength)||q.byteLength<0||(q.byteOffset??0)<0||(q.byteOffset??0)+q.byteLength>blob.length))throw Error("Invalid embedded buffer.");
 return {doc,blob};
}
export function inspect(input){
 const {doc}=parseGlb(input), list=doc.extensions?.[EXT]?.variants??[];
 const tag=doc.asset?.extras?.wronggoodsWear;
 return {profiles:list.map(x=>String(x.name)),wronggoods:tag?.schema===1,asset:tag?.assetId??null,series:tag?.series??null,pack:tag?.pack??null,default:tag?.default??null,meshCount:doc.meshes?.length??0};
}
// File fingerprints only: no paid asset data or customer details in the site.
const approvedWearFiles=new Set([
 "16d778277b510d97e7b3c550caed28eeca91be488c61afdd4471b432c1f324ba",
 "b22ab3bff61ff35305b679c3478cb181ac745239e3339c0b3528ef3a1ae9496d",
 "fafe32f2ce6d84ce35faeb6cd4840896f7180fe9bbf9b352c7ef04cafa88970b",
 "cbbd42c5cc7fe3abffade902855d246d075f5c98d88ba68490957ca9420c80f1"
]);
export async function verifyWrongGoodsModel(input){
 const bytes=input instanceof Uint8Array?input:new Uint8Array(input);
 if(!globalThis.crypto?.subtle)throw Error("Wear Bench requires a secure browser connection.");
 const digest=await globalThis.crypto.subtle.digest("SHA-256",bytes);
 const fingerprint=Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,"0")).join("");
 if(!approvedWearFiles.has(fingerprint))throw Error("Wear Bench is exclusive to WrongGoods Wear Ready models. Use an original GLB from your pack’s Wear_Ready folder, not a standard or edited export.");
 const info=inspect(bytes);
 if(!info.wronggoods||info.profiles.length!==3||!["Clean","In Service","Heavy Wear"].every(n=>info.profiles.includes(n)))throw Error("This WrongGoods file has unsupported condition data.");
 return info;
}
const keysets=new Set(["KHR_texture_transform","KHR_materials_unlit","KHR_materials_emissive_strength","KHR_materials_ior","KHR_materials_specular","KHR_materials_clearcoat","KHR_materials_transmission","KHR_materials_volume","KHR_materials_sheen","KHR_materials_anisotropy","KHR_materials_iridescence","KHR_materials_dispersion","KHR_materials_variants"]);
export function exportVariant(input,selected){
 const {doc,blob}=parseGlb(input); const variants=doc.extensions?.[EXT]?.variants??[];
 if(!Number.isInteger(selected)||selected<0||selected>=variants.length)throw Error("This model does not provide that authored finish.");
 // Our v1 deliberately rejects plug-ins whose data might refer to removed resources.
 if((doc.extensionsUsed??[]).some(k=>!keysets.has(k)))throw Error("This model uses an unsupported extension. Keep the original GLB.");
 let changes=0;
 for(const mesh of doc.meshes??[])for(const p of mesh.primitives??[]){
  const ext=p.extensions?.[EXT];
  if(ext){const hits=ext.mappings.filter(m=>m.variants.includes(selected));if(hits.length>1)throw Error("Ambiguous material mapping.");if(hits.length){if(!doc.materials[hits[0].material])throw Error("Missing variant material.");if(p.material!==hits[0].material)changes++;p.material=hits[0].material;}
   delete p.extensions[EXT];if(!Object.keys(p.extensions).length)delete p.extensions;
  }
 }
 // Core material assignments are authoritative, so no optional variant support
 // is needed in the buyer's engine. Preserve original geometry byte-for-byte.
 delete doc.extensions[EXT];if(!Object.keys(doc.extensions).length)delete doc.extensions;
 for(const k of ["extensionsUsed","extensionsRequired"]){if(doc[k]){doc[k]=doc[k].filter(v=>v!==EXT);if(!doc[k].length)delete doc[k];}}
 const tag=doc.asset.extras?.wronggoodsWear;if(tag){doc.asset.extras.wronggoodsWearExport={schema:1,assetId:tag.assetId,finish:String(variants[selected].name)};delete doc.asset.extras.wronggoodsWear;}
 // Strip unselected variant materials and textures; maintain accessor indices.
 const usedMat=[...new Set((doc.meshes??[]).flatMap(m=>m.primitives.map(p=>p.material).filter(Number.isInteger)))].sort((a,b)=>a-b);
 const remap=(ids)=>new Map(ids.map((n,i)=>[n,i]));
 const matMap=remap(usedMat);doc.materials=usedMat.map(i=>doc.materials[i]);
 for(const m of doc.meshes)for(const p of m.primitives)if(Number.isInteger(p.material))p.material=matMap.get(p.material);
 const infos=[];function scan(obj){if(!obj||typeof obj!=="object")return;for(const [k,v] of Object.entries(obj)){if(k.toLowerCase().endsWith("texture")&&v&&typeof v==="object"&&Number.isInteger(v.index))infos.push(v);else scan(v);}}
 for(const m of doc.materials)scan(m);
 const usedTex=[...new Set(infos.map(x=>x.index))].sort((a,b)=>a-b);const texMap=remap(usedTex);
 doc.textures=usedTex.map(i=>doc.textures[i]);for(const v of infos)v.index=texMap.get(v.index);
 const usedImages=[...new Set(doc.textures.map(t=>t.source))].sort((a,b)=>a-b);const imMap=remap(usedImages);
 doc.images=usedImages.map(i=>doc.images[i]);for(const t of doc.textures)t.source=imMap.get(t.source);
 const usedViews=new Set();
 for(const a of doc.accessors??[]){if(Number.isInteger(a.bufferView))usedViews.add(a.bufferView);if(a.sparse){usedViews.add(a.sparse.indices.bufferView);usedViews.add(a.sparse.values.bufferView);}}
 for(const im of doc.images)usedViews.add(im.bufferView);
 const viewIds=[...usedViews].sort((a,b)=>a-b);const viewMap=remap(viewIds);
 const views=doc.bufferViews;let length=0;const chunks=[];
 doc.bufferViews=viewIds.map(id=>{const x=views[id];if(!x)throw Error("Invalid image or geometry buffer view.");length=align(length);let bytes=blob.subarray(x.byteOffset??0,(x.byteOffset??0)+x.byteLength);chunks.push([length,bytes]);const y={...x,byteOffset:length};length+=bytes.length;return y;});
 for(const a of doc.accessors??[]){if(Number.isInteger(a.bufferView))a.bufferView=viewMap.get(a.bufferView);if(a.sparse){a.sparse.indices.bufferView=viewMap.get(a.sparse.indices.bufferView);a.sparse.values.bufferView=viewMap.get(a.sparse.values.bufferView);}}
 for(const im of doc.images)im.bufferView=viewMap.get(im.bufferView);
 const padded=align(length);doc.buffers[0].byteLength=length;
 const raw=new TextEncoder().encode(JSON.stringify(doc)),jsonLen=align(raw.length);
 const result=new Uint8Array(28+jsonLen+padded);const out=new DataView(result.buffer);
 out.setUint32(0,GLB,true);out.setUint32(4,2,true);out.setUint32(8,result.length,true);out.setUint32(12,jsonLen,true);out.setUint32(16,JSON_TYPE,true);
 result.fill(32,20,20+jsonLen);result.set(raw,20);out.setUint32(20+jsonLen,padded,true);out.setUint32(24+jsonLen,BIN,true);
 for(const [offset,bytes] of chunks)result.set(bytes,28+jsonLen+offset);
 return {bytes:result,finish:String(variants[selected].name),changedPrimitives:changes,materialCount:doc.materials.length};
}
