import type {Metadata} from 'next';
import {ArrowUpRight} from 'lucide-react';
import {WorkbenchNav} from './workbench-nav';
import {TextureBench} from './texture-bench';
import {MaterialPacker} from './material-packer';
import {GlbFit} from './glb-fit';

export const metadata:Metadata={
  title:'Workbench',
  description:'Free game asset tools for texture transparency, glTF material channel packing and GLB scale and fit. All processing stays in your browser.'
};
export default function Workbench(){
  return <main id="main" className="wg-bench wg-workshop wg-workshop-focus">
    <header className="wg-station-header">
      <p className="eyebrow">WrongGoods / Free game asset tools</p>
      <h1>THE WORKBENCH.</h1>
      <p>Make the final checks before an asset goes into your engine.</p>
      <p className="wg-bench-privacy">No account. Your files stay in this browser.</p>
    </header>
    <WorkbenchNav/>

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

    <aside className="wg-bench-links">
      <p>Take the example into your engine. The <a href="https://wronggoods.itch.io/british-depot-signs?utm_source=wronggoods.com&amp;utm_medium=referral&amp;utm_campaign=british_depot_signs&amp;utm_content=workbench">free Goods In sample on itch.io</a> includes the matching GLB and PNG under <strong>Download demo</strong>.</p>
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- Use a browser-native link rather than the site router. */}
      <a href="/#available" className="text-link">Back to the depot pack <ArrowUpRight size={14} aria-hidden="true"/></a>
    </aside>
  </main>
}
