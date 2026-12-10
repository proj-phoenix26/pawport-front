import { StatusBar } from "expo-status-bar";
import { StyleSheet, Text, View } from "react-native";

const ReminderIndex = () => {
  return (
    <View style={styles.container}>
      <Text>app/reminder/index.js</Text>
      <StatusBar style="auto" />
    </View>
  );
};

export default ReminderIndex;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
});
