import Crumbs from "./components/Crumbs";
import DropZone from "./components/DropZone";
import Results from "./components/Results";

export default function Home() {
  return (
    <>
      <Crumbs />
      <h1>Portrait crop</h1>
      <p className="mb-10 mt-3 text-lg text-muted">4:6, under 2 MB. Your photos stay on your device.</p>
      <DropZone />
      <Results />
    </>
  );
}
