import { StatusBar } from "expo-status-bar";
import { StyleSheet, Text, View } from "react-native";

const AnimalIndex = () => {
  return (
    <View style={styles.container}>
      <Text>app/animal/index.js</Text>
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
