/* Native internal links preserve fragments and the existing Workbench behavior. */
/* eslint-disable @next/next/no-html-link-for-pages */
import type { Metadata } from "next";
import { CheckoutButton } from "../../studio-interactive";
import { yardHardwareStock } from "../../yard-hardware-stock";
export const metadata: Metadata={title:"Yard Hardware",description:"14 British industrial yard props, 42 GLB LOD variants, editable Blender source and native Godot scenes.",alternates:{canonical:"/store/yard-hardware"}};
export default function Page(){
 return <main className="wg-studio container" id="main">
  <div className="bread"><a href="/store">Store</a> / Keldmere Trade Estate / Yard Hardware</div>
  <section className="detail">
   <figure><img src="/images/yard-hardware-cover.jpg" alt="Actual Yard Hardware models including bollards, wheel chock, bumper, wheel guide and speed ramp" /><figcaption>Actual pack models. Studio floor and scene dressing are not included.</figcaption></figure>
   <div className="detail-copy"><span className="label signal">Available now / Keldmere series</span><h1>Yard Hardware.</h1><p>Fourteen everyday British industrial yard props. Bolt-down bollards, modular pedestrian rails, loading bay fittings and traffic-calming hardware, made to work independently or alongside the Keldmere series.</p>
    <div className="detail-price"><strong>$6.99 USD</strong><CheckoutButton slug="yard-hardware" price="6.99" /></div>
    <dl><div><dt>Models</dt><dd>14 distinct props • 42 GLBs (LOD0/1/2)</dd></div><div><dt>Materials</dt><dd>Embedded PBR maps with localised wear</dd></div><div><dt>Source</dt><dd>Editable Blender scenes and textures</dd></div><div><dt>Godot</dt><dd>14 native scenes with static collision, manual LOD selection</dd></div><div><dt>Tested</dt><dd>Blender 4.3 and Godot 4.8; Unreal and Unity not verified</dd></div></dl>
    <p className="spec">GLB, Blender and Godot downloads included in one purchase. Payment and delivery through itch.io. Standalone GLBs do not include automatic collision or LOD switching.</p>
    <a className="button alt" href="#inventory">See all 14 props</a>
   </div>
  </section>
  <section id="inventory" className="hardware-inventory" aria-labelledby="inventory-title">
   <div className="market-section"><div><span className="label signal">Actual released assets / v1.0</span><h2 id="inventory-title">What&apos;s in the pack.</h2></div><span className="label">14 props / 42 GLBs</span></div>
   <p className="quiet">Nominal bounding dimensions (X × Y × Z, metres) from exported models. Rail bay lengths are nominal post-centre pitches. Game artwork, not safety or engineering specifications.</p>
   <div className="hardware-inventory-grid">{yardHardwareStock.map(asset=><article key={asset.id}><span className="label">{asset.id}</span><h3>{asset.name}</h3><p>{asset.dimensions.join(" × ")} m</p><small>LOD triangles: {asset.triangles.map(n=>n.toLocaleString("en-GB")).join(" / ")}</small></article>)}</div>
  </section>
 </main>;
}
