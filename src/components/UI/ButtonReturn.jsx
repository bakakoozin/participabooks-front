import { useNavigate } from "react-router-dom";

import styles from "../../assets/style/css/Button.module.css";

const ButtonReturn = () => {
  const Navigate = useNavigate();

  return (
    <button
      type="button"
      className={styles.returnBtn}
      onClick={() => Navigate(-1)}
      aria-label="Retour à la page précédente"
    >
      Retour
    </button>
  );
};

export { ButtonReturn };
