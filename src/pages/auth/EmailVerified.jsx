import { useSearchParams } from "react-router-dom";

import { useTitle } from "../../hooks/useTitle";
import styles from "../../assets/style/scss/Auth.module.scss";

export function EmailVerified() {
  const [searchParams] = useSearchParams();
  const isConfirmed = searchParams.get("status") === "success";

  useTitle(isConfirmed ? "Adresse e-mail confirmée" : "Lien de vérification invalide");

  return (
    <main className={styles.mainContainer}>
      <section className={styles.authForm} aria-live="polite">
        <h2>{isConfirmed ? "Adresse e-mail confirmée" : "Lien de vérification invalide"}</h2>
        <p>
          {isConfirmed
            ? "Votre adresse e-mail est maintenant confirmée. Vous pouvez revenir à Participabooks."
            : "Ce lien de vérification est invalide ou a expiré."}
        </p>
      </section>
    </main>
  );
}
