import { Redirect } from "expo-router";
import { StyleSheet } from "react-native";

const AuthIndex = () => {
  return <Redirect href="/login" />;
};

export default AuthIndex;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
});
