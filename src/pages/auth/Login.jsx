import { Link } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";

import { useTitle } from "../../hooks/useTitle";
import { startLogin } from "../../auth/oidc";

import styles from "../../assets/style/css/Auth.module.css";

export function Login() {
  const [message, setMessage] = useState("");
  const autoLoginStarted = useRef(false);

  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.get("verified") !== "1" || autoLoginStarted.current) return;
    autoLoginStarted.current = true;
    url.searchParams.delete("verified");
    window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash);
    startLogin().catch(() => {
      setMessage("La connexion est momentanément indisponible. Réessayez plus tard.");
    });
  }, []);

  // Fonction pour gérer la soumission du formulaire de connexion
  async function handleSubmit(e) {
    e.preventDefault();
    try {
      await startLogin();
    } catch {
      setMessage("La connexion est momentanément indisponible. Réessayez plus tard.");
      toast.error("La connexion est momentanément indisponible. Réessayez plus tard.");
    }
  }

  useTitle("Connexion");

  return (
    <main id="login" className={styles.mainContainer}>
      <h2>Se connecter</h2>
      <section className={styles.authForm}>
        <form onSubmit={handleSubmit}>
          {message && <p className="auth-alert">{message}</p>}
          <p>Accédez à votre compte Participabooks.</p>
          <button className={styles.btn} type="submit">
            Se connecter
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
