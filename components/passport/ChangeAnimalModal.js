import {
  Modal,
  View,
  Text,
  Pressable,
  StyleSheet,
  ScrollView,
  Image,
  PanResponder,
} from "react-native";
import { useState, useEffect, useContext } from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@react-native-vector-icons/feather";
import { FontAwesome } from "@react-native-vector-icons/fontawesome";
import { MaterialDesignIcons } from "@react-native-vector-icons/material-design-icons";
import axios from "axios";
import { SessionContext } from "../../context/SessionContext";
import { buildUrl, getApiBaseUrl } from "../../helpers/urlHelper";

// URL du backend selon la plateforme utilisée (Android ou iOS)
const API_URL = getApiBaseUrl();

// Props transmises par le passeport :
// isVisible : indique si la modale est ouverte
// setIsVisible : permet de modifier sa visibilité
// currentAnimalId : identifiant de l'animal actuellement consulté
// onSelect : fonction appelée lorsqu'un animal est sélectionné

const ChangeAnimalModal = ({
  isVisible,
  setIsVisible,
  currentAnimalId,
  onSelect,
}) => {
  // Récupération des marges de sécurité de l'écran
  const insets = useSafeAreaInsets();

  // Récupération du token de l'utilisateur connecté
  const { token } = useContext(SessionContext);

  // Liste des animaux actifs de l'utilisateur
  const [animals, setAnimals] = useState([]);

  // Gestion du chargement et des erreurs
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  // FERMETURE DE LA MODALE
  // Modifie le state de visibilité situé dans le composant parent
  const closeModal = () => {
    setIsVisible(false);
  };

  // Permet de fermer la modale en glissant vers le bas
  const panResponder = PanResponder.create({
    onStartShouldSetPanResponder: () => true,

    onPanResponderRelease: (event, gestureState) => {
      if (gestureState.dy > 50) {
        closeModal();
      }
    },
  });

  // RÉCUPÉRATION DES ANIMAUX
  // Récupère les animaux à chaque ouverture de la modale
  useEffect(() => {
    // Aucune requête lorsque la modale est fermée
    if (!isVisible) return;

    // La requête nécessite un utilisateur authentifié
    if (!token) {
      setAnimals([]);
      setIsLoading(false);
      setErrorMessage("Impossible de récupérer les animaux.");
      return;
    }

    // Permet d'ignorer une réponse API après la fermeture de la modale
    let isActive = true;

    const fetchAnimals = async () => {
      try {
        // Réinitialisation du chargement, des erreurs et de la liste
        setIsLoading(true);
        setErrorMessage("");
        setAnimals([]);

        // La route /animals retourne les animaux actifs par défaut
        const response = await axios.get(buildUrl(API_URL, "/animals"), {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          timeout: 10000,
        });

        // Enregistre les animaux si l'effet est toujours actif
        if (isActive) {
          setAnimals(response.data.animalsData);
        }
      } catch (error) {
        if (isActive) {
          setErrorMessage("Impossible de récupérer les animaux.");
        }
      } finally {
        // Arrêt du chargement, même si la requête échoue
        if (isActive) {
          setIsLoading(false);
        }
      }
    };

    fetchAnimals();

    // Fonction de nettoyage exécutée lorsque la modale se ferme,
    // lorsque le token change ou lorsque le composant est démonté
    return () => {
      isActive = false;
    };

    // Relance l'effet lorsque la visibilité ou le token change
  }, [isVisible, token]);

  // AFFICHAGE DE LA MODALE
  return (
    <Modal
      visible={isVisible}
      transparent={true}
      animationType="slide"
      onRequestClose={closeModal}
    >
      <View style={styles.overlay}>
        {/* Un appui en dehors de la modale permet de la fermer */}
        <Pressable style={styles.backdrop} onPress={closeModal} />

        {/* Ajoute la marge de sécurité en bas de l'écran */}
        <View style={[styles.container, { paddingBottom: 20 + insets.bottom }]}>
          {/* Zone permettant de fermer la modale par glissement */}
          <View style={styles.indicatorZone} {...panResponder.panHandlers}>
            <View style={styles.indicator} />
          </View>
          {/* EN-TÊTE DE LA MODALE */}
          <View style={styles.header}>
            <Text style={styles.title}>Changer d'animal</Text>

            <Pressable style={styles.closeButton} onPress={closeModal}>
              <Feather name="x" size={22} color="#193e32" />
            </Pressable>
          </View>

          <Text style={styles.description}>
            Sélectionnez le passeport à consulter.
          </Text>

          {/* LISTE DES ANIMAUX */}

          {/* Quatre affichages possibles :
              1. Chargement
              2. Message d'erreur
              3. Aucun animal actif
              4. Liste des animaux disponibles */}
          {isLoading ? (
            <View style={styles.loading}>
              <FontAwesome name="paw" size={32} color="#193e32" />
            </View>
          ) : errorMessage ? (
            <Text style={styles.errorText}>{errorMessage}</Text>
          ) : animals.length === 0 ? (
            <Text style={styles.description}>Aucun animal actif.</Text>
          ) : (
            <ScrollView showsVerticalScrollIndicator={false}>
              {/* Parcourt le tableau pour afficher chaque animal */}
              {animals.map((animal) => {
                // Vérifie si cet animal correspond au passeport actuel
                const isSelected = animal._id === currentAnimalId;

                return (
                  <Pressable
                    key={animal._id}
                    style={[
                      styles.animalItem,
                      isSelected && styles.selectedAnimal,
                    ]}
                    onPress={() => onSelect(animal._id)}
                  >
                    {/* Affiche la photo ou l'icône de l'espèce */}
                    {animal.avatar ? (
                      <Image
                        source={{ uri: animal.avatar }}
                        style={styles.avatar}
                      />
                    ) : (
                      <View style={styles.avatarPlaceholder}>
                        <MaterialDesignIcons
                          name={animal.icon || "paw"}
                          size={26}
                          color="#193e32"
                        />
                      </View>
                    )}

                    {/* Informations de l'animal */}
                    <View style={styles.animalDetails}>
                      <Text style={styles.animalName}>{animal.name}</Text>

                      {/* La race est affichée uniquement si elle existe */}
                      <Text style={styles.animalDescription}>
                        {animal.type}
                        {animal.breed ? ` · ${animal.breed}` : ""}
                      </Text>

                      {/* Identifie visuellement le passeport actuel */}
                      {isSelected && (
                        <Text style={styles.selectedText}>
                          Passeport actuel
                        </Text>
                      )}
                    </View>

                    {/* La coche indique l'animal actuellement consulté */}
                    <Feather
                      name={isSelected ? "check-circle" : "chevron-right"}
                      size={22}
                      color="#193e32"
                    />
                  </Pressable>
                );
              })}
            </ScrollView>
          )}
        </View>
      </View>
    </Modal>
  );
};

