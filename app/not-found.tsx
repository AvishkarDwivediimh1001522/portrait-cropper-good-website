import Link from "next/link";

export default function NotFound() {
  return (
    <>
      <h1>Page not found</h1>
      <p className="mb-8 mt-3 text-muted">This address does not exist.</p>
      <Link href="/" className="btn btn-solid">Crop a photo</Link>
    </>
  );
}
