import { Redirect } from "expo-router";
import { StyleSheet } from "react-native";

const MainIndex = () => {
  return <Redirect href="/home" />;
};

export default MainIndex;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
});