export default ChangeAnimalModal;

const styles = StyleSheet.create({
  // Fond sombre derrière la modale
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.4)",
    justifyContent: "flex-end",
  },

  // Zone permettant de fermer la modale
  backdrop: {
    flex: 1,
  },

  // Conteneur principal affiché en bas de l'écran
  container: {
    backgroundColor: "#ffffff",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: "75%",
    padding: 20,
  },

  // Zone de détection du glissement
  indicatorZone: {
    paddingVertical: 10,
    alignItems: "center",
  },

  // Indicateur visuel en haut de la modale
  indicator: {
    width: 36,
    height: 4,
    backgroundColor: "#d3d9d4",
    borderRadius: 2,
  },

  // En-tête et titre
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    color: "#193e32",
    flex: 1,
  },

  // Bouton de fermeture
  closeButton: {
    backgroundColor: "#E2EDDB",
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
  },

  // Texte descriptif
  description: {
    fontSize: 14,
    color: "#53665a",
    marginBottom: 20,
  },

  // Carte représentant un animal
  animalItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderWidth: 1,
    borderColor: "#E5E5E5",
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
  },

  // Style supplémentaire pour le passeport actuel
  selectedAnimal: {
    backgroundColor: "#EDF2E8",
    borderColor: "#193e32",
  },

  // Photo de l'animal
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
  },

  // Icône affichée en l'absence de photo
  avatarPlaceholder: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#E2EDDB",
    alignItems: "center",
    justifyContent: "center",
  },

  // Informations de l'animal
  animalDetails: {
    flex: 1,
    gap: 4,
  },
  animalName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#193e32",
  },
  animalDescription: {
    fontSize: 13,
    color: "#53665a",
  },

  // Libellé identifiant le passeport actuel
  selectedText: {
    fontSize: 12,
    color: "#193e32",
    fontWeight: "600",
  },

  // Indicateur de chargement
  loading: {
    alignItems: "center",
    padding: 30,
  },

  // Message d'erreur
  errorText: {
    fontSize: 14,
    color: "#b42318",
    textAlign: "center",
    marginVertical: 20,
  },
});
