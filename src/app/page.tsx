import styles from "./page.module.css";

export default function HomePage() {
  return (
    <main className={styles.page}>
      <section className={styles.content} aria-labelledby="page-title">
        <p className={styles.label}>warlleys.dev</p>
        <h1 id="page-title">Portfólio em construção</h1>
        <p>
          Esta é a base do novo portfólio de Warlley. As páginas públicas e o
          ambiente virtual serão desenvolvidos nas próximas etapas.
        </p>
      </section>
    </main>
  );
}
