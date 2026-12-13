// Renders HTML written by the course authors in this repository (trusted content, not user input).
export function Html({ html, className = "", inline = false }: { html: string; className?: string; inline?: boolean }) {
  const Tag = inline ? "span" : "div";
  return <Tag className={`${inline ? "" : "html-block "}${className}`.trim()} dangerouslySetInnerHTML={{ __html: html }} />;
}
