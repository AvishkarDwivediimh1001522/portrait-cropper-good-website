const email = "work.avishkardwivedi17062004@gmail.com";

export default function Footer() {
  return (
    <footer className="border-t border-line text-sm text-muted">
      <div className="shell flex flex-col gap-2 py-8 sm:flex-row sm:justify-between">
        <p>Created by @avishkardwivedi</p>
        <a href={`mailto:${email}`} className="break-all hover:text-ink">{email}</a>
      </div>
    </footer>
  );
}
