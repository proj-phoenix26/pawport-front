import { createContext, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

export const SessionContext = createContext();

export const SessionContextProvider = ({ children }) => {
  const [token, setToken] = useState(null);
  const [userId, setUserId] = useState(null);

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
    } catch (error) {
      console.error("Failed to clear session", error);
      throw error;
    }
  };

  return (
    <SessionContext.Provider value={{ signIn, signOut, token, userId }}>
      {children}
    </SessionContext.Provider>
  );
};
