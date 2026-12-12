import { createContext, useState, useEffect } from "react";
import { Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { buildUrl } from "../helpers/urlHelper";
import axios from "axios";

// URL du backend Pawport
const API_URL =
  Platform.OS === "ios" ? "http://192.168.1.11:3000" : "http://10.0.2.2:3000";

// Crée le contexte pour partager les informations utilisateur
export const SessionContext = createContext();

export const SessionContextProvider = ({ children }) => {
  // Informations de connexion de l'utilisateur
  const [token, setToken] = useState(null);
  const [userId, setUserId] = useState(null);

  // Gère la restauration de la session au démarrage
  const [isRestoringSession, setIsRestoringSession] = useState(true);

  // Stocke les informations du profil utilisateur
  const [user, setUser] = useState(null);

  // Gère le chargement du profil
  const [isLoadingUser, setIsLoadingUser] = useState(true);

  // Gère les erreurs de récupération du profil
  const [userError, setUserError] = useState("");

  // Restaure la session utilisateur au démarrage de l'application
  useEffect(() => {
    const restoreSession = async () => {
      try {
        const testToken = process.env.EXPO_PUBLIC_TEST_TOKEN;
        const testUserId = process.env.EXPO_PUBLIC_TEST_USER_ID;
        // Restaure la session si les deux informations sont présentes
        if (testToken && testUserId) {
          setToken(testToken);
          setUserId(testUserId);
        } else {
          // Récupère les informations enregistrées lors de la connexion
          const storedToken = await AsyncStorage.getItem("token");
          const storedUserId = await AsyncStorage.getItem("userId");
          if (storedToken && storedUserId) {
            setToken(storedToken);
            setUserId(storedUserId);
          }
        }
      } catch (error) {
        // Affiche une éventuelle erreur de lecture du stockage local
        console.error("Erreur restauration de la session :", error.message);
      } finally {
        // Indique au RootNavigator que la restauration est terminée
        setIsRestoringSession(false);
      }
    };

    restoreSession();
  }, []);

  // Enregistre la session lors de la connexion
  const signIn = async (token, userId) => {
    // Vérifie que les informations nécessaires sont présentes
    if (!token || !userId) {
      throw new Error(
        "Le token et l'identifiant utilisateur sont nécessaires.",
      );
    }

    try {
      // Enregistre les informations de session dans AsyncStorage
      await AsyncStorage.setItem("token", token);
      await AsyncStorage.setItem("userId", userId);

      // Actualise les informations de session dans le contexte
      setToken(token);
      setUserId(userId);
    } catch (error) {
      console.error("Erreur enregistrement de la session :", error.message);

      // Transmet l'erreur au composant qui appelle signIn
      throw error;
    }
  };

  // Supprime la session lors de la déconnexion
  const signOut = async () => {
    try {
      // Supprime les informations de session dans AsyncStorage
      await AsyncStorage.removeItem("token");
      await AsyncStorage.removeItem("userId");

      // Réinitialise les informations de session
      setToken(null);
      setUserId(null);
      setUser(null);
    } catch (error) {
      console.error("Erreur suppression de la session :", error.message);

      // Transmet l'erreur au composant qui appelle signOut
      throw error;
    }
  };

  // Récupère les informations du profil utilisateur
  const fetchUser = async () => {
    try {
      setIsLoadingUser(true);
      setUserError("");

      // Ne récupère pas le profil si l'utilisateur n'est pas connecté
      if (!token || !userId) {
        setUser(null);
        return;
      }

      // Récupère le profil depuis le backend
      const response = await axios.get(buildUrl(API_URL, `/user/${userId}`), {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        timeout: 10000,
      });

      // Enregistre les informations du profil dans le contexte
      setUser(response.data);
    } catch (error) {
      console.error(
        "Erreur consultation du profil :",
        error.response?.status,
        error.response?.data ?? error.message,
      );
      setUserError("Impossible de récupérer votre profil.");
    } finally {
      setIsLoadingUser(false);
    }
  };

  useEffect(() => {
    if (isRestoringSession) return;
    fetchUser();
  }, [isRestoringSession, token, userId]);

  // Partage les informations et les fonctions avec les composants enfants
  return (
    <SessionContext.Provider
      value={{
        signIn,
        signOut,
        token,
        userId,
        user,
        isLoadingUser,
        userError,
        fetchUser,
        isRestoringSession,
      }}
    >
      {children}
    </SessionContext.Provider>
  );
};
