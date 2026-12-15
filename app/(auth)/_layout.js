import { Stack } from "expo-router";

// Définit Login comme écran de référence du navigateur d'authentification
export const unstable_settings = {
  anchor: "login",
};

// Gère la navigation entre les écrans de connexion et d'inscription
const AuthLayout = () => <Stack screenOptions={{ headerShown: false }} />;

export default AuthLayout;
