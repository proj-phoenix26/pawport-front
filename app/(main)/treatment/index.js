import { StatusBar } from "expo-status-bar";
import {
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import axios from "axios";
import { Link } from "expo-router";
import { router } from "expo-router";
import { useState } from "react";

const TreatmentIndex = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [data, setData] = useState({});

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const response = await axios.get(
        buildUrl(API_URL, `/treatments/${animalId}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }),
      );
      setData(response.data);
    } catch (error) {
      console.error("Error fetching treatment data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.user}> user.firstName / Espace propriétaire</Text>
      <Text style={styles.title}>Carnet de santé</Text>
      <View style={styles.insert}>
        <Text style={styles.animal}>Animal concerné</Text>
        <Pressable>
          <Text>animal.name . animal.speciesRef</Text>
        </Pressable>
        <Text style={styles.history}>Historique de santé de animal.name</Text>
        <Text style={styles.historyText}>
          Retrouve les soins de cet animal, du plus récent au plus ancien.
        </Text>
        <View style={styles.redirectionButtons}>
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => router.push("/treatment/add")}
          >
            <Text style={styles.add}>+ Ajouter un soin</Text>
          </TouchableOpacity>
          <Link href="/reminder" asChild>
            <TouchableOpacity>
              <Text style={styles.reminder}>Voir les rappels</Text>
            </TouchableOpacity>
          </Link>
        </View>
        <View style={styles.treatment}>
          <Text>Treatments.name</Text>
          <Text>Treatments.date</Text>
          {/* {treatments.reminderRef && <Text>Treatments.reminderRef</Text>} */}
        </View>
      </View>
      <StatusBar style="auto" />
    </View>
  );
};

export default TreatmentIndex;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F6F7F2",
    alignItems: "center",
    justifyContent: "center",
  },
  user: {
    fontSize: 15,
    fontWeight: "600",
    color: "#838F86",
    marginBottom: 15,
  },
  title: {
    fontSize: 30,
    fontWeight: "bold",
    color: "#1B3F32",
    marginBottom: 15,
  },
  insert: {
    marginLeft: 15,
    marginRight: 15,
    backgroundColor: "#ffffff",
    borderRadius: 15,
    padding: 20,
  },
  animal: {
    color: "#485D56",
    fontSize: 14,
    fontWeight: "bold",
    marginBottom: 10,
  },
  history: {
    color: "#28433A",
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 15,
    marginTop: 25,
  },
  historyText: { color: "#617369", fontSize: 14, marginBottom: 15 },
  redirectionButtons: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 30,
  },
  addButton: {
    height: 35,
    backgroundColor: "#193E32",
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 15,
  },
  add: {
    color: "#ffffff",
    fontWeight: "bold",
    fontSize: 15,
  },
  reminder: {
    color: "#465C54",
    fontWeight: "bold",
    fontSize: 15,
    textDecorationLine: "underline",
  },
});
