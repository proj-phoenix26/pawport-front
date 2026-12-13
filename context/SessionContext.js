import { createContext, useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";

// URL du backend Pawport
const API_URL = process.env.EXPO_PUBLIC_API_URL;

export const SessionContext = createContext();

export const SessionContextProvider = ({ children }) => {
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
        // Récupère les informations enregistrées lors de la connexion
        const storedToken = await AsyncStorage.getItem("token");
        const storedUserId = await AsyncStorage.getItem("userId");

        // Restaure la session si les deux informations sont présentes
        if (storedToken && storedUserId) {
          setToken(storedToken);
          setUserId(storedUserId);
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

  const signIn = async (token, userId) => {
    if (!token || !userId) {
      throw new Error("Both token and userId must be provided to sign in");
    }

    try {
      // Enregistre les informations de session dans AsyncStorage
      await AsyncStorage.setItem("token", token);
      await AsyncStorage.setItem("userId", userId);

      // Actualise les informations de session dans le contexte
      setToken(token);
      setUserId(userId);
    } catch (error) {
      console.error("Failed to save session", error);
      throw error;
    }
  };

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
      console.error("Failed to clear session", error);
      throw error;
    }
  };

  // Récupère les informations du profil utilisateur
  const fetchUser = async () => {
    try {
      setIsLoadingUser(true);
      setUserError("");

      if (!token || !userId) {
        setUser(null);
        return;
      }

      const response = await axios.get(`${API_URL}/user/${userId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        timeout: 10000,
      });

      setUser(response.data);
    } catch (error) {
      console.log(
        "Erreur consultation du profil :",
        error.response?.status,
        error.response?.data || error.message,
      );

      setUserError("Impossible de récupérer votre profil.");
    } finally {
      setIsLoadingUser(false);
    }
  };

  // Récupère le profil lorsque la session change
  useEffect(() => {
    fetchUser();
  }, [token, userId]);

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
