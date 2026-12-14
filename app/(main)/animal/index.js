import { StatusBar } from "expo-status-bar";
import { StyleSheet, Text, View, TouchableOpacity } from "react-native";
import { router } from "expo-router";

const AnimalIndex = () => {
  return (
    <View style={styles.container}>
      <Text>Mes animaux</Text>

      <TouchableOpacity
        style={styles.button}
        onPress={() => router.push("/animal/add")}
      >
        <Text style={styles.buttonText}>+ Ajouter un animal</Text>
      </TouchableOpacity>

      <StatusBar style="auto" />
    </View>
  );
};

export default AnimalIndex;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
});
