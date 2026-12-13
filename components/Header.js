import { View, Text, Pressable, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { useContext } from "react";
import { SessionContext } from "../context/SessionContext";

const Header = () => {
  // Récupère les informations du profil utilisateur
  const { user } = useContext(SessionContext);

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      {/* Logo et nom de l'application */}
      <View style={styles.logoContainer}>
        <Text>Pawport</Text>
      </View>

      {/* Accès au compte utilisateur */}
      <Pressable
        style={styles.userContainer}
        onPress={() => router.navigate("/account")}
      >
        {/* Affiche dynamiquement le prénom de l'utilisateur */}
        <Text>{user?.firstName || "Mon compte"}</Text>
      </Pressable>
    </SafeAreaView>
  );
};

export default Header;

const styles = StyleSheet.create({
  // Conteneur principal du Header
  container: {
    backgroundColor: "#ffffff",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#e2eddb",
  },

  // Conteneur du logo
  logoContainer: {},

  // Conteneur du profil utilisateur
  userContainer: {},
});
