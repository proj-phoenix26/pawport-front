import { StatusBar } from "expo-status-bar";
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ActivityIndicator,
  ScrollView,
} from "react-native";
import axios from "axios";
import { useRouter, useFocusEffect, useLocalSearchParams } from "expo-router";
import { useState, useContext, useCallback, useEffect } from "react";
import { buildUrl, getApiBaseUrl } from "../../../helpers/urlHelper";
import { SessionContext } from "../../../context/SessionContext";

const API_URL = getApiBaseUrl();

const TreatmentIndex = () => {
  const { token, user } = useContext(SessionContext);
  const { animalId } = useLocalSearchParams();
  const router = useRouter();

  const [animals, setAnimals] = useState([]);
  const [selectedAnimal, setSelectedAnimal] = useState(null);
  const [showAnimals, setShowAnimals] = useState(false);
  const [treatments, setTreatments] = useState([]);
  const [isLoadingAnimals, setIsLoadingAnimals] = useState(true);
  const [isLoadingTreatments, setIsLoadingTreatments] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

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

        // Présélectionne uniquement l'animal transmis depuis le passeport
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

  useFocusEffect(
    useCallback(() => {
      if (!selectedAnimal) return;

      const fetchTreatments = async () => {
        try {
          setIsLoadingTreatments(true);
          setErrorMessage("");

          const response = await axios.get(
            buildUrl(API_URL, `treatments/${selectedAnimal._id}`),
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            },
          );

          setTreatments(response.data);
        } catch (error) {
          setErrorMessage("Impossible de récupérer les soins.");
        } finally {
          setIsLoadingTreatments(false);
        }
      };

      fetchTreatments();
    }, [selectedAnimal, token]),
  );

  if (isLoadingAnimals) {
    return (
      <View style={styles.container}>
        <ActivityIndicator />
      </View>
    );
  }

  const openTreatment = () => {
    router.push({
      pathname: "/treatment/add",
      params: {
        animalId: selectedAnimal._id,
        animalName: selectedAnimal.name,
      },
    });
  };

  if (animals.length === 0) {
    return (
      <View style={styles.container}>
        <Text>
          Tu n'as pas encore d'animal. Ajoutes-en un pour suivre ses soins.
        </Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.user}>{user?.firstName} / Espace propriétaire</Text>
      <Text style={styles.title}>Carnet de santé</Text>

      <View style={styles.insert}>
        <Text style={styles.animal}>Animal concerné</Text>

        <TouchableOpacity
          style={styles.input}
          onPress={() => setShowAnimals(!showAnimals)}
        >
          <Text>
            {selectedAnimal
              ? `${selectedAnimal.name} · (${selectedAnimal.type})`
              : "Choisir un animal"}
          </Text>
        </TouchableOpacity>

        {showAnimals && (
          <View style={styles.dropdown}>
            <TouchableOpacity
              style={styles.dropdownItem}
              onPress={() => {
                setSelectedAnimal(null);
                setShowAnimals(false);
              }}
            >
              <Text>Choisir un animal</Text>
            </TouchableOpacity>

            {animals.map((animal) => (
              <TouchableOpacity
                key={animal._id}
                style={styles.dropdownItem}
                onPress={() => {
                  setSelectedAnimal(animal);
                  setShowAnimals(false);
                }}
              >
                <Text>
                  {animal.name} · ({animal.type})
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {selectedAnimal && (
          <>
            <Text style={styles.history}>
              Historique de santé de {selectedAnimal?.name}
            </Text>

            <Text style={styles.historyText}>
              Retrouve les soins de cet animal, du plus récent au plus ancien.
            </Text>

            <View style={styles.redirectionButtons}>
              <TouchableOpacity
                style={styles.addButton}
                onPress={openTreatment}
              >
                <Text style={styles.add}>+ Ajouter un soin</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.reminderButton}
                onPress={() => {
                  if (selectedAnimal) {
                    router.push({
                      pathname: "/reminder",
                      params: { animalId: selectedAnimal._id },
                    });
                  }
                }}
              >
                <Text style={styles.reminder}>Voir les rappels</Text>
              </TouchableOpacity>
            </View>

            {errorMessage ? (
              <Text style={styles.errorText}>{errorMessage}</Text>
            ) : null}

            {isLoadingTreatments ? (
              <ActivityIndicator />
            ) : treatments.length === 0 ? (
              <Text style={styles.historyText}>
                Aucun soin enregistré pour le moment.
              </Text>
            ) : (
              treatments.map((treatment, index) => (
                <View key={treatment._id ?? index} style={styles.treatment}>
                  <Text style={styles.treatmentName}>{treatment.name}</Text>

                  <Text style={styles.treatmentDate}>
                    Effectué le{" "}
                    {new Date(treatment.date).toLocaleDateString("fr-FR", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </Text>

                  {treatment.reminderDate && (
                    <Text style={styles.treatmentReminder}>
                      Rappel prévu le{" "}
                      {new Date(treatment.reminderDate).toLocaleDateString(
                        "fr-FR",
                        {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        },
                      )}
                    </Text>
                  )}
                </View>
              ))
            )}
          </>
        )}
      </View>

      <StatusBar style="auto" />
    </ScrollView>
  );
};

export default TreatmentIndex;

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
  history: {
    color: "#28433A",
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 15,
    marginTop: 25,
  },
  historyText: {
    color: "#617369",
    fontSize: 14,
    marginBottom: 15,
  },
  redirectionButtons: {
    alignItems: "center",
    flexDirection: "row",
    gap: 12,
    marginBottom: 30,
  },
  addButton: {
    minHeight: 46,
    backgroundColor: "#193e32",
    borderRadius: 10,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 10,
    padding: 12,
  },
  add: {
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "600",
  },
  reminder: {
    color: "#193e32",
    fontSize: 14,
    fontWeight: "600",
  },
  treatment: {
    borderBottomWidth: 2,
    borderBottomColor: "#EBEEE9",
    marginBottom: 15,
  },
  treatmentName: {
    color: "#19372D",
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 10,
  },
  treatmentDate: {
    color: "#86948D",
    fontSize: 14,
    marginBottom: 15,
  },
  treatmentReminder: {
    color: "#2E4940",
    fontSize: 14,
    fontWeight: "500",
    marginBottom: 15,
  },
  errorText: {
    color: "#B3261E",
    fontSize: 14,
    marginBottom: 12,
  },
  input: {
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
  dropdownItem: {
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#eeeeee",
  },
  reminderButton: {
    minHeight: 46,
    backgroundColor: "#E8F0EA",
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 15,
    paddingVertical: 12,
    flex: 1,
  },
});
