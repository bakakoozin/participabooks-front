import { useEffect } from "react";
import { API_URL } from "../utils/constants";
import { useDispatch } from "react-redux";
import { login, setLoader, setNoSession } from "../features/authSlice";
import { apiFetch, getAccessToken, handleLoginCallback } from "../auth/oidc";

const LS_THEME = "pb_theme";

export function useSession() {
  const dispatch = useDispatch();

  // Fonction pour récupérer la session utilisateur depuis l'API et le thème depuis le localStorage
  const getSession = async () => {
    const theme = localStorage.getItem(LS_THEME) || "clair";
    document.documentElement.setAttribute("data-theme", theme);
    dispatch(setLoader(true));

    try {
      await handleLoginCallback();
      if (!await getAccessToken()) {
        dispatch(setNoSession(true));
        return;
      }
      const response = await apiFetch(`${API_URL}/auth/session`);
      const resJSON = response.ok ? await response.json() : null;
      if (resJSON?.user?.id) {
        dispatch(login(resJSON.user));
        document.documentElement.setAttribute("data-theme", resJSON.user.theme);
        localStorage.setItem(LS_THEME, resJSON.user.theme);
      } else dispatch(setNoSession(true));
    } catch (error) {
      console.error("Erreur de session Zitadel:", error);
      dispatch(setNoSession(true));
    } finally {
      dispatch(setLoader(false));
    }
  };

  useEffect(() => {
    getSession();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Dépendances vides : l'effet s'exécute uniquement au montage
}
