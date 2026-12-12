import type {Metadata} from 'next';
import Link from 'next/link';
import {ArrowUpRight} from "lucide-react";
import {TextureBench} from './texture-bench';
export const metadata:Metadata={
  title:'Texture Bench',
  description:'Check texture dimensions, preview transparency and pad decals to power-of-two sizes without stretching. Free and runs in your browser.'
};
export default function Workbench(){
  return <main id="main" className="wg-bench">
    <header><p className="eyebrow">WrongGoods / Free workshop tool 001</p><h1>TEXTURE BENCH.</h1><p>Check a texture before you put it in a game. Preview the alpha edges, see the pixel dimensions and export transparent padding without stretching the artwork.</p><p className="wg-bench-privacy">Your files stay in your browser. No account or upload.</p></header>
    <TextureBench/>
    <aside className="wg-bench-links">
      <p>Need something to test in-engine? The <a href="https://wronggoods.itch.io/british-depot-signs?utm_source=wronggoods.com&amp;utm_medium=referral&amp;utm_campaign=british_depot_signs&amp;utm_content=workbench">free Goods In sample on itch.io</a> includes the matching GLB and PNG. Look for <strong>Download demo</strong>.</p>
      <p><strong>Padding isn’t mandatory.</strong> Only use it when your engine, texture settings or target platform needs it. Padding changes UV placement, so check existing model mapping.</p>
      <Link href="/#available" className="text-link">Back to the depot pack <ArrowUpRight size={14} aria-hidden="true"/></Link>
    </aside>
  </main>
}
