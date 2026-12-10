import { StatusBar } from "expo-status-bar";
import { StyleSheet, Text, View } from "react-native";

const Signup = () => {
  return (
    <View style={styles.container}>
      <Text>app/signup.js</Text>
      <StatusBar style="auto" />
    </View>
  );
};

export default Signup;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
});
