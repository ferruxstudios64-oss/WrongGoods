import type {Metadata} from 'next';
import Link from 'next/link';
import {ArrowDown,ArrowUpRight} from 'lucide-react';
import {LaunchSignup} from '@/components/customer-forms';

const listing='https://wronggoods.itch.io/british-depot-signs';
const tradeUnits='https://wronggoods.itch.io/trade-units';
const tradeUrl=(content:string)=>`${tradeUnits}?utm_source=wronggoods.com&utm_medium=referral&utm_campaign=trade_units&utm_content=${content}`;
const listingUrl=(content:string)=>`${listing}?utm_source=wronggoods.com&utm_medium=referral&utm_campaign=british_depot_signs&utm_content=${content}`;

export const metadata:Metadata={
  title:{absolute:'WrongGoods | Keldmere Trade Estate game assets'},
  description:'British industrial game assets: Trade Units and British Depot Signs, with four free Workbench tools. Build a believable trade estate.',
  alternates:{canonical:'/'},
  openGraph:{
    title:'WrongGoods | Keldmere Trade Estate Series',
    description:'Four British trade units and nine depot signs. Available now, with a free Goods In sample and the exclusive Wear Bench.',
    url:'/',
    images:[{url:'/images/depot/goods-in.webp',width:960,height:1200,alt:'Goods In at the fictional Keldmere depot before dawn'}]
  }
};

