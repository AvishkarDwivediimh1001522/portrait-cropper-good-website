import type { Metadata } from "next";
import Crumbs from "../components/Crumbs";
import Disclosure from "../components/Disclosure";

export const metadata: Metadata = { title: "About" };

export default function About() {
  return (
    <>
      <Crumbs page="about" />
      <h1>About</h1>
      <p className="mb-10 mt-3 text-lg text-muted">A small tool that does one job on your own device.</p>
      <div className="border-t border-line">
        <Disclosure title="Are my photos uploaded?">No. Your browser reads, crops and compresses each photo itself. The server only sends you the app.</Disclosure>
        <Disclosure title="How is the photo cropped?">From the centre. Wide photos lose equal amounts from the left and right, tall ones from the top and bottom.</Disclosure>
        <Disclosure title="What size do I get?">A JPEG up to 1600 × 2400 pixels and under 1.90 MB. Small photos are never enlarged.</Disclosure>
        <Disclosure title="Do iPhone photos work?">Yes. HEIC files are converted in your browser and rotated the right way up. Transparent PNGs get a white background.</Disclosure>
        <Disclosure title="Where are my results kept?">Only in this tab. Download what you need before closing or reloading it.</Disclosure>
      </div>
    </>
  );
}
