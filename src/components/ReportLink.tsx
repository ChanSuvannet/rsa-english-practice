import { issueUrl } from "@/lib/site";

export function ReportLink({ title }: { title: string }) {
  return (
    <p style={{ marginTop: 28, fontSize: ".9rem" }} className="muted">
      Found a wrong answer or a typo? <a href={issueUrl(title)}>Report a mistake</a>
    </p>
  );
}
