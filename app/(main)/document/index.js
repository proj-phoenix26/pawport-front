import { useContext, useCallback, useState } from "react";
import { useFocusEffect } from "expo-router";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Linking,
  Alert,
} from "react-native";
import { buildUrl, getApiBaseUrl } from "../../../helpers/urlHelper";
import axios from "axios";
import { SessionContext } from "../../../context/SessionContext";
import * as DocumentPicker from "expo-document-picker";
import * as ImagePicker from "expo-image-picker";

const API_URL = getApiBaseUrl();

const Document = () => {
  const [animals, setAnimals] = useState([]);
  const [showAnimals, setShowAnimals] = useState(false);
  const [selectedAnimal, setSelectedAnimal] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [documentName, setDocumentName] = useState("");
  const [showFileOptions, setShowFileOptions] = useState(false);
  const [documents, setDocuments] = useState([]);

  const { user, token, isRestoringSession } = useContext(SessionContext);

  // Requête pour récuperer la liste des animaux
  const fetchAnimals = async () => {
    try {
      const response = await axios.get(buildUrl(API_URL, "animals"), {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        params: {
          isArchived: false,
        },
      });
      const animalsData = response.data.animalsData.map((animal) => ({
        name: animal.name,
        id: animal._id,
        type: animal.type,
      }));

      setAnimals(animalsData);
      // Remise à 0 des states au chargement de la page
      setSelectedAnimal(null);
      setShowFileOptions(false);
      setDocuments([]);
      setSelectedFile(null);
      setDocumentName("");
    } catch (error) {
      console.error("Erreur récupération animaux :", error.message);
    }
  };

  // Requête pour récuperer la liste des documents
  const fetchDocuments = async () => {
    try {
      if (!selectedAnimal || !token) return;
      const response = await axios.get(
        buildUrl(API_URL, `animal/documents/${selectedAnimal.id}`),
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setDocuments(response.data);
    } catch (error) {
      console.error("Erreur récupération documents :", error.message);
    }
  };

  // Ajout d'un document
  const pickDocument = async () => {
    const result = await DocumentPicker.getDocumentAsync({
      type: ["application/pdf", "image/*"],
      copyToCacheDirectory: true,
    });

    if (!result.canceled) {
      const file = result.assets[0];

      if (
        file.mimeType !== "application/pdf" &&
        !file.mimeType?.startsWith("image/")
      ) {
        Alert.alert(
          "Format non accepté",
          "Veuillez sélectionner un fichier PDF ou une image.",
        );
        return;
      }

      setSelectedFile({
        uri: file.uri,
        name: file.name,
        mimeType: file.mimeType,
      });

      setDocumentName(file.name);
    }
  };

  //  Ajout d'une image
  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: false,
      quality: 1,
    });

    if (!result.canceled) {
      const file = result.assets[0];

      setSelectedFile({
        uri: file.uri,
        name: file.fileName || "image.jpg",
        mimeType: file.mimeType || "image/jpeg",
      });

      setDocumentName(file.fileName || "Image");
    }
  };

  // Upload de l'image ou du document
  const uploadDocument = async () => {
    if (!selectedAnimal || !selectedFile) {
      Alert.alert(
        "Information manquante",
        "Veuillez sélectionner un animal et un fichier.",
      );
      return;
    }

    // Vérification doublon
    const alreadyExists = documents.some(
      (document) => document.name === selectedFile.name,
    );

    if (alreadyExists) {
      Alert.alert(
        "Fichier déjà existant",
        "Un document portant ce nom existe déjà pour cet animal.",
        [
          {
            text: "Recommencer",
            onPress: () => {
              setSelectedFile(null);
              setDocumentName("");
            },
          },
        ],
      );
      return;
    }

    const formData = new FormData();
    formData.append("document", {
      uri: selectedFile.uri,
      name: selectedFile.name,
      type: selectedFile.mimeType,
    });
    formData.append("name", documentName);
    formData.append("animalRef", selectedAnimal.id);

    try {
      await axios.post(
        buildUrl(API_URL, `animal/${selectedAnimal.id}/document/add`),
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        },
      );

      await fetchDocuments();

      setSelectedFile(null);
      setDocumentName("");
      setShowFileOptions(false);
    } catch (error) {
      console.error("Erreur upload :", error.response?.data || error.message);
    }
  };

  // Supprimer un document
  const deleteDocument = (documentId) => {
    Alert.alert(
      "Supprimer le document",
      "Êtes-vous sûr de vouloir supprimer ce document ? Cette action est irréversible.",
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
              await axios.delete(
                buildUrl(API_URL, `animal/document/delete/${documentId}`),
                {
                  headers: {
                    Authorization: `Bearer ${token}`,
                  },
                },
              );

              await fetchDocuments();
            } catch (error) {
              console.error(
                "Erreur suppression document :",
                error.response?.data || error.message,
              );
            }
          },
        },
      ],
    );
  };

  // Ouvrir un document
  const openDocument = async (url) => {
    try {
      await Linking.openURL(url);
    } catch (error) {
      console.error("Erreur ouverture document :", error);
    }
  };

  useFocusEffect(
    useCallback(() => {
      if (!token || isRestoringSession) return;

      fetchAnimals();
    }, [token, isRestoringSession]),
  );

  useFocusEffect(
    useCallback(() => {
      if (!token || isRestoringSession || !selectedAnimal) return;

      fetchDocuments();
    }, [token, isRestoringSession, selectedAnimal]),
  );

  // Sélectionne un animal et réinitialise les informations associées
  const selectAnimal = (animal) => {
    setShowAnimals(false);

    // Ne réinitialise pas les données si l'animal reste identique
    if (selectedAnimal?.id === animal?.id) {
      return;
    }

    setSelectedAnimal(animal);
    setShowFileOptions(false);
    setSelectedFile(null);
    setDocumentName("");
    setDocuments([]);
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.user}>{user?.firstName} / Espace propriétaire</Text>
      <Text style={styles.title}>Ajouter un document</Text>
      <View style={styles.globalContainer}>
        <Text style={styles.label}>Animal concerné</Text>

        <Pressable
          style={styles.animalSelector}
          onPress={() => setShowAnimals(!showAnimals)}
        >
          <Text>
            {selectedAnimal
              ? `${selectedAnimal.name} · (${selectedAnimal.type})`
              : "Choisir un animal"}
          </Text>
        </Pressable>

        {showAnimals && (
          <View style={styles.dropdown}>
            <Pressable
              style={styles.animalOption}
              onPress={() => selectAnimal(null)}
            >
              <Text>Choisir un animal</Text>
            </Pressable>

            {animals.map((animal) => (
              <Pressable
                key={animal.id}
                style={styles.animalOption}
                onPress={() => selectAnimal(animal)}
              >
                <Text>
                  {animal.name} · ({animal.type})
                </Text>
              </Pressable>
            ))}
          </View>
        )}

        <Text style={styles.sectionTitle}>
          {animals.length === 0
            ? "Vous n'avez pas encore ajouté d'animal à votre espace Pawport."
            : selectedAnimal
              ? `Documents de ${selectedAnimal.name}`
              : "Choisissez un animal"}
        </Text>

        <Text style={styles.description}>
          Les fichiers ajoutés ici sont associés uniquement à{" "}
          {selectedAnimal?.name || "l'animal sélectionné"}. Ils sont sauvegardés
          dans votre espace Pawport.
        </Text>

        <Pressable
          style={[styles.addButton, !selectedAnimal && styles.disabledButton]}
          onPress={() => setShowFileOptions(!showFileOptions)}
          disabled={!selectedAnimal}
        >
          <Text style={styles.addButtonText}>+ Ajouter un fichier</Text>
        </Pressable>

        {showFileOptions && (
          <View style={styles.fileOptions}>
            <Pressable onPress={pickImage} style={styles.optionButton}>
              <Text style={styles.optionText}>📷 Choisir une photo</Text>
            </Pressable>

            <Pressable onPress={pickDocument} style={styles.optionButton}>
              <Text style={styles.optionText}>📄 Choisir un document</Text>
            </Pressable>
          </View>
        )}

        {selectedFile && (
          <View style={styles.selectedFile}>
            <Text style={styles.fileName}>📎 {selectedFile.name}</Text>

            <Pressable style={styles.sendButton} onPress={uploadDocument}>
              <Text style={styles.sendButtonText}>Envoyer le document</Text>
            </Pressable>
          </View>
        )}

        <Text style={styles.sectionTitle}>Mes fichiers</Text>

        {documents.length > 0 ? (
          <View style={styles.documentsList}>
            {documents.map((document) => (
              <View key={document._id} style={styles.documentCard}>
                <Pressable
                  style={{
                    flex: 1,
                    flexDirection: "row",
                    alignItems: "center",
                  }}
                  onPress={() => openDocument(document.url)}
                >
                  <Text style={styles.documentIcon}>📄</Text>
                  <Text style={styles.documentName}>{document.name}</Text>
                </Pressable>

                <Pressable onPress={() => deleteDocument(document._id)}>
                  <Text>🗑️</Text>
                </Pressable>
              </View>
            ))}
          </View>
        ) : (
          <Text style={styles.emptyText}>
            Aucun document pour {selectedAnimal?.name || "cet animal"}.
          </Text>
        )}
      </View>
    </ScrollView>
  );
};

