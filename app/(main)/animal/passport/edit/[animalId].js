import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
  Alert,
} from "react-native";
import { useLocalSearchParams, router } from "expo-router";
import { useState, useEffect, useContext } from "react";
import * as ImagePicker from "expo-image-picker";
import axios from "axios";
import { Feather } from "@react-native-vector-icons/feather";
import { FontAwesome } from "@react-native-vector-icons/fontawesome";
import { MaterialDesignIcons } from "@react-native-vector-icons/material-design-icons";
import { SessionContext } from "../../../../../context/SessionContext";
import { buildUrl, getApiBaseUrl } from "../../../../../helpers/urlHelper";

// URL du backend selon la plateforme utilisée (Android ou iOS)
const API_URL = getApiBaseUrl();

const EditAnimalPassport = () => {
  // Récupération de l'identifiant de l'animal depuis la route dynamique
  const { animalId } = useLocalSearchParams();

  // Récupération du token de l'utilisateur connecté
  const { token } = useContext(SessionContext);

  // Informations originales du passeport récupérées depuis le backend
  const [animal, setAnimal] = useState(null);

  // Informations modifiables par l'utilisateur
  const [name, setName] = useState("");
  const [weight, setWeight] = useState("");
  const [picture, setPicture] = useState(null);

  // Gestion du chargement, de l'enregistrement et des erreurs
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // RÉCUPÉRATION DU PASSEPORT
  // Récupère les informations à l'ouverture de l'écran
  // et lorsque l'identifiant ou le token change
  useEffect(() => {
    const fetchAnimal = async () => {
      try {
        setIsLoading(true);
        setErrorMessage("");

        // Récupération des informations actuelles de l'animal
        const response = await axios.get(
          buildUrl(API_URL, `/animal/passport/${animalId}`),
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            timeout: 10000,
          },
        );

        // Conservation des informations originales du passeport
        setAnimal(response.data);

        // Préremplissage du champ nom
        setName(response.data.name || "");

        // Le poids reste vide pour éviter d'ajouter une mesure en double
        setWeight("");

        // Aucune nouvelle photo n'est sélectionnée au chargement
        setPicture(null);
      } catch (error) {
        setAnimal(null);
        setErrorMessage("Impossible de récupérer le passeport.");
      } finally {
        // Arrêt du chargement, même si la requête échoue
        setIsLoading(false);
      }
    };

    // La requête nécessite un identifiant et un token
    if (animalId && token) {
      fetchAnimal();
    } else {
      setIsLoading(false);
      setErrorMessage("Passeport inaccessible.");
    }
  }, [animalId, token]);

  // SÉLECTION D'UNE PHOTO DEPUIS LA GALERIE
  const selectPicture = async () => {
    try {
      // Ouverture de la galerie avec expo-image-picker
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      // Enregistre la photo uniquement si l'utilisateur valide sa sélection
      if (!result.canceled) {
        setPicture(result.assets[0]);
        setErrorMessage("");
      }
    } catch (error) {
      setErrorMessage("Impossible d'ouvrir la galerie.");
    }
  };

  // PRISE D'UNE PHOTO AVEC L'APPAREIL PHOTO
  const takePicture = async () => {
    try {
      // Demande l'autorisation d'utiliser l'appareil photo
      const permission = await ImagePicker.requestCameraPermissionsAsync();

      // Arrête la fonction si l'utilisateur refuse l'autorisation
      if (!permission.granted) {
        setErrorMessage("L'accès à l'appareil photo est nécessaire.");
        return;
      }

      // Ouverture de l'appareil photo
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      // Conservation de la nouvelle photo dans le state
      if (!result.canceled) {
        setPicture(result.assets[0]);
        setErrorMessage("");
      }
    } catch (error) {
      setErrorMessage("Impossible d'ouvrir l'appareil photo.");
    }
  };

  // RETOUR VERS LE PASSEPORT
  const goBack = () => {
    // Retour à l'écran précédent si un historique existe
    if (router.canGoBack()) {
      router.back();
    } else {
      // Sinon, redirection directe vers le passeport de l'animal
      router.replace(`/animal/passport/${animalId}`);
    }
  };

  // ENREGISTREMENT DES MODIFICATIONS
  const handleUpdateAnimal = async () => {
    // Empêche une nouvelle requête pendant l'enregistrement
    if (isSaving) return;

    // Réinitialisation d'une éventuelle ancienne erreur
    setErrorMessage("");

    // Suppression des espaces inutiles au début et à la fin des champs
    const trimmedName = name.trim();
    const trimmedWeight = weight.trim();

    // Vérification du nom avant l'envoi au backend
    if (!trimmedName || trimmedName.length > 30) {
      setErrorMessage("Le nom doit contenir entre 1 et 30 caractères.");
      return;
    }

    // Accepte un poids avec un point ou une virgule
    // Exemple : "12,5" devient le nombre 12.5
    const newWeight = Number(trimmedWeight.replace(",", "."));

    // Le poids est facultatif : on le vérifie uniquement s'il est renseigné
    // Number.isFinite vérifie qu'il s'agit d'un nombre fini
    if (
      trimmedWeight !== "" &&
      (!Number.isFinite(newWeight) || newWeight < 0.1)
    ) {
      setErrorMessage("Le poids doit être supérieur ou égal à 0,1.");
      return;
    }

    try {
      setIsSaving(true);

      // FormData permet d'envoyer du texte et un fichier dans la même requête
      const formData = new FormData();

      // Le nom est systématiquement envoyé
      formData.append("name", trimmedName);

      // Ajoute une nouvelle mesure uniquement si un poids est renseigné
      // Cela permet de conserver l'historique sans créer de doublon inutile
      if (trimmedWeight !== "") {
        formData.append("weight", String(newWeight));
      }

      // Envoie une photo uniquement si l'utilisateur en a sélectionné une
      if (picture) {
        // Récupération de l'extension du fichier depuis son URI
        const extension = picture.uri.split(".").pop().toLowerCase();

        // Préparation du fichier pour son envoi au backend
        formData.append("picture", {
          uri: picture.uri,

          // Utilise le nom original du fichier s'il est disponible
          name: picture.fileName || `animal.${extension}`,

          // Utilise le type MIME fourni par ImagePicker
          // Sinon, le détermine à partir de l'extension
          type:
            picture.mimeType ||
            (extension === "jpg" ? "image/jpeg" : `image/${extension}`),
        });
      }

      // Envoi des modifications au backend
      // multipart/form-data permet notamment de transmettre le fichier image
      await axios.put(
        buildUrl(API_URL, `/passeport/update/${animalId}`),
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
          timeout: 30000,
        },
      );

      // Confirmation après le succès de la requête
      Alert.alert("Passeport modifié", "Informations enregistrées.");

      // Le passeport sera actualisé automatiquement grâce à useFocusEffect
      goBack();
    } catch (error) {
      // Affiche le message du backend s'il est disponible
      // Sinon, utilise un message générique
      setErrorMessage(
        error.response?.data?.message || "Impossible de modifier le passeport.",
      );
    } finally {
      // Fin de l'enregistrement, même en cas d'erreur
      setIsSaving(false);
    }
  };

  // GESTION DU CHARGEMENT ET DES ERREURS
  // Retour anticipé : affiche la patte pendant le chargement du passeport
  if (isLoading) {
    return (
      <View style={styles.loading}>
        <FontAwesome name="paw" size={40} color="#1B3F32" />
      </View>
    );
  }

  // Empêche l'affichage du formulaire si l'animal n'existe pas
  // ou si son passeport est archivé
  if (!animal || animal.isArchived) {
    return (
      <View style={styles.loading}>
        <Text style={styles.errorText}>
          {errorMessage || "Ce passeport ne peut pas être modifié."}
        </Text>

        <TouchableOpacity onPress={goBack}>
          <Text style={styles.link}>Retour au passeport</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // PRÉPARATION DES DONNÉES POUR L'AFFICHAGE
  // Affiche la nouvelle photo si elle existe, sinon la photo actuelle
  // Le ?. évite une erreur lorsque picture vaut null
  const avatar = picture?.uri || animal.avatar;

  // Récupère la dernière mesure de poids enregistrée
  // Le tableau conserve l'historique des mesures
  const lastWeight =
    animal.weight?.length > 0
      ? animal.weight[animal.weight.length - 1].value
      : null;

  // AFFICHAGE DU FORMULAIRE
  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      {/* Retour au passeport, désactivé pendant l'enregistrement */}
      <TouchableOpacity
        style={styles.backButton}
        onPress={goBack}
        disabled={isSaving}
      >
        <Feather name="arrow-left" size={20} color="#1B3F32" />
        <Text style={styles.link}>Retour au passeport</Text>
      </TouchableOpacity>

      <Text style={styles.title}>Modifier les informations</Text>

      <Text style={styles.description}>
        Personnalisez le passeport de {animal.name}.
      </Text>

      {/* PHOTO DE L'ANIMAL */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Photo de l'animal</Text>

        <View style={styles.photoContainer}>
          {/* Affiche la photo actuelle ou la nouvelle photo sélectionnée.
              Si aucune photo n'existe, affiche l'icône de l'espèce. */}
          {avatar ? (
            <Image source={{ uri: avatar }} style={styles.avatar} />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <MaterialDesignIcons
                name={animal.icon || "paw"}
                size={46}
                color="#1B3F32"
              />
            </View>
          )}
        </View>

        <View style={styles.photoActions}>
          {/* Sélection d'une image depuis la galerie */}
          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={selectPicture}
            disabled={isSaving}
          >
            <Feather name="image" size={18} color="#1B3F32" />
            <Text style={styles.secondaryText}>Galerie</Text>
          </TouchableOpacity>

          {/* Prise d'une nouvelle photo */}
          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={takePicture}
            disabled={isSaving}
          >
            <Feather name="camera" size={18} color="#1B3F32" />
            <Text style={styles.secondaryText}>Appareil photo</Text>
          </TouchableOpacity>
        </View>

        {/* Annule la nouvelle sélection sans supprimer la photo actuelle */}
        {picture && (
          <TouchableOpacity
            disabled={isSaving}
            onPress={() => setPicture(null)}
          >
            <Text style={styles.link}>Annuler la sélection</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* INFORMATIONS GÉNÉRALES */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Informations générales</Text>

        {/* Champ contrôlé : sa valeur est liée au state name */}
        <Text style={styles.label}>Nom</Text>

        <TextInput
          style={styles.input}
          value={name}
          onChangeText={setName}
          maxLength={30}
          editable={!isSaving}
        />

        {/* Informations disponibles en lecture seule pour le MVP */}
        <Text style={styles.label}>Race</Text>
        <Text style={styles.readOnly}>{animal.breed || "Non renseignée"}</Text>

        <Text style={styles.label}>Numéro de puce</Text>
        <Text style={styles.readOnly}>
          {animal.microchip || "Non renseigné"}
        </Text>

        {/* Affichage de la dernière mesure enregistrée */}
        <Text style={styles.label}>Poids actuel</Text>
        <Text style={styles.readOnly}>
          {lastWeight !== null ? `${lastWeight} kg` : "Non renseigné"}
        </Text>

        {/* Champ facultatif permettant d'ajouter une nouvelle mesure */}
        <Text style={styles.label}>Nouveau poids (facultatif)</Text>

        <TextInput
          style={styles.input}
          value={weight}
          onChangeText={setWeight}
          keyboardType="decimal-pad"
          placeholder="Nouveau poids en kg"
          editable={!isSaving}
        />

        <Text style={styles.description}>
          Laissez ce champ vide pour conserver le poids actuel.
        </Text>
      </View>

      {/* VÉTÉRINAIRE RÉFÉRENT */}

      {/* Information en lecture seule.
          La modification du vétérinaire se fait depuis le passeport. */}
      <View style={styles.card}>
        <View style={styles.sectionHeader}>
          <Feather name="map-pin" size={22} color="#1B3F32" />
          <Text style={styles.sectionTitle}>Vétérinaire référent</Text>
        </View>

        <Text style={styles.description}>
          {animal.veterinary
            ? animal.veterinary.officeName
            : "Aucun vétérinaire renseigné."}
        </Text>
      </View>

      {/* MESSAGES D'ERREUR */}

      {/* Affiche un message uniquement lorsqu'une erreur est présente */}
      {!!errorMessage && <Text style={styles.errorText}>{errorMessage}</Text>}

      {/* ACTIONS DU FORMULAIRE */}
      <View style={styles.buttonsContainer}>
        {/* Enregistrement des modifications.
            Le bouton est désactivé pendant la requête. */}
        <TouchableOpacity
          style={[styles.primaryButton, isSaving && styles.disabled]}
          onPress={handleUpdateAnimal}
          disabled={isSaving}
        >
          <Text style={styles.primaryText}>
            {isSaving ? "Enregistrement..." : "Enregistrer"}
          </Text>
        </TouchableOpacity>

        {/* Retour au passeport sans enregistrer les modifications */}
        <TouchableOpacity
          style={styles.cancelButton}
          onPress={goBack}
          disabled={isSaving}
        >
          <Text style={styles.cancelText}>Annuler</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

export default EditAnimalPassport;

const styles = StyleSheet.create({
  // Structure générale de la page
  container: {
    flex: 1,
    backgroundColor: "#F6F7F2",
  },
  content: {
    padding: 25,
    gap: 15,
  },

  // Écran de chargement et d'erreur
  loading: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    gap: 15,
  },

  // Navigation et titres
  backButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  title: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#1B3F32",
  },
  description: {
    fontSize: 13,
    lineHeight: 19,
    color: "#5D7065",
  },

  // Cartes et titres des différentes sections
  card: {
    backgroundColor: "white",
    borderRadius: 20,
    borderWidth: 0.5,
    borderColor: "#E5E5E5",
    padding: 20,
    gap: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1B3F32",
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  // Affichage de la photo de l'animal
  photoContainer: {
    alignItems: "center",
    padding: 10,
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
  },
  avatarPlaceholder: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "#E8F0EC",
    justifyContent: "center",
    alignItems: "center",
  },

  // Boutons de sélection de photo
  photoActions: {
    flexDirection: "row",
    gap: 10,
  },
  secondaryButton: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#E8F0EC",
    borderRadius: 10,
    gap: 7,
    padding: 12,
  },
  secondaryText: {
    color: "#1B3F32",
    fontSize: 12,
    fontWeight: "600",
  },

  // Champs du formulaire
  label: {
    fontWeight: "600",
    color: "#415850",
  },
  input: {
    borderWidth: 1,
    borderColor: "#cccccc",
    borderRadius: 10,
    padding: 15,
    color: "#1B3F32",
  },

  // Informations non modifiables
  readOnly: {
    backgroundColor: "#F6F7F2",
    borderRadius: 10,
    padding: 15,
    color: "#5D7065",
  },

  // Organisation des boutons Enregistrer et Annuler
  buttonsContainer: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 15,
  },

  // Bouton d'enregistrement
  primaryButton: {
    flex: 2,
    backgroundColor: "#1B3F32",
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    padding: 15,
  },
  primaryText: {
    color: "#FFFFFF",
    fontWeight: "600",
    fontSize: 15,
  },

  // Bouton d'annulation
  cancelButton: {
    flex: 1,
    padding: 15,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#1B3F32",
    alignItems: "center",
    justifyContent: "center",
  },
  cancelText: {
    color: "#1B3F32",
    fontSize: 15,
    fontWeight: "600",
  },

  // Liens de navigation
  link: {
    fontSize: 14,
    color: "#1B3F32",
    fontWeight: "600",
    textDecorationLine: "none",
    borderBottomWidth: 0.5,
    borderBottomColor: "#193e32",
    paddingBottom: 3,
    alignSelf: "flex-start",
  },

  // Apparence du bouton pendant l'enregistrement
  disabled: {
    opacity: 0.45,
  },

  // Messages d'erreur
  errorText: {
    fontSize: 14,
    color: "#B00020",
  },
});
