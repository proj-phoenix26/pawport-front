import { StatusBar } from "expo-status-bar";
import { StyleSheet, Text, View } from "react-native";

const HomeIndex = () => {
  return (
    <View style={styles.container}>
      <Text>app/home/index.js</Text>
      <StatusBar style="auto" />
    </View>
  );
};

export default HomeIndex;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
});