export default Document;

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: "#F6F7F2",
    padding: 25,
  },
  globalContainer: {
    backgroundColor: "white",
    padding: 20,
    borderRadius: 20,
    borderWidth: 0.5,
    borderColor: "#E5E5E5",
  },
  user: {
    color: "#53665A",
    marginBottom: 15,
  },

  title: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#1B3F32",
    marginBottom: 25,
  },

  label: {
    fontSize: 14,
    color: "#666666",
    marginBottom: 15,
  },

  sectionTitle: {
    fontSize: 19,
    fontWeight: "700",
    color: "#1B3F32",
    marginBottom: 12,
    marginTop: 10,
  },

  description: {
    fontSize: 13,
    color: "#777777",
    lineHeight: 20,
    marginBottom: 20,
  },

  addButton: {
    backgroundColor: "#1B3F32",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    marginBottom: 25,
  },
  disabledButton: {
    backgroundColor: "#BFC8C1",
    opacity: 0.6,
  },

  addButtonText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 15,
  },

  fileOptions: {
    backgroundColor: "#F5F7F5",
    borderRadius: 12,
    padding: 8,
    marginTop: 10,
  },

  optionButton: {
    padding: 13,
  },

  selectedFile: {
    backgroundColor: "#F5F7F5",
    padding: 15,
    borderRadius: 12,
    marginTop: 15,
  },

  fileName: {
    color: "#1B3F32",
    fontSize: 14,
    marginBottom: 12,
  },

  sendButton: {
    backgroundColor: "#DCE9DF",
    padding: 12,
    borderRadius: 10,
    alignItems: "center",
  },

  sendButtonText: {
    color: "#1B3F32",
    fontWeight: "700",
  },

  documentsList: {
    gap: 10,
  },

  documentCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F5F7F5",
    padding: 16,
    borderRadius: 12,
  },

  documentIcon: {
    fontSize: 22,
    marginRight: 12,
  },

  documentName: {
    flex: 1,
    color: "#1B3F32",
    fontSize: 14,
    fontWeight: "600",
  },

  emptyText: {
    color: "#999999",
    fontSize: 14,
    textAlign: "center",
    padding: 20,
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
});