export default function Home(){
  return <main id="main" className="wg-home-release">
    <section className="wg-release-hero" id="available" aria-labelledby="depot-heading">
      <div className="wg-release-copy">
        <p className="eyebrow release-status"><span aria-hidden="true"/> Available now / Vol. 01</p>
        <h1 id="depot-heading"><span>British</span><span>Depot Signs.</span></h1>
        <p className="wg-release-kicker">The first shift starts here.</p>
        <p className="wg-release-intro">Nine weathered 3D signs from one fictional British loading yard. From Goods In to the staff door, they look like they’ve all been bolted to the same depot.</p>
        <div className="wg-release-actions">
          <a className="button" href={listingUrl('hero_pack')}>Get the pack on itch.io <ArrowUpRight size={18} aria-hidden="true"/></a>
          <a className="text-link" href="#free-sample">Try Goods In free <ArrowDown size={15} aria-hidden="true"/></a>
          <a className="text-link" href="#trade-units">New: Trade Units <ArrowDown size={15} aria-hidden="true"/></a>
        </div>
        <p className="wg-spec-line">$4.99 USD <span aria-hidden="true">/</span> GLB · PNG · BLENDER</p>
      </div>
      <figure className="wg-release-art">
        <img src="/images/depot/goods-in.webp" width="960" height="1200" alt="A driver follows the blue Goods In arrow into Keldmere’s rain-soaked yard before dawn." fetchPriority="high"/>
        <figcaption><span>05:42 / Before Six at Keldmere</span><span>AI-assisted campaign still</span></figcaption>
      </figure>
    </section>

    <section id="trade-units" className="wg-release-manifest" aria-labelledby="trade-units-heading">
      <div className="wg-pack-copy">
        <p className="eyebrow">Available now / Keldmere Trade Estate Series</p>
        <h2 id="trade-units-heading">TRADE UNITS.</h2>
        <p>Four ready-built British industrial exteriors, 21 modular parts and three individually authored conditions per building. Same asset. Different history.</p>
        <dl><div><dt>04</dt><dd>Ready-built buildings, full and compact GLB</dd></div><div><dt>21</dt><dd>Individual modular parts</dd></div><div><dt>03</dt><dd>Wear Ready conditions per building</dd></div></dl>
        <p className="wg-detail">$8.99 USD / GLB · BLENDER · GODOT 4.8 PRACTICE YARD. Includes editable sources and scan-derived PBR materials. The Wear Bench accepts original WrongGoods Wear Ready GLBs only.</p>
        <div className="wg-release-actions"><a href={tradeUrl('homepage_pack')} className="button dark">Get Trade Units <ArrowUpRight size={18} aria-hidden="true"/></a><a className="text-link" href="/workbench#wear">Open Wear Bench <ArrowUpRight size={15} aria-hidden="true"/></a></div>
      </div>
      <figure className="wg-pack-figure"><img src="/images/trade-units.webp" width="1200" height="783" loading="lazy" alt="Actual slate loading depot and worn teal loading depot from the Trade Units pack in a staged industrial yard."/><figcaption>Actual models / Blender render · stage and separate sign not included</figcaption></figure>
    </section>

    <section id="free-sample" className="wg-release-sample" aria-labelledby="sample-heading">
      <div>
        <p className="eyebrow">01 / Free download</p>
        <h2 id="sample-heading">ONE SIGN.<br/>NO GUESSWORK.</h2>
        <p>Try the right-arrow Goods In sign in your own scene. The free sample includes the same GLB and transparent PNG you’ll get in the full pack.</p>
      </div>
      <div className="wg-sample-action">
        <a className="button" href={listingUrl('free_sample')}>Get the free sample on itch.io <ArrowUpRight size={18} aria-hidden="true"/></a>
        <p>Look for <strong>Download demo</strong> below Purchase. No purchase required.</p>
      </div>
    </section>

    <section id="pack" className="wg-release-manifest" aria-labelledby="pack-heading">
      <div className="wg-pack-copy">
        <p className="eyebrow">02 / Release manifest</p>
        <h2 id="pack-heading">WHAT’S IN<br/>THE PACK.</h2>
        <p>Goods In and Despatch in both directions, Loading Bays 03 and 04, Drivers Report to Gatehouse, Staff Entrance and Yard Gate 02.</p>
        <dl><div><dt>10</dt><dd>GLBs, including one reusable wall fixing</dd></div><div><dt>09</dt><dd>Transparent PNG sign faces</dd></div><div><dt>01</dt><dd>Editable Blender file with packed textures</dd></div></dl>
        <p className="wg-detail">Verified imports in Blender 4.3 and Godot 4.7. Other engines untested. Includes a quick-start guide and licence for personal and commercial projects. Vehicles and environments aren’t included.</p>
        <a className="text-link" href={listingUrl('manifest_pack')}>See the full pack on itch.io <ArrowUpRight size={15} aria-hidden="true"/></a>
      </div>
      <figure className="wg-pack-figure">
        <img src="/images/depot/pack-inventory.webp" width="1150" height="995" alt="Pack inventory showing the nine included signs in blue, yellow, green and red and a zinc wall fixing." loading="lazy"/>
        <figcaption>Actual assets / Blender render</figcaption>
      </figure>
    </section>

    <section className="wg-field-notes" aria-labelledby="field-heading">
      <div className="wg-field-head"><div><p className="eyebrow">03 / Field notes</p><h2 id="field-heading">BEFORE SIX<br/>AT KELDMERE.</h2></div><p>The paperwork goes through first.<br/>Someone’s brought their own tea.</p></div>
      <div className="wg-field-grid">
        <figure><img src="/images/depot/gatehouse.webp" width="640" height="800" loading="lazy" alt="A driver passes a docket through the open Keldmere gatehouse hatch beside the registration sign."/><figcaption>01 / The gatehouse</figcaption></figure>
        <figure><img src="/images/depot/staff-entrance.webp" width="640" height="800" loading="lazy" alt="A worker in orange hi-vis carries a metal flask through the marked Staff Entrance."/><figcaption>02 / Staff entrance</figcaption></figure>
      </div>
      <p className="wg-detail">AI-assisted campaign scenes set in a fictional depot, not previews of included environments.</p>
    </section>

    <section className="wg-tools-teaser" aria-labelledby="tools-heading">
      <div><p className="eyebrow">04 / Free tools</p><h2 id="tools-heading">THE WORKBENCH.</h2><p>Check a decal, pack a material, measure a 3D prop or choose a condition on a WrongGoods Wear Ready model. Four free tools, no account or uploads.</p></div>
      <a href="/workbench" className="button">Open the Workbench <ArrowUpRight size={18} aria-hidden="true"/></a>
    </section>

    <section className="wg-release-next" id="upcoming" aria-labelledby="next-heading">
      <div className="wg-next-copy" id="idea">
        <p className="eyebrow">05 / In development</p>
        <h2 id="next-heading">WHAT’S<br/>TAKING SHAPE.</h2>
        <p>WrongGoods builds the details that make an invented place feel occupied: its signs, its packaging and the paperwork nobody reads.</p>
        <div className="wg-next-card"><p className="eyebrow">In development / Not yet for sale</p><h3>DAYSHIFT.</h3><p>A fictional British corner shop, from the fascia outside to the receipts left on the counter. No release date announced.</p></div>
        <Link className="text-link" href="/about">About the label <ArrowUpRight size={15} aria-hidden="true"/></Link>
      </div>
      <figure className="wg-next-art">
        <img src="/images/dayshift.webp" width="1536" height="1024" loading="lazy" alt="Concept image of DAYSHIFT, a fictional British neighbourhood convenience shop."/>
        <figcaption>DAYSHIFT / AI-assisted concept study</figcaption>
      </figure>
    </section>

    <LaunchSignup/>
    <section className="contact-strip" id="audience">
      <div><span className="eyebrow">DIRECT LINE / NO HOLD MUSIC</span><h2>BUILDING SOMETHING<br/>THAT DOESN’T EXIST?</h2></div>
      <Link className="button dark" href="/contact">Tell us about it <ArrowUpRight size={18} aria-hidden="true"/></Link>
    </section>
  </main>
}
