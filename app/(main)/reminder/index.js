import { StatusBar } from "expo-status-bar";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Pressable,
  Alert,
  ActivityIndicator,
} from "react-native";
import { useContext, useEffect, useState } from "react";
import { useRouter, useLocalSearchParams } from "expo-router";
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
  const [isLoadingReminders, setIsLoadingReminders] = useState(true);
  const [isLoadingAnimals, setIsLoadingAnimals] = useState(true);

  const { token, user } = useContext(SessionContext);
  const router = useRouter();
  const { animalId } = useLocalSearchParams();

  useEffect(() => {
    const fetchAnimals = async () => {
      try {
        setErrorMessage("");

        const response = await axios.get(buildUrl(API_URL, "animals"), {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          params: {
            isArchived: false,
          },
        });
        const list = response.data.animalsData ?? [];
        setAnimals(list);
        const initial = list.find((animal) => animal._id === animalId);
        setSelectedAnimal(initial ?? null);
      } catch (error) {
        setErrorMessage("Impossible de récupérer les animaux.");
      } finally {
        setIsLoadingAnimals(false);
      }
    };
    fetchAnimals();
  }, [token, animalId]);

  const fetchReminders = async () => {
    try {
      setIsLoadingReminders(true);
      setErrorMessage("");

      const response = await axios.get(buildUrl(API_URL, "reminders"), {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        params: selectedAnimal ? { animalId: selectedAnimal._id } : {},
      });
      setReminders(response.data);
    } catch (error) {
      setErrorMessage("Impossible de récupérer les rappels.");
    } finally {
      setIsLoadingReminders(false);
    }
  };

  useEffect(() => {
    if (isLoadingAnimals) return;
    fetchReminders();
  }, [selectedAnimal, token, isLoadingAnimals]);

  const selectAnimal = (animal) => {
    setShowAnimals(false);
    if (selectedAnimal?._id === animal?._id) {
      return;
    }
    setSelectedAnimal(animal);
  };

  const deleteReminder = async (reminderId) => {
    Alert.alert(
      "Supprimer le rappel",
      "Êtes-vous sûr de vouloir supprimer ce rappel ? Cette action est irréversible.",
      [
        {
          text: "Annuler",
          style: "cancel",
        },
        {
          text: "Supprimer",
          style: "destructive",
          onPress: async () => {
            try {
              await axios.delete(buildUrl(API_URL, `reminder/${reminderId}`), {
                headers: {
                  Authorization: `Bearer ${token}`,
                },
              });

              await fetchReminders();
            } catch (error) {
              setErrorMessage("Impossible de supprimer le rappel.");
            }
          },
        },
      ],
    );
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.user}>{user?.firstName} / Espace propriétaire</Text>
      <Text style={styles.title}>Rappels</Text>
      <View style={styles.insert}>
        <Text style={styles.animal}>Filtrer par animal</Text>
        <Pressable
          style={styles.animalSelector}
          onPress={() => setShowAnimals(!showAnimals)}
        >
          <Text style={styles.selectorText}>
            {selectedAnimal
              ? `${selectedAnimal.name} · (${selectedAnimal.type})`
              : "Tous les animaux"}
          </Text>
        </Pressable>
        {showAnimals && (
          <View style={styles.dropdown}>
            <Pressable
              style={styles.animalOption}
              onPress={() => {
                selectAnimal(null);
              }}
            >
              <Text style={styles.optionText}>Tous les animaux</Text>
            </Pressable>
            {animals.map((animal) => (
              <Pressable
                key={animal._id}
                style={styles.animalOption}
                onPress={() => {
                  selectAnimal(animal);
                }}
              >
                <Text style={styles.optionText}>
                  {animal.name} · ({animal.type})
                </Text>
              </Pressable>
            ))}
          </View>
        )}

        {errorMessage ? (
          <Text style={styles.errorText}>{errorMessage}</Text>
        ) : null}

        <Text style={styles.care}>Échéances de santé</Text>
        <Text style={styles.careText}>
          Retrouve les prochains soins de tes compagnons.
        </Text>

        {isLoadingReminders ? (
          <ActivityIndicator color="#1A3E32" />
        ) : (
          <>
            <View>
              {reminders.length === 0 && (
                <Text style={styles.careText}>
                  Aucun rappel pour le moment.
                </Text>
              )}
              {reminders.map((item) => (
                <View key={item._id}>
                  <View style={styles.reminderContainer}>
                    <Text style={styles.reminder}>
                      {item.treatmentRef?.name} ·{" "}
                      {item.treatmentRef?.animalRef?.name}
                    </Text>
                    <Pressable onPress={() => deleteReminder(item._id)}>
                      <Text>🗑️</Text>
                    </Pressable>
                  </View>
                  <Text style={styles.reminderDate}>
                    {new Date(item.date).toLocaleDateString("fr-FR", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}{" "}
                    ·{" "}
                    {item.modes
                      ?.filter((mode) => mode !== "email")
                      .map(
                        (mode) => mode.charAt(0).toUpperCase() + mode.slice(1),
                      )
                      .join(", ")}
                  </Text>
                </View>
              ))}
            </View>
          </>
        )}

        <TouchableOpacity
          onPress={() => {
            if (selectedAnimal) {
              router.push(`/treatment?animalId=${selectedAnimal._id}`);
            } else {
              router.push("/home");
            }
          }}
        >
          <Text style={styles.redirectText}>
            {selectedAnimal ? "Voir le carnet de santé" : "Retour à l'accueil"}
          </Text>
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
    padding: 25,
  },
  user: {
    color: "#53665A",
    marginBottom: 15,
  },
  title: {
    fontSize: 26,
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
    fontSize: 15,
    fontWeight: "bold",
    marginBottom: 10,
  },
  selectorText: {
    color: "#1B3F32",
    fontSize: 15,
    fontWeight: "600",
  },
  animalSelector: {
    borderWidth: 1,
    borderColor: "#cccccc",
    borderRadius: 10,
    padding: 15,
  },
  dropdown: {
    borderWidth: 1,
    borderColor: "#cccccc",
    borderRadius: 10,
    overflow: "hidden",
  },
  animalOption: {
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#eeeeee",
  },
  optionText: {
    color: "#1B3F32",
    fontSize: 14,
  },
  care: {
    color: "#28433A",
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 15,
    marginTop: 25,
  },
  careText: { color: "#617369", fontSize: 14, marginBottom: 35 },
  redirectionButtons: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 30,
  },
  reminderContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  reminder: {
    flex: 1,
    color: "#1C3930",
    fontSize: 16,
    fontWeight: "bold",
  },
  reminderDate: { color: "#566A60", fontSize: 14, marginBottom: 40 },
  redirectText: {
    color: "#465C54",
    fontWeight: "bold",
    fontSize: 15,
    textDecorationLine: "none",
    borderBottomWidth: 0.5,
    borderBottomColor: "#465C54",
    paddingBottom: 3,
    marginBottom: 20,
    alignSelf: "flex-start",
  },
  errorText: { color: "#B3261E", fontSize: 14, marginBottom: 12 },
});
