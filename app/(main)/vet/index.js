import { View, Text, StyleSheet } from "react-native";

const Vet = () => {
  return (
    <View style={styles.container}>
      <Text>Vétérinaires autour de moi</Text>
    </View>
  );
};

export default Vet;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#ffffff",
    justifyContent: "center",
    alignItems: "center",
  },
});
