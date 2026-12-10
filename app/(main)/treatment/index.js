import { StatusBar } from "expo-status-bar";
import { StyleSheet, Text, View } from "react-native";

const TreatmentIndex = () => {
  return (
    <View style={styles.container}>
      <Text>app/treatment/index.js</Text>
      <StatusBar style="auto" />
    </View>
  );
};

export default TreatmentIndex;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
});
