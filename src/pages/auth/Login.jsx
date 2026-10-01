import { Link } from "react-router-dom";
import { useState } from "react";
import { toast } from "react-toastify";

import { useTitle } from "../../hooks/useTitle";
import { startLogin } from "../../auth/oidc";

import styles from "../../assets/style/scss/Auth.module.scss";

export function Login() {
  const [message, setMessage] = useState("");

  // Fonction pour gérer la soumission du formulaire de connexion
  async function handleSubmit(e) {
    e.preventDefault();
    try {
      await startLogin();
    } catch (error) {
      setMessage(error.message);
      toast.error(error.message);
    }
  }

  useTitle("Connexion");

  return (
    <main id="login" className={styles.mainContainer}>
      <h2>Se connecter</h2>
      <section className={styles.authForm}>
        <form onSubmit={handleSubmit}>
          {message && <p className="auth-alert">{message}</p>}
          <p>La connexion est sécurisée par Zitadel.</p>
          <button className={styles.btn} type="submit">
            Continuer avec Zitadel
          </button>
        </form>

        <p>
          Pas encore inscrit ?{" "}
          <strong>
            <Link to={"/auth/register"}>Créer un compte</Link>
          </strong>
        </p>
      </section>
    </main>
  );
}
