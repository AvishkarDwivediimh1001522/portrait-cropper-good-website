import type { Metadata } from "next";
import Crumbs from "../components/Crumbs";
import CopyEmail from "./CopyEmail";

export const metadata: Metadata = { title: "Contact" };
const email = "work.avishkardwivedi17062004@gmail.com";

export default function Contact() {
  return (
    <>
      <Crumbs page="contact" />
      <h1>Contact</h1>
      <p className="mb-10 mt-3 text-lg text-muted">Questions or a photo that would not work? Write to me.</p>
      <div className="flex flex-col items-start gap-5 border-y border-line py-8">
        <a href={`mailto:${email}`} className="break-all text-xl sm:text-2xl">{email}</a>
        <CopyEmail email={email} />
      </div>
    </>
  );
}
