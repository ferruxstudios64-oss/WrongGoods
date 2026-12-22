import type {Metadata} from 'next';
import {ArrowUpRight} from 'lucide-react';
import {WorkbenchNav} from './workbench-nav';
import {TextureBench} from './texture-bench';
import {MaterialPacker} from './material-packer';
import {WearBench} from './wear-bench';
import {GlbFit} from './glb-fit';

export const metadata:Metadata={
  title:'Workbench',
  description:'Free game asset tools for texture transparency, glTF material channel packing GLB scale and fit, and exclusive WrongGoods asset conditions. All processing stays in your browser.'
};
export default function Workbench(){
  return <main id="main" className="wg-bench wg-workshop wg-workshop-focus">
    <header className="wg-station-header">
      <p className="eyebrow">WrongGoods / Free game asset tools</p>
      <h1>THE WORKBENCH.</h1>
      <p>Four browser tools to check and prepare game assets.</p>
      <p className="wg-bench-privacy">No account. Your files stay in this browser.</p>
    </header>
    <div className="wg-station-layout"><WorkbenchNav/><div className="wg-station-content">

    <section className="wg-tool-section" id="textures" aria-labelledby="textures-title">
      <p className="eyebrow">01 / Textures</p><h2 id="textures-title">Texture Bench</h2>
      <p className="wg-tool-intro">Preview transparent edges and export a padded PNG without stretching the artwork.</p>
      <TextureBench/>
      <p className="wg-tool-help">Only pad when your target needs it. Padding changes UV placement, so check existing model mapping.</p>
    </section>

    <section className="wg-tool-section" id="materials" aria-labelledby="materials-title">
      <p className="eyebrow">02 / Materials</p><h2 id="materials-title">Material Packer</h2>
      <p className="wg-tool-intro">Pack ambient occlusion, roughness and metallic into the red, green and blue channels of one glTF ORM texture.</p>
      <MaterialPacker/>
    </section>

    <section className="wg-tool-section" id="props" aria-labelledby="props-title">
      <p className="eyebrow">03 / Static 3D props</p><h2 id="props-title">GLB Fit Check</h2>
      <p className="wg-tool-intro">Check a model’s dimensions and see whether it floats or cuts through a reference wall or floor.</p>
      <GlbFit/>
    </section>

    <section className="wg-tool-section" id="wear" aria-labelledby="wear-title">
      <p className="eyebrow">04 / Asset conditions</p><h2 id="wear-title">Wear Bench</h2>
      <p className="wg-tool-intro">Same asset. Different history. Exclusive to WrongGoods Wear Ready models. Choose an authored condition and export a standalone GLB.</p>
      <WearBench/>
    </section>
    </div></div>
    <aside className="wg-bench-links">
      <p>Wear Bench is exclusive to the original Wear Ready GLBs in <a href="https://wronggoods.itch.io/trade-units?utm_source=wronggoods.com&amp;utm_medium=referral&amp;utm_campaign=trade_units&amp;utm_content=workbench">Trade Units</a>. Choose a finish and export an independent GLB.</p>
      <p>Take the example into your engine. The <a href="https://wronggoods.itch.io/british-depot-signs?utm_source=wronggoods.com&amp;utm_medium=referral&amp;utm_campaign=british_depot_signs&amp;utm_content=workbench">free Goods In sample on itch.io</a> includes the matching GLB and PNG under <strong>Download demo</strong>.</p>
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- Use a browser-native link rather than the site router. */}
      <a href="/store" className="text-link">Browse the asset packs <ArrowUpRight size={14} aria-hidden="true"/></a>
    </aside>
  </main>
}
