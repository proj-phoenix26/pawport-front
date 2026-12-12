import { View, Text, Pressable, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";

const Header = () => {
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
        {/* A automatiser avec le name du user */}
        <Text>Tevai</Text>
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
