import Link from "next/link";

export default function NotFound() {
  return (
    <main className="narrow" style={{ padding: "60px 18px" }}>
      <h1>Page not found</h1>
      <p className="muted">This page does not exist – maybe the lesson has not been written yet.</p>
      <Link className="btn primary" href="/">Go to the home page</Link>
    </main>
  );
}
