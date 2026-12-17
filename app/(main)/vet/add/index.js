import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
} from "react-native";
import { useLocalSearchParams, router } from "expo-router";
import { buildUrl, getApiBaseUrl } from "../../../../helpers/urlHelper";
import { useState, useEffect, useContext } from "react";
import { SessionContext } from "../../../../context/SessionContext";
import axios from "axios";

const API_URL = getApiBaseUrl();

export default function AddVetScreen() {
  // Récupération du vétérinaire et de l'éventuel animal sélectionné
  const { veterinary, animalId } = useLocalSearchParams();
  const { token, isRestoringSession } = useContext(SessionContext);

  const [animals, setAnimals] = useState([]);
  const [selectedAnimal, setSelectedAnimal] = useState(null);

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");

  const [isLoading, setIsLoading] = useState(false);

  const vet = JSON.parse(veterinary);

  const fetchAnimals = async () => {
    try {
      const response = await axios.get(buildUrl(API_URL, "animals"), {
        params: {
          isArchived: false,
        },
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      // Si l'utilisateur vient du passeport, affiche uniquement son animal
      if (animalId) {
        const filteredAnimals = response.data.animalsData.filter(
          (animal) => animal._id === animalId,
        );

        setAnimals(filteredAnimals);

        // Sélection automatique si l'animal est actif et disponible
        if (filteredAnimals.length > 0) {
          setSelectedAnimal(filteredAnimals[0]._id);
        } else {
          setSelectedAnimal(null);
        }
      } else {
        // Depuis la carte classique, affiche uniquement les animaux sans vétérinaire
        setAnimals(
          response.data.animalsData.filter((animal) => !animal.veterinaryRef),
        );
        setSelectedAnimal(null);
      }
    } catch (error) {
      console.error(
        "Erreur route /animals :",
        error.response?.data || error.message,
      );
    }
  };

  useEffect(() => {
    if (!isRestoringSession && token) {
      fetchAnimals();
    }
  }, [isRestoringSession, token, animalId]);

  // Harmonise la casse des noms et prénoms avant l'envoi au backend
  const formatName = (value) => {
    const name = value.trim().toLowerCase();

    if (!name) return null;

    return name.charAt(0).toUpperCase() + name.slice(1);
  };

  const handleAddVet = async () => {
    if (!selectedAnimal) return;

    try {
      setIsLoading(true);

      const response = await axios.post(
        buildUrl(API_URL, "veterinary/add"),
        {
          animalRef: selectedAnimal,
          officeName: vet.name,
          firstName: formatName(firstName),
          lastName: formatName(lastName),
          address: vet.address,
          email: vet.email,
          phoneNumber: vet.phone,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      console.log("Vétérinaire associé :", response.data);
      router.replace(`/animal/passport/${selectedAnimal}`);
    } catch (error) {
      console.error(
        "Erreur ajout vétérinaire :",
        error.response?.data || error.message,
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
        <Text style={styles.backButtonText}>← Retour à la carte</Text>
      </TouchableOpacity>
      <Text style={styles.title}>Associer un vétérinaire</Text>
      <View style={styles.vetCard}>
        <View style={styles.vetHeader}>
          <Text style={styles.vetName}>{vet.name}</Text>
          <Text style={styles.vetSubtitle}>CABINET VÉTÉRINAIRE</Text>
        </View>

        <View style={styles.vetDetails}>
          <View style={styles.detailRow}>
            <Text style={styles.detailIcon}>📍</Text>
            <Text style={styles.detail}>{vet.address}</Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailIcon}>☎</Text>
            <Text style={styles.detail}>
              {vet.phone || "Téléphone non renseigné"}
            </Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailIcon}>✉</Text>
            <Text style={styles.detail}>
              {vet.email || "Email non renseigné"}
            </Text>
          </View>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Pour quel compagnon ?</Text>

      <View style={styles.vetCard}>
        {animals.length === 0 ? (
          <>
            <Text style={styles.emptyText}>
              Aucun compagnon disponible pour une nouvelle association. Pour
              modifier un vétérinaire référent, rendez-vous dans le passeport de
              votre compagnon.
            </Text>

            <TouchableOpacity
              style={styles.addButton}
              onPress={() => router.push("/animal")}
            >
              <Text style={styles.addButtonText}>Voir mes animaux</Text>
            </TouchableOpacity>
          </>
        ) : (
          animals.map((animal) => (
            <TouchableOpacity
              key={animal._id}
              style={[
                styles.animalCard,
                {
                  backgroundColor:
                    selectedAnimal === animal._id ? "#1B3F32" : "#FFFFFF",
                },
              ]}
              onPress={() => setSelectedAnimal(animal._id)}
            >
              <View>
                <Text
                  style={{
                    color:
                      selectedAnimal === animal._id ? "#FFFFFF" : "#1B3F32",
                    fontWeight: "600",
                    fontSize: 16,
                  }}
                >
                  {animal.name}
                </Text>

                {animal.breed && (
                  <Text
                    style={{
                      color:
                        selectedAnimal === animal._id ? "#FFFFFF" : "#8A958E",
                      fontSize: 13,
                    }}
                  >
                    {animal.breed}
                  </Text>
                )}
              </View>

              {selectedAnimal === animal._id && (
                <Text style={styles.check}>✓</Text>
              )}
            </TouchableOpacity>
          ))
        )}

        {animals.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>Informations du vétérinaire</Text>

            <TextInput
              style={styles.input}
              placeholder="Prénom du vétérinaire"
              value={firstName}
              onChangeText={setFirstName}
            />

            <TextInput
              style={styles.input}
              placeholder="Nom du vétérinaire"
              value={lastName}
              onChangeText={setLastName}
            />

            <TouchableOpacity
              style={[
                styles.addButton,
                !selectedAnimal && styles.disabledButton,
              ]}
              disabled={!selectedAnimal || isLoading}
              onPress={handleAddVet}
            >
              <Text style={styles.addButtonText}>
                {isLoading
                  ? "Association en cours..."
                  : "Associer le vétérinaire"}
              </Text>
            </TouchableOpacity>
          </>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#F8FAF7",
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    color: "#1B3F32",
    marginBottom: 20,
  },
  vetAddress: {
    fontSize: 13,
    color: "#718078",
    marginTop: 5,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "600",
    color: "#1B3F32",
    marginBottom: 10,
    marginTop: 10,
  },
  animalCard: {
    padding: 18,
    marginVertical: 7,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#DCE7DF",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 5,
    elevation: 2,
  },
  check: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "700",
  },
  input: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#DCE7DF",
    borderRadius: 14,
    padding: 15,
    marginVertical: 6,
    fontSize: 15,
  },
  addButton: {
    backgroundColor: "#1B3F32",
    padding: 17,
    borderRadius: 16,
    alignItems: "center",
    marginTop: 25,
  },
  disabledButton: {
    backgroundColor: "#C9D2CC",
  },
  addButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
  vetCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 20,
    marginBottom: 25,
    borderWidth: 1,
    borderColor: "#E8EEE9",
  },
  vetHeader: {
    borderLeftWidth: 4,
    borderLeftColor: "#1B3F32",
    paddingLeft: 12,
    marginBottom: 20,
  },
  vetName: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1B3F32",
  },
  vetSubtitle: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.5,
    color: "#91A398",
    marginTop: 5,
  },
  vetDetails: {
    backgroundColor: "#F6F8F6",
    borderRadius: 14,
    padding: 14,
    gap: 14,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  detailIcon: {
    fontSize: 16,
    width: 22,
  },
  detail: {
    flex: 1,
    fontSize: 13,
    color: "#59665E",
    lineHeight: 19,
  },
  backButton: {
    alignSelf: "flex-start",
    marginBottom: 10,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: "#E8F0EA",
  },
  backButtonText: {
    color: "#1B3F32",
    fontSize: 14,
    fontWeight: "600",
  },
  emptyText: {
    color: "#59665E",
  },
});
