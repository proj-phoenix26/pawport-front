import { useState, useEffect, useContext } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Platform,
  ScrollView,
  Image,
  Pressable,
} from "react-native";
import { Feather } from "@react-native-vector-icons/feather";
import { SessionContext } from "../../../../context/SessionContext";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useRouter, useLocalSearchParams } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import { buildUrl, getApiBaseUrl } from "../../../../helpers/urlHelper";
import axios from "axios";

const API_URL = getApiBaseUrl();

const AddAnimal = () => {
  const router = useRouter();
  const { from } = useLocalSearchParams();
  const { user, token } = useContext(SessionContext);

  const [name, setName] = useState("");
  const [sex, setSex] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [microchipNumber, setMicrochipNumber] = useState("");
  const [breed, setBreed] = useState("");
  const [weight, setWeight] = useState("");
  const [picture, setPicture] = useState(null);
  const [errors, setErrors] = useState({});

  // Espèces
  const [species, setSpecies] = useState([]);
  const [speciesRef, setSpeciesRef] = useState("");
  const [showSpecies, setShowSpecies] = useState(false);

  // Récupération des espèces depuis le backend
  useEffect(() => {
    const fetchSpecies = async () => {
      try {
        const response = await fetch(buildUrl(API_URL, "species"));
        const data = await response.json();

        if (data.result) {
          setSpecies(data.species);
        }
      } catch (error) {
        console.log("Erreur récupération espèces :", error);
      }
    };

    fetchSpecies();
  }, []);

  // Sélection de la photo
  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled) {
      setPicture(result.assets[0]);
    }
  };

  // Création de l'animal
  const handleSubmit = async () => {
    try {
      const formData = new FormData();

      formData.append("name", name);
      formData.append("sex", sex);
      formData.append("speciesRef", speciesRef);

      if (dateOfBirth) {
        formData.append("dateOfBirth", dateOfBirth.toISOString());
      }

      if (breed) {
        formData.append("breed", breed);
      }

      if (microchipNumber) {
        formData.append("microchipNumber", microchipNumber);
      }

      // Ajoute le poids uniquement si le champ est renseigné
      if (weight !== "") {
        // Remplace la virgule par un point avant la conversion en nombre
        formData.append("weight", Number(weight.replace(",", ".")));
      }

      // Ajoute la photo de l'animal au FormData si elle a été sélectionnée
      if (picture) {
        // Récupère l'extension du fichier depuis son URI
        const extension = picture.uri.split(".").pop().toLowerCase();

        // Transmet directement le fichier depuis son emplacement sur le téléphone
        formData.append("picture", {
          uri: picture.uri,

          // Utilise le nom d'origine ou génère un nom par défaut
          name: picture.fileName || `animal.${extension}`,

          // Utilise le type MIME d'origine ou le détermine selon l'extension
          type:
            picture.mimeType ||
            (extension === "jpg" ? "image/jpeg" : `image/${extension}`),
        });
      }

      // Envoie les informations et la photo au backend
      const response = await axios.post(
        buildUrl(API_URL, "animal/add"),
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        },
      );

      // Retourne à l'écran précédent après la création
      router.back();
    } catch (error) {
      // Récupère les erreurs de validation retournées par le backend
      console.log(
        "Erreur ajout animal :",
        error.response?.data || error.message,
      );

      setErrors(error.response?.data?.errors || {});
    }
  };

  // Renvoie tout les messages d'erreur de la BDD
  const error = (field) => {
    return errors?.[field] ? (
      <Text style={styles.error}>{errors[field]}</Text>
    ) : null;
  };

  // Efface le message d'erreur du champ modifié
  const clearError = (field) => {
    setErrors((previousErrors) => ({
      ...previousErrors,
      [field]: null,
    }));
  };

  // Récupérer le nom de l'espèce sélectionnée
  const selectedSpecies = species.find((element) => element._id === speciesRef);

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.user}>{user.firstName} / Espace propriétaire</Text>
      <View style={styles.pageHeader}>
        {from === "animal" && (
          <Pressable onPress={() => router.back()}>
            <Feather name="arrow-left" size={24} color="#193e32" />
          </Pressable>
        )}
        <Text style={styles.title}>Ajouter un animal</Text>
      </View>

      <View style={styles.globalContainer}>
        <Text style={styles.information}>
          Renseigne les informations de ton compagnon pour créer sa fiche
        </Text>

        <Text style={styles.label}>Nom</Text>

        <TextInput
          style={styles.input}
          value={name}
          onChangeText={(text) => {
            setName(text);
            clearError("name");
          }}
        />

        {error("name")}

        <Text style={styles.label}>Espèce</Text>

        <TouchableOpacity
          style={styles.input}
          onPress={() => setShowSpecies(!showSpecies)}
        >
          <Text>
            {selectedSpecies ? selectedSpecies.name : "Choisir une espèce"}
          </Text>
        </TouchableOpacity>

        {error("speciesRef")}

        {showSpecies && (
          <View style={styles.dropdown}>
            {species.map((element) => (
              <TouchableOpacity
                key={element._id}
                style={styles.dropdownItem}
                onPress={() => {
                  setSpeciesRef(element._id);
                  setShowSpecies(false);
                  clearError("speciesRef");
                }}
              >
                <Text>{element.name}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        <Text style={styles.label}>Sexe</Text>

        <View style={styles.sexContainer}>
          <TouchableOpacity
            style={[
              styles.sexButton,
              sex === "mâle" && styles.sexButtonSelected,
            ]}
            onPress={() => {
              setSex("mâle");
              clearError("sex");
            }}
          >
            <Text
              style={[
                styles.sexButtonText,
                sex === "mâle" && styles.sexButtonTextSelected,
              ]}
            >
              Mâle
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.sexButton,
              sex === "femelle" && styles.sexButtonSelected,
            ]}
            onPress={() => {
              setSex("femelle");
              clearError("sex");
            }}
          >
            <Text
              style={[
                styles.sexButtonText,
                sex === "femelle" && styles.sexButtonTextSelected,
              ]}
            >
              Femelle
            </Text>
          </TouchableOpacity>
        </View>

        {error("sex")}

        <Text style={styles.label}>Date de naissance</Text>

        <TouchableOpacity
          style={styles.input}
          onPress={() => setShowDatePicker(true)}
        >
          <Text>
            {dateOfBirth
              ? dateOfBirth.toLocaleDateString("fr-FR")
              : "Choisir une date"}
          </Text>
        </TouchableOpacity>

        {error("dateOfBirth")}

        {showDatePicker && (
          <>
            <DateTimePicker
              value={dateOfBirth || new Date()}
              mode="date"
              display={Platform.OS === "ios" ? "inline" : "calendar"}
              maximumDate={new Date()}
              onValueChange={(event, selectedDate) => {
                // Ferme automatiquement le calendrier sur Android
                if (Platform.OS === "android") {
                  setShowDatePicker(false);
                }

                // Enregistre la date sélectionnée
                if (selectedDate) {
                  setDateOfBirth(selectedDate);
                  clearError("dateOfBirth");
                }
              }}
              onDismiss={() => setShowDatePicker(false)}
            />

            {/* Affiche le bouton de validation uniquement sur iOS */}
            {Platform.OS === "ios" && (
              <TouchableOpacity
                style={styles.validateButton}
                onPress={() => setShowDatePicker(false)}
              >
                <Text style={styles.validateButtonText}>Valider la date</Text>
              </TouchableOpacity>
            )}
          </>
        )}

        <Text style={styles.label}>Poids (facultatif) </Text>

        {error("weight")}

        <TextInput
          style={styles.input}
          value={weight}
          onChangeText={setWeight}
          keyboardType="decimal-pad"
        />

        <Text style={styles.label}>Race (facultatif) </Text>

        {error("breed")}

        <TextInput style={styles.input} value={breed} onChangeText={setBreed} />

        <Text style={styles.label}>Numéro de puce (facultatif)</Text>

        {error("microchipNumber")}

        <TextInput
          style={styles.input}
          value={microchipNumber}
          onChangeText={setMicrochipNumber}
          keyboardType="numeric"
          maxLength={15}
        />

        <Text style={styles.information}>
          15 chiffres, sans espaces. Laisse ce champ vide si tu ne connais pas
          le numéro.
        </Text>

        <TouchableOpacity style={styles.photoButton} onPress={pickImage}>
          <Text style={styles.photoButtonText}>
            {picture ? "↻ Changer la photo" : "+ Ajouter une photo"}
          </Text>
        </TouchableOpacity>

        {picture && (
          <View style={styles.photoContainer}>
            <Image source={{ uri: picture.uri }} style={styles.photoPreview} />

            <TouchableOpacity onPress={() => setPicture(null)}>
              <Text style={styles.cancelPhoto}>Annuler la photo</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.buttonsContainer}>
          <TouchableOpacity style={styles.addButton} onPress={handleSubmit}>
            <Text style={styles.addButtonText}>Créer le passeport</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.cancelButton}
            onPress={() => router.back()}
          >
            <Text style={styles.cancelButtonText}>Annuler</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
};

export default AddAnimal;

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#F6F7F2",
    padding: 25,
    gap: 15,
  },
  globalContainer: {
    backgroundColor: "white",
    padding: 20,
    borderRadius: 20,
    borderWidth: 0.5,
    borderColor: "#E5E5E5",
  },
  pageHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  title: {
    fontSize: 26,
    fontWeight: "700",
    color: "#1B3F32",
  },
  user: {
    color: "#53665A",
  },
  input: {
    borderWidth: 1,
    borderColor: "#cccccc",
    borderRadius: 10,
    padding: 15,
  },
  label: {
    fontWeight: "600",
    marginBottom: 10,
    marginTop: 20,
    color: "#415850",
  },
  sexContainer: {
    flexDirection: "row",
    gap: 15,
  },
  sexButton: {
    flex: 1,
    padding: 15,
    borderWidth: 1,
    borderColor: "#cccccc",
    borderRadius: 10,
    alignItems: "center",
  },
  sexButtonSelected: {
    backgroundColor: "#1B3F32",
    borderColor: "#1B3F32",
  },

  sexButtonText: {
    color: "#415850",
    fontWeight: "600",
  },

  sexButtonTextSelected: {
    color: "#FFFFFF",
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
  information: {
    marginTop: 10,
    color: "#5D7065",
  },
  validateButton: {
    backgroundColor: "#1B3F32",
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 10,
  },

  validateButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
  buttonsContainer: {
    flexDirection: "row",
    gap: 12,
    marginTop: 25,
  },

  cancelButton: {
    flex: 1,
    padding: 15,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#1B3F32",
    alignItems: "center",
  },

  cancelButtonText: {
    color: "#1B3F32",
    fontSize: 15,
    fontWeight: "600",
  },

  addButton: {
    flex: 2,
    padding: 15,
    borderRadius: 12,
    backgroundColor: "#1B3F32",
    alignItems: "center",
  },

  addButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "600",
  },
  photoButton: {
    alignSelf: "center",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    backgroundColor: "#E8F0EC",
    marginTop: 20,
  },

  photoButtonText: {
    color: "#1B3F32",
    fontSize: 15,
    fontWeight: "500",
  },

  photoContainer: {
    alignItems: "center",
    marginTop: 15,
  },

  photoPreview: {
    width: 120,
    height: 120,
    borderRadius: 60,
  },

  cancelPhoto: {
    color: "#B00020",
    marginTop: 10,
    textDecorationLine: "underline",
  },
  error: {
    color: "#B00020",
    fontSize: 14,
    marginTop: 10,
  },
});
