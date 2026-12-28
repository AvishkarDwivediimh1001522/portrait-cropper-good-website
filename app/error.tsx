"use client";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <>
      <h1>Something broke</h1>
      <p className="mb-8 mt-3 text-muted">Your photos were not sent anywhere. Try again.</p>
      <button type="button" onClick={reset} className="btn btn-solid">Try again</button>
    </>
  );
}
