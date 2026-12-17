import {
  Animated,
  Easing,
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  Pressable,
} from "react-native";
import { useLocalSearchParams, useFocusEffect, router } from "expo-router";
import { useCallback, useContext, useRef, useState } from "react";
import axios from "axios";
import { SessionContext } from "../../../../context/SessionContext";
import { buildUrl, getApiBaseUrl } from "../../../../helpers/urlHelper";
import { FontAwesome } from "@react-native-vector-icons/fontawesome";
import { Feather } from "@react-native-vector-icons/feather";
import { MaterialDesignIcons } from "@react-native-vector-icons/material-design-icons";
import ChangeAnimalModal from "../../../../components/passport/ChangeAnimalModal";
import ArchiveAnimalModal from "../../../../components/passport/ArchiveAnimalModal";

// URL du backend selon la plateforme utilisée (Android ou iOS)
const API_URL = getApiBaseUrl();

// Correspondance entre les valeurs du backend et les libellés affichés
const archiveReasons = {
  perdu: "Perte",
  décédé: "Décès",
  adopté: "Adoption",
};

const AnimalPassport = () => {
  // Récupération de l'identifiant de l'animal depuis la route dynamique
  const { animalId, from } = useLocalSearchParams();

  // Récupération du token de l'utilisateur connecté
  const { token } = useContext(SessionContext);

  // Informations du passeport
  const [animal, setAnimal] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  // Gestion de l'ouverture et de la fermeture des modales
  const [isChangeVisible, setIsChangeVisible] = useState(false);
  const [isArchiveVisible, setIsArchiveVisible] = useState(false);

  // Gestion de la requête d'archivage
  const [isArchiving, setIsArchiving] = useState(false);
  const [archiveError, setArchiveError] = useState("");

  const fadeAnim = useRef(new Animated.Value(0)).current;
  useFocusEffect(
    useCallback(() => {
      fadeAnim.setValue(0);

      const animation = Animated.loop(
        Animated.sequence([
          Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 800,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(fadeAnim, {
            toValue: 0,
            duration: 800,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ]),
      );

      animation.start();

      return () => {
        animation.stop();
        fadeAnim.setValue(0);
      };
    }, [fadeAnim]),
  );

  // RÉCUPÉRATION DU PASSEPORT
  // useFocusEffect actualise les données chaque fois que
  // l'écran devient actif, notamment après une modification.
  // useCallback évite de recréer inutilement la fonction à chaque rendu.
  useFocusEffect(
    useCallback(() => {
      // Permet d'ignorer une réponse API si l'utilisateur quitte l'écran
      let isActive = true;

      const fetchAnimal = async () => {
        // Vérification des informations nécessaires à la requête
        if (!animalId || !token) {
          setAnimal(null);
          setIsLoading(false);
          setErrorMessage("Passeport inaccessible.");
          return;
        }

        try {
          setIsLoading(true);
          setErrorMessage("");

          // Récupération du passeport de l'animal sélectionné
          const response = await axios.get(
            buildUrl(API_URL, `/animal/passport/${animalId}`),
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
              timeout: 10000,
            },
          );

          // Enregistrement des données si l'écran est toujours actif
          if (isActive) {
            setAnimal(response.data);
          }
        } catch (error) {
          // Affichage d'un message si la requête échoue
          if (isActive) {
            setAnimal(null);
            setErrorMessage("Impossible de récupérer le passeport.");
          }
        } finally {
          // Arrêt du chargement, que la requête réussisse ou échoue
          if (isActive) {
            setIsLoading(false);
          }
        }
      };

      fetchAnimal();

      // Fonction de nettoyage exécutée lorsque l'écran perd le focus
      return () => {
        isActive = false;
      };

      // La fonction est également recréée si l'animalId ou le token change
    }, [animalId, token]),
  );

  // CHANGEMENT D'ANIMAL
  // Fonction transmise à ChangeAnimalModal via la prop onSelect
  const handleChangeAnimal = (selectedAnimalId) => {
    // Fermeture de la modale après la sélection
    setIsChangeVisible(false);

    // Navigation uniquement si un autre animal est sélectionné
    if (selectedAnimalId !== animalId) {
      // replace évite d'empiler plusieurs passeports dans la navigation
      router.replace(`/animal/passport/${selectedAnimalId}`);
    }
  };

  // ARCHIVAGE DE L'ANIMAL
  const openArchiveModal = () => {
    // Réinitialisation d'une éventuelle ancienne erreur
    setArchiveError("");
    setIsArchiveVisible(true);
  };

  // Fonction appelée par ArchiveAnimalModal après confirmation du motif
  const handleArchiveAnimal = async (archiveReason) => {
    try {
      // Indique que l'archivage est en cours
      setIsArchiving(true);
      setArchiveError("");

      // Envoi du motif d'archivage au backend
      // L'animal est conservé en BDD : il n'est pas supprimé
      await axios.put(
        buildUrl(API_URL, `/archive/animal/${animalId}`),
        { archiveReason },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          timeout: 10000,
        },
      );

      // Fermeture de la modale après le succès de la requête
      setIsArchiveVisible(false);

      Alert.alert("Animal archivé", "Le passeport est conservé.");

      // Retour vers la liste des animaux
      router.replace("/animal");
    } catch (error) {
      // Affiche le message du backend s'il est disponible
      // Sinon, utilise un message d'erreur générique
      setArchiveError(
        error.response?.data?.message || "Impossible d'archiver cet animal.",
      );
    } finally {
      // Fin de l'archivage, même en cas d'erreur
      setIsArchiving(false);
    }
  };

  // GESTION DU CHARGEMENT ET DES ERREURS
  // Retour anticipé : affiche uniquement la patte pendant le chargement
  if (isLoading) {
    return (
      <Animated.View style={[styles.loading, { opacity: fadeAnim }]}>
        <FontAwesome name="paw" size={40} color="#1B3F32" />
      </Animated.View>
    );
  }

  // Retour anticipé : empêche l'accès aux propriétés d'un animal inexistant
  if (errorMessage || !animal) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>
          {errorMessage || "Animal introuvable."}
        </Text>

        <TouchableOpacity onPress={() => router.navigate("/animal")}>
          <Text style={styles.link}>Retour aux animaux</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // PRÉPARATION DES DONNÉES POUR L'AFFICHAGE
  // Statut de l'animal récupéré depuis le backend
  // Utilisé pour masquer les actions de modification et d'archivage
  const isArchived = animal.isArchived;

  // Le poids est un tableau contenant l'historique des mesures
  // length - 1 permet de récupérer le dernier élément du tableau
  // Le ?. évite une erreur si le tableau est absent
  const lastWeight =
    animal.weight?.length > 0
      ? animal.weight[animal.weight.length - 1].value
      : null;

  // Conversion de la date reçue du backend au format français
  const birthDate = animal.dateOfBirth
    ? new Date(animal.dateOfBirth).toLocaleDateString("fr-FR")
    : "Non renseignée";

  // L'âge est déjà calculé par le backend
  // Affiche l'âge calculé par le backend si celui-ci est renseigné
  const age =
    animal.dateOfBirth && animal.age != null ? animal.age : "Non renseigné";

  // AFFICHAGE DU PASSEPORT
  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.subtitle}>{animal.name} / Espace propriétaire</Text>

      <View style={styles.pageHeader}>
        {from === "animal" && (
          <Pressable onPress={() => router.back()}>
            <Feather name="arrow-left" size={24} color="#193e32" />
          </Pressable>
        )}
        <Text style={styles.title}>Passeport</Text>
      </View>

      <View style={styles.card}>
        {/* PRÉSENTATION DE L'ANIMAL */}
        <View style={styles.animalHeader}>
          {/* Affiche la photo si elle existe, sinon l'icône de l'espèce */}
          {animal.avatar ? (
            <Image
              source={{ uri: animal.avatar }}
              style={styles.animalAvatar}
            />
          ) : (
            <View style={styles.animalAvatarPlaceholder}>
              <MaterialDesignIcons
                name={animal.icon || "paw"}
                size={36}
                color="#193e32"
              />
            </View>
          )}

          <View style={styles.animalIdentity}>
            <Text style={styles.animalName}>{animal.name}</Text>

            {/* La race est affichée uniquement si elle est renseignée */}
            <Text style={styles.description}>
              {animal.species}
              {animal.breed ? ` · ${animal.breed}` : ""}
            </Text>
          </View>
        </View>

        {/* STATUT DE L'ANIMAL */}

        {/* Si l'animal est archivé, affiche son statut et son motif.
            Sinon, affiche le bouton permettant de l'archiver. */}
        {isArchived ? (
          <View style={styles.archivedStatus}>
            <Feather name="archive" size={18} color="#53665a" />

            <Text style={styles.description}>
              Animal archivé
              {animal.archiveReason
                ? ` · ${archiveReasons[animal.archiveReason] || animal.archiveReason}`
                : ""}
            </Text>
          </View>
        ) : (
          <TouchableOpacity onPress={openArchiveModal}>
            <Text style={styles.link}>Archiver l'animal</Text>
          </TouchableOpacity>
        )}

        <View style={styles.separator} />

        {/* INFORMATIONS DU PASSEPORT */}

        {/* Sexe et âge */}
        <View style={styles.infoRow}>
          <View style={styles.infoItem}>
            <Text style={styles.label}>Sexe</Text>
            <Text style={styles.value}>
              {animal.sex
                ? animal.sex.charAt(0).toUpperCase() + animal.sex.slice(1)
                : "Non renseigné"}
            </Text>
          </View>

          <View style={styles.infoItem}>
            <Text style={styles.label}>Âge</Text>
            <Text style={styles.value}>{age}</Text>
          </View>
        </View>

        {/* Date de naissance et dernière mesure de poids */}
        <View style={styles.infoRow}>
          <View style={styles.infoItem}>
            <Text style={styles.label}>Date de naissance</Text>
            <Text style={styles.value}>{birthDate}</Text>
          </View>

          <View style={styles.infoItem}>
            <Text style={styles.label}>Poids</Text>
            <Text style={styles.value}>
              {lastWeight !== null ? `${lastWeight} kg` : "Non renseigné"}
            </Text>
          </View>
        </View>

        {/* Numéro de puce électronique */}
        <View style={styles.infoItem}>
          <Text style={styles.label}>Numéro de puce</Text>
          <Text style={styles.value}>
            {animal.microchip || "Non renseigné"}
          </Text>
        </View>

        {/* Propriétaire de l'animal */}
        <View style={styles.infoItem}>
          <Text style={styles.label}>Propriétaire</Text>
          <Text style={styles.value}>{animal.owner}</Text>
        </View>

        <View style={styles.separator} />

        <Text style={styles.disclaimer}>
          Cette fiche ne remplace pas un passeport officiel délivré par un
          vétérinaire.
        </Text>

        {/* ACTIONS DU PASSEPORT */}

        {/* La modification est disponible uniquement pour les animaux actifs.
            L'identifiant est transmis à la page de modification via la route. */}
        {!isArchived && (
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={() => router.push(`/animal/passport/edit/${animalId}`)}
          >
            <Feather name="edit-2" size={18} color="#ffffff" />

            <Text style={styles.primaryButtonText}>
              Modifier les informations
            </Text>
          </TouchableOpacity>
        )}

        {/* Ouverture de la modale de changement d'animal */}
        <TouchableOpacity
          style={styles.changeButton}
          onPress={() => setIsChangeVisible(true)}
        >
          <Feather name="repeat" size={18} color="#193e32" />
          <Text style={styles.link}>Changer d'animal</Text>
        </TouchableOpacity>
      </View>

      {/* VÉTÉRINAIRE RÉFÉRENT */}
      <View style={styles.card}>
        <View style={styles.sectionHeader}>
          <Feather name="map-pin" size={22} color="#193e32" />
          <Text style={styles.sectionTitle}>Vétérinaire référent</Text>
        </View>

        {/* Affiche les informations si un vétérinaire est associé */}
        {animal.veterinary ? (
          <View style={styles.veterinaryDetails}>
            <Text style={styles.label}>{animal.veterinary.officeName}</Text>

            {/* Le prénom et le nom du vétérinaire sont facultatifs */}
            {(animal.veterinary.firstName || animal.veterinary.lastName) && (
              <Text style={styles.value}>
                {animal.veterinary.firstName} {animal.veterinary.lastName}
              </Text>
            )}

            {/* Le téléphone est affiché uniquement s'il est renseigné */}
            {animal.veterinary.phoneNumber && (
              <Text style={styles.description}>
                {animal.veterinary.phoneNumber}
              </Text>
            )}

            {/* L'email est affiché uniquement s'il est renseigné */}
            {animal.veterinary.email && (
              <Text style={styles.description}>{animal.veterinary.email}</Text>
            )}
          </View>
        ) : (
          <Text style={styles.description}>Aucun vétérinaire renseigné.</Text>
        )}

        {/* Réutilisation de la carte et du formulaire vétérinaire existants.
            Le libellé dépend de la présence ou non d'un vétérinaire.
            Le bouton n'est pas disponible pour les animaux archivés. */}
        {!isArchived && (
          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={() =>
              router.push({
                pathname: "/vet",
                params: { animalId: animalId },
              })
            }
          >
            <Text style={styles.secondaryButtonText}>
              {animal.veterinary
                ? "Modifier le vétérinaire"
                : "Ajouter un vétérinaire"}
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {/* MODALE DE CHANGEMENT D'ANIMAL */}

      {/* Transmission des states et de la fonction de sélection via les props.
          La modale sélectionne l'animal, le passeport gère la navigation. */}
      <ChangeAnimalModal
        isVisible={isChangeVisible}
        setIsVisible={setIsChangeVisible}
        currentAnimalId={animalId}
        onSelect={handleChangeAnimal}
      />

      {/* MODALE D'ARCHIVAGE */}

      {/* La modale récupère le motif choisi par l'utilisateur.
          Le passeport exécute ensuite la requête d'archivage via onConfirm. */}
      <ArchiveAnimalModal
        isVisible={isArchiveVisible}
        setIsVisible={setIsArchiveVisible}
        animalName={animal.name}
        onConfirm={handleArchiveAnimal}
        isArchiving={isArchiving}
        errorMessage={archiveError}
      />
    </ScrollView>
  );
};

