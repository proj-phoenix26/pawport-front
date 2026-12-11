import { View, Text, StyleSheet } from "react-native";

const Document = () => {
  return (
    <View style={styles.container}>
      <Text>Mes documents</Text>
    </View>
  );
};

export default Document;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#ffffff",
    justifyContent: "center",
    alignItems: "center",
  },
});
