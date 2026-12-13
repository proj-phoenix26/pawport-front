import { View, Text, Image, Pressable, StyleSheet } from "react-native";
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
        <Image
          source={require("../assets/logo-icon-pawport.png")}
          style={styles.logo}
        />
        <Text style={styles.logoText}>Pawport</Text>
      </View>

      {/* Accès au compte utilisateur */}
      <Pressable
        style={styles.userContainer}
        onPress={() => router.navigate("/account")}
      >
        {/* Affiche dynamiquement le prénom de l'utilisateur */}
        <Text style={styles.userName}>{user?.firstName || "Mon compte"}</Text>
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

  // Positionnement horizontal du logo et du nom
  logoContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  // Dimensions du logo
  logo: {
    width: 40,
    height: 40,
    resizeMode: "contain",
  },

  // Nom de l'application
  logoText: {
    fontSize: 22,
    fontWeight: "700",
    color: "#193e32",
  },

  // Conteneur des informations utilisateur
  userContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },

  // Nom de l'utilisateur connecté
  userName: {
    fontSize: 14,
    fontWeight: "600",
    color: "#193e32",
  },
});
