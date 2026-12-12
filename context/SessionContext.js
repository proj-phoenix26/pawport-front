import { createContext, useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

export const SessionContext = createContext();

export const SessionContextProvider = ({ children }) => {
  const [token, setToken] = useState(null);
  const [userId, setUserId] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Récupération de la session sauvegardée
  useEffect(() => {
    const loadSession = async () => {
      try {
        const token = await AsyncStorage.getItem("token");
        const userId = await AsyncStorage.getItem("userId");

        await AsyncStorage.multiSet([
          ["token", token],
          ["userId", userId],
        ]);

        setToken(token);
        setUserId(userId);
      } catch (error) {
        console.log(error);
      } finally {
        setIsLoading(false);
      }
    };

    loadSession();
  }, []);

  const signIn = async (token, userId) => {
    if (!token || !userId) {
      throw new Error("Both token and userId must be provided to sign in");
    }

    try {
      await AsyncStorage.multiSet([
        ["token", token],
        ["userId", userId],
      ]);

      setToken(token);
      setUserId(userId);
    } catch (error) {
      console.error("Failed to save session", error);
      throw error;
    }
  };

  const signOut = async () => {
    try {
      await AsyncStorage.multiRemove(["token", "userId"]);
      setToken(null);
      setUserId(null);
    } catch (error) {
      console.error("Failed to clear session", error);
      throw error;
    }
  };

  return (
    <SessionContext.Provider
      value={{ signIn, signOut, token, userId, isLoading }}
    >
      {children}
    </SessionContext.Provider>
  );
};
