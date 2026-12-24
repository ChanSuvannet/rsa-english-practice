// A page or list with nothing to show yet: says why, and where to go next.
import Link from "next/link";
import { Icon, type IconName } from "./Icon";
import styles from "./EmptyState.module.css";

type Props = { icon: IconName; title: string; as?: "h1" | "h2"; children: React.ReactNode; /** [label, address]; the first one is the main button */ actions: [string, string][] };

export function EmptyState({ icon, title, as: Title = "h2", children, actions }: Props) {
  return (
    <section className={styles.box}>
      <span className={styles.ico}><Icon name={icon} size={30} /></span>
      <Title className={styles.title}>{title}</Title>
      <div className={styles.text}>{children}</div>
      {actions.length > 0 && (
        <div className={styles.row}>
          {actions.map(([label, href], i) => <Link key={href} className={i ? "btn" : "btn primary"} href={href}>{label}</Link>)}
        </div>
      )}
    </section>
  );
}
