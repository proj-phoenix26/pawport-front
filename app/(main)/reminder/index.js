import { StatusBar } from "expo-status-bar";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Pressable,
} from "react-native";
import { useContext, useEffect, useState } from "react";
import { useRouter } from "expo-router";
import { buildUrl, getApiBaseUrl } from "../../../helpers/urlHelper";
import axios from "axios";
import { SessionContext } from "../../../context/SessionContext";

const API_URL = getApiBaseUrl();

const ReminderIndex = () => {
  const [animals, setAnimals] = useState([]);
  const [showAnimals, setShowAnimals] = useState(false);
  const [selectedAnimal, setSelectedAnimal] = useState(null);
  const [reminders, setReminders] = useState([]);
  const [errorMessage, setErrorMessage] = useState("");

  const { token } = useContext(SessionContext);
  const router = useRouter();

  useEffect(() => {
    const fetchAnimals = async () => {
      try {
        setErrorMessage("");

        const response = await axios.get(buildUrl(API_URL, "animals"), {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        const list = response.data.animalsData ?? [];
        setAnimals(list);
        if (list.length > 0) {
          setSelectedAnimal(list[0]);
        }
      } catch (error) {
        setErrorMessage("Impossible de récupérer les animaux.");
      } finally {
        // setIsLoadingAnimals(false);
      }
    };
    fetchAnimals();
  }, [token]);

  useEffect(() => {
    const fetchReminders = async () => {
      try {
        setErrorMessage("");

        const response = await axios.get(buildUrl(API_URL, "reminders"), {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        setReminders(response.data);
        console.log(response.data);
      } catch (error) {
        setErrorMessage("Impossible de récupérer les soins.");
      } finally {
        // setIsLoadingReminders(false);
      }
    };
    fetchReminders();
  }, [selectedAnimal, token]);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.user}>
        {selectedAnimal?.name || "Tous les animaux"} / Espace propriétaire
      </Text>
      <Text style={styles.title}>Rappels</Text>
      <View style={styles.insert}>
        <Text style={styles.animal}>Filtrer par animal</Text>
        <Pressable
          style={styles.animalSelector}
          onPress={() => setShowAnimals(!showAnimals)}
        >
          <Text style={styles.selectorText}>
            {selectedAnimal?.name || "Tous les animaux"}
          </Text>
          <Text style={styles.arrow}>{showAnimals ? "⌃" : "⌄"}</Text>
        </Pressable>
        {showAnimals && (
          <View style={styles.dropdown}>
            {animals.map((animal) => (
              <Pressable
                key={animal.id}
                style={styles.animalOption}
                onPress={() => {
                  setSelectedAnimal(animal);
                  setShowAnimals(false);
                }}
              >
                <Text style={styles.optionText}>{animal.name}</Text>
              </Pressable>
            ))}
          </View>
        )}
        <Text style={styles.care}>Échéances de santé</Text>
        <Text style={styles.careText}>
          Retrouve les prochains soins de tes compagnons. Les notifications
          mobiles et les e-mails ne sont pas activés.
        </Text>
        <View>
          <Text>item.name . item.animalRef.name</Text>
        </View>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.redirectText}>Voir le carnet de santé</Text>
        </TouchableOpacity>
      </View>
      <StatusBar style="auto" />
    </ScrollView>
  );
};

export default ReminderIndex;

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: "#F6F7F2",
    paddingHorizontal: 15,
    paddingVertical: 20,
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
  animalSelector: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#F5F7F5",
    padding: 16,
    borderRadius: 12,
    marginBottom: 10,
  },
  selectorText: {
    color: "#1B3F32",
    fontSize: 15,
    fontWeight: "600",
  },
  arrow: {
    fontSize: 20,
    color: "#1B3F32",
  },
  dropdown: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E5EAE6",
    marginTop: -18,
    marginBottom: 25,
  },
  optionText: {
    color: "#1B3F32",
    fontSize: 14,
  },
  care: {
    color: "#28433A",
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 15,
    marginTop: 25,
  },
  careText: { color: "#617369", fontSize: 14, marginBottom: 15 },
  redirectionButtons: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 30,
  },
  redirectText: {
    color: "#465C54",
    fontWeight: "bold",
    fontSize: 15,
    textDecorationLine: "underline",
  },
});
