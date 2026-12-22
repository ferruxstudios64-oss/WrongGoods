/* Native internal links preserve fragments and the existing Workbench behavior. */
/* eslint-disable @next/next/no-html-link-for-pages */
import type { Metadata } from "next";

export const metadata: Metadata={title:'Field Notes',description:'Environment art tutorials, technical breakdowns and fictional dispatches from Keldmere.',alternates:{canonical:'/field-notes'}};
export default function Page(){ return <main className="wg-studio container" id="main">
<div className="page-head"><div><p className="label">From the yard / Environment art</p><h1>Field Notes.</h1></div><p>Environment art tutorials, technical breakdowns and dispatches from Keldmere.</p></div>
<section className="notes-feature"><img src="/images/depot/pack-inventory.webp" alt="Actual depot signs and zinc mounting bracket" /><div><span className="label signal">Tutorial / Godot</span><h2>Why your wall props float.</h2><p>A wall prop can look flush from the front and still be floating. Check the origin, find the mounting face and fix the gap.</p><a className="button" href="https://wronggoods.itch.io/british-depot-signs/devlog/1857700/why-your-wall-props-float-in-godot">Read tutorial</a></div></section>
<div className="section-heading"><h2>Before Six at Keldmere.</h2><p className="quiet">Fictional depot / AI-assisted campaign stills</p></div>
<section className="journal"><figure><img src="/images/depot/gatehouse.webp" alt="Driver presenting paperwork at an industrial gatehouse" /><figcaption><span className="label">05:42 / Gatehouse</span><p>Paperwork goes through the hatch.</p></figcaption></figure><figure><img src="/images/depot/staff-entrance.webp" alt="Worker with a flask approaching the staff entrance" /><figcaption><span className="label">05:48 / Staff entrance</span><p>Own flask. The kettle’s had it.</p></figcaption></figure></section>
</main>; }
