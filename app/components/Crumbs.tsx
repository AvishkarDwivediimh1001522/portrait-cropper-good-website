import Link from "next/link";

export default function Crumbs({ page }: { page?: string }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-5 text-sm text-muted">
      <Link href="/" className="hover:text-ink">/home</Link>
      {page && <span aria-current="page"> / {page}</span>}
    </nav>
  );
}
