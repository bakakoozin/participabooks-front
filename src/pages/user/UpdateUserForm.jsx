import { useNavigate } from "react-router-dom";

import { useTitle } from "../../hooks/useTitle";
import { openAccountManagement } from "../../auth/oidc";

import styles from "../../assets/style/scss/Form.module.scss";

export function UpdateUserForm() {
  const navigate = useNavigate();

  useTitle("Mise à jour de mes informations");

  return (
    <main className={styles.mainContainer}>
      <section className={styles.formCard}>
        <h3>Modifier mes informations</h3>

        <p>Le pseudo, l’adresse e-mail et le mot de passe sont gérés par Zitadel.</p>
        <div className={styles.validateContainer}>
          <button
            className={styles.btn}
            type="button"
            onClick={openAccountManagement}
          >
            Gérer mes informations Zitadel
          </button>
            <button
              type="button"
              className={`${styles.btn} ${styles.cancelBtn}`}
              onClick={() => navigate(-1)}
              aria-label="Annuler la mise à jour"
            >
              Annuler
            </button>
        </div>
      </section>
    </main>
  );
}
