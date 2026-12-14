import { Stack } from "expo-router";
import { useContext } from "react";
import { View, ActivityIndicator, StyleSheet } from "react-native";
import { SessionContext } from "../context/SessionContext";

const RootNavigator = () => {
  // Récupère les informations de session depuis le contexte
  const { token, userId, isRestoringSession } = useContext(SessionContext);

  // Vérifie que le token et l'identifiant utilisateur sont présents
  const isAuthenticated = Boolean(token && userId);

  // Attend la fin de la restauration de la session depuis AsyncStorage
  // Évite d'afficher l'écran de connexion pendant cette vérification
  if (isRestoringSession) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#193e32" />
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      {/* Écrans d'authentification accessibles uniquement
          lorsque l'utilisateur n'est pas connecté */}
<<<<<<< HEAD
      <Stack.Protected guard={!isAuthenticated} redirectTo="(main)/home">
=======
      <Stack.Protected guard={!isAuthenticated}>
>>>>>>> fa6388c (feat(IHM-002): implement navigation and account management)
        <Stack.Screen name="(auth)" />
      </Stack.Protected>

      {/* Écrans principaux accessibles uniquement
          lorsque l'utilisateur est connecté */}
<<<<<<< HEAD
      <Stack.Protected guard={isAuthenticated} redirectTo="(auth)">
=======
      <Stack.Protected guard={isAuthenticated}>
>>>>>>> fa6388c (feat(IHM-002): implement navigation and account management)
        <Stack.Screen name="(main)" />
      </Stack.Protected>
    </Stack>
  );
};

export default RootNavigator;

const styles = StyleSheet.create({
  // Conteneur de l'indicateur de chargement
  // pendant la restauration de la session
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f5f6ef",
  },
});
