import type {Metadata} from "next";
import {LaunchSignup} from "@/components/customer-forms";
export const metadata:Metadata={title:"Release updates",description:"Get notified when new WrongGoods asset packs are released.",alternates:{canonical:"/updates"}};
export default function Updates(){return <main id="main"><LaunchSignup/></main>}
