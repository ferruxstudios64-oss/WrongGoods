/* Native internal links preserve fragments and the existing Workbench behavior. */
/* eslint-disable @next/next/no-html-link-for-pages */
import type { Metadata } from "next";
import {StoreCatalogue} from "../studio-interactive";
export const metadata: Metadata={title:'Store',description:'Browse the Keldmere Trade Estate series: British Depot Signs, Trade Units, Yard Hardware and free resources.',alternates:{canonical:'/store'}};
export default function Page(){ return <main className="wg-studio container" id="main"><div className="market-intro store-intro"><div><p className="label signal">WrongGoods / Asset catalogue</p><h1>The goods.</h1></div><p>Explore environment art packs and free resources by series.</p></div><StoreCatalogue /><div className="roadmap" id="upcoming"><img src="/images/dayshift.webp" alt="Dayshift AI-assisted concept image" /><div><span className="label">In development / Concept study</span><h3>DAYSHIFT</h3><p>A fictional British corner shop. In development, not yet available.</p></div><span className="label">No release date</span></div></main>; }