export default AnimalPassport;

const styles = StyleSheet.create({
  // Écran de chargement
  loading: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  // Structure générale de la page
  container: {
    flex: 1,
    backgroundColor: "#F6F7F2",
  },
  content: {
    padding: 20,
    paddingBottom: 30,
    gap: 16,
  },

  // Titres de la page
  subtitle: {
    fontSize: 14,
    color: "#53665a",
    fontWeight: "500",
  },
  title: {
    fontSize: 26,
    color: "#1B3F32",
    fontWeight: "700",
  },

  // Cartes du passeport et du vétérinaire
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#E5E5E5",
    padding: 20,
    gap: 18,
  },

  // Présentation de l'animal
  animalHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  animalAvatar: {
    width: 76,
    height: 76,
    borderRadius: 38,
  },
  animalAvatarPlaceholder: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: "#E2EDDB",
    justifyContent: "center",
    alignItems: "center",
  },
  animalIdentity: {
    flex: 1,
    gap: 5,
  },
  animalName: {
    fontSize: 26,
    fontWeight: "700",
    color: "#193e32",
  },
  description: {
    fontSize: 14,
    color: "#53665a",
    lineHeight: 20,
  },

  // Statut d'archivage
  archivedStatus: {
    backgroundColor: "#EDF2E8",
    borderRadius: 10,
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },

  // Séparation entre les différentes informations
  separator: {
    height: 1,
    backgroundColor: "#E5E5E5",
  },

  // Organisation des informations du passeport
  infoRow: {
    flexDirection: "row",
    gap: 16,
  },
  infoItem: {
    flex: 1,
    gap: 5,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#193e32",
  },
  value: {
    fontSize: 15,
    color: "#53665a",
  },

  // Mention informative
  disclaimer: {
    fontSize: 13,
    lineHeight: 19,
    color: "#53665a",
  },

  // Bouton de modification du passeport
  primaryButton: {
    minHeight: 46,
    backgroundColor: "#193e32",
    borderRadius: 10,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 10,
    padding: 12,
  },
  primaryButtonText: {
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "600",
  },

  // Bouton de changement d'animal et liens
  changeButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  link: {
    fontSize: 14,
    color: "#193e32",
    fontWeight: "600",
    textDecorationLine: "none",
    borderBottomWidth: 0.5,
    borderBottomColor: "#193e32",
    paddingBottom: 3,
    alignSelf: "flex-start",
  },

  // Section du vétérinaire référent
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  sectionTitle: {
    fontSize: 18,
    color: "#193e32",
    fontWeight: "700",
  },
  veterinaryDetails: {
    gap: 6,
  },

  // Bouton d'ajout ou de modification du vétérinaire
  secondaryButton: {
    backgroundColor: "#E2EDDB",
    borderRadius: 10,
    padding: 12,
    alignItems: "center",
  },
  secondaryButtonText: {
    color: "#193e32",
    fontWeight: "600",
    fontSize: 14,
  },

  // Écran affiché en cas d'erreur
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    gap: 15,
  },
  errorText: {
    color: "#b42318",
    fontSize: 15,
    textAlign: "center",
  },

  pageHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
});
