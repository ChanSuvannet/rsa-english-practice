import { EmptyState } from "@/components/EmptyState";

export default function NotFound() {
  return (
    <main className="narrow">
      <EmptyState as="h1" icon="compass" title="Page not found"
        actions={[["Go to the home page", "/"], ["Courses", "/#course"], ["Practice papers", "/#papers"], ["Find my level", "/placement"]]}>
        <p>There is no page at this address. It may be typed wrong, or the page has moved.</p>
        <p lang="km">រកមិនឃើញទំព័រនេះទេ។</p>
      </EmptyState>
    </main>
  );
}
