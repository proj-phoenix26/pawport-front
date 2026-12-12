import {
  View,
  Text,
  Image,
  ScrollView,
  Pressable,
  ActivityIndicator,
  StyleSheet,
} from "react-native";
import { Feather } from "@react-native-vector-icons/feather";
import { MaterialDesignIcons } from "@react-native-vector-icons/material-design-icons";
import { useState, useEffect, useContext } from "react";
import { useRouter } from "expo-router";
import axios from "axios";
import { SessionContext } from "../../../context/SessionContext";

// URL du backend Pawport
const API_URL = process.env.EXPO_PUBLIC_API_URL;

const Account = () => {
  // Récupère les informations de la session utilisateur
  const { token, userId } = useContext(SessionContext);

  // Permet de naviguer dans l'application
  const router = useRouter();

  // Stocke les informations du profil utilisateur
  const [user, setUser] = useState(null);

  // Stocke les animaux actifs de l'utilisateur
  const [animals, setAnimals] = useState([]);

  // Stocke le nombre d'animaux actifs
  const [activeAnimal, setActiveAnimal] = useState(0);

  // Gère le chargement des animaux
  const [isLoadingAnimals, setIsLoadingAnimals] = useState(true);

  // Gère les erreurs liées aux animaux
  const [animalsError, setAnimalsError] = useState("");

  // Gère le chargement des données
  const [isLoading, setIsLoading] = useState(true);

  // Gère les erreurs retournées par le backend
  const [error, setError] = useState("");

  // Récupération du profil utilisateur
  useEffect(() => {
    const fetchUser = async () => {
      try {
        setIsLoading(true);
        setError("");

        // Vérifie que les informations de session sont disponibles
        if (!token || !userId) {
          setError("Aucune session utilisateur disponible.");
          return;
        }

        // Requête vers la route de consultation du profil
        const response = await axios.get(`${API_URL}/user/${userId}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          timeout: 10000,
        });

        // Enregistre les données retournées par le backend
        setUser(response.data);
      } catch (error) {
        // Affiche l'erreur réelle dans le terminal
        console.log(
          "Erreur consultation du profil :",
          error.response?.status,
          error.response?.data || error.message,
        );

        // Message destiné à l'utilisateur
        setError("Impossible de récupérer votre profil.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchUser();
  }, [token, userId]);

  // Récupération des animaux de l'utilisateur
  useEffect(() => {
    const fetchAnimals = async () => {
      try {
        setIsLoadingAnimals(true);
        setAnimalsError("");

        if (!token || !userId) {
          setAnimalsError("Aucune session utilisateur disponible.");
          return;
        }

        const response = await axios.get(`${API_URL}/animals`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          timeout: 10000,
        });

        // Enregistre les animaux et leur nombre
        setAnimals(response.data.animalsData);
        setActiveAnimal(response.data.activeAnimal);
      } catch (error) {
        console.log(
          "Erreur récupération des animaux :",
          error.response?.status,
          error.response?.data || error.message,
        );

        setAnimalsError("Impossible de récupérer vos animaux.");
      } finally {
        setIsLoadingAnimals(false);
      }
    };

    fetchAnimals();
  }, [token, userId]);

  // Détermine dynamiquement l'icône selon l'espèce de l'animal
  const getAnimalIcon = (type) => {
    const species = type?.toLowerCase().trim();

    if (species === "chien") {
      return "dog";
    }

    if (species === "chat") {
      return "cat";
    }

    if (species === "hamster") {
      return "rodent";
    }

    if (species === "lapin") {
      return "rabbit";
    }

    if (species === "perroquet") {
      return "bird";
    }

    // Icône par défaut pour les autres espèces
    return "paw";
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Titre de la page et bouton retour */}
      <View style={styles.pageHeader}>
        <Pressable onPress={() => router.back()}>
          <Feather name="arrow-left" size={24} color="#193e32" />
        </Pressable>

        <Text style={styles.pageTitle}>Mon compte</Text>
      </View>

      {/* Affichage pendant le chargement */}
      {isLoading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#193e32" />
          <Text style={styles.description}>Chargement du profil...</Text>
        </View>
      )}

      {/* Affichage en cas d'erreur */}
      {!isLoading && error !== "" && (
        <View style={styles.errorContainer}>
          <Feather name="alert-circle" size={28} color="#b42318" />

          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      {/* Affichage du profil après récupération des données */}
      {!isLoading && !error && user && (
        <>
          {/* Carte principale du profil */}
          <View style={styles.profileCard}>
            {/* Affiche la photo ou une icône par défaut */}
            {user.avatar ? (
              <Image source={{ uri: user.avatar }} style={styles.avatar} />
            ) : (
              <View style={styles.avatarPlaceholder}>
                <Feather name="user" size={38} color="#193e32" />
              </View>
            )}

            <Text style={styles.profileName}>
              {user.firstName} {user.lastName}
            </Text>

            <Text style={styles.description}>{user.email}</Text>
          </View>

          {/* Informations personnelles */}
          <Text style={styles.sectionTitle}>Informations personnelles</Text>

          <View style={styles.card}>
            <View style={styles.infoItem}>
              <Text style={styles.label}>Prénom</Text>
              <Text style={styles.value}>{user.firstName}</Text>
            </View>

            <View style={styles.separator} />

            <View style={styles.infoItem}>
              <Text style={styles.label}>Nom</Text>
              <Text style={styles.value}>{user.lastName}</Text>
            </View>

            <View style={styles.separator} />

            <View style={styles.infoItem}>
              <Text style={styles.label}>Adresse e-mail</Text>
              <Text style={styles.value}>{user.email}</Text>
            </View>

            {/* Fonctionnalité prévue dans un prochain ticket */}
            <Pressable style={styles.editButton} disabled={true}>
              <Feather name="edit-2" size={18} color="#ffffff" />

              <Text style={styles.editButtonText}>Modifier mon profil</Text>
            </Pressable>
          </View>

          {/* Animaux du propriétaire */}
          <Text style={styles.sectionTitle}>Mes animaux</Text>

          <View style={styles.card}>
            {isLoadingAnimals ? (
              <ActivityIndicator size="small" color="#193e32" />
            ) : animalsError ? (
              <Text style={styles.errorText}>{animalsError}</Text>
            ) : (
              <>
                {/* Nombre d'animaux enregistrés */}
                <View style={styles.animalRow}>
                  <View style={styles.iconContainer}>
                    <MaterialDesignIcons name="paw" size={24} color="#193e32" />
                  </View>

                  <View style={styles.animalInformation}>
                    <Text style={styles.animalCount}>
                      {activeAnimal} {activeAnimal > 1 ? "animaux" : "animal"}
                    </Text>

                    <Text style={styles.label}>
                      {activeAnimal > 1
                        ? "Enregistrés sur mon compte"
                        : "Enregistré sur mon compte"}
                    </Text>
                  </View>
                </View>

                <View style={styles.separator} />

                {/* Affichage dynamique des animaux */}
                {animals.length === 0 ? (
                  <Text style={styles.description}>
                    Aucun animal enregistré.
                  </Text>
                ) : (
                  animals.map((animal, index) => {
                    return (
                      <View key={index} style={styles.animalRow}>
                        {/* Photo ou icône dynamique selon l'espèce */}
                        {animal.avatar ? (
                          <Image
                            source={{ uri: animal.avatar }}
                            style={styles.animalAvatar}
                          />
                        ) : (
                          <View style={styles.animalAvatarPlaceholder}>
                            <MaterialDesignIcons
                              name={getAnimalIcon(animal.type)}
                              size={24}
                              color="#193e32"
                            />
                          </View>
                        )}

                        {/* Informations de l'animal */}
                        <View style={styles.animalInformation}>
                          <Text style={styles.animalName}>{animal.name}</Text>

                          <Text style={styles.label}>
                            {animal.type}
                            {animal.breed ? ` · ${animal.breed}` : ""}
                          </Text>
                        </View>
                      </View>
                    );
                  })
                )}
              </>
            )}

            <View style={styles.separator} />

            {/* Accès rapide à la page Animaux */}
            <Pressable
              style={styles.settingItem}
              onPress={() => router.navigate("/animal")}
            >
              <Text style={styles.settingText}>Voir tous mes animaux</Text>

              <Feather name="chevron-right" size={20} color="#193e32" />
            </Pressable>
          </View>

          {/* Paramètres du compte */}
          <Text style={styles.sectionTitle}>Paramètres du compte</Text>

          <View style={styles.card}>
            {/* Modification du mot de passe : prochain ticket */}
            <Pressable style={styles.settingItem} disabled={true}>
              <View style={styles.iconContainer}>
                <Feather name="lock" size={20} color="#193e32" />
              </View>

              <Text style={styles.settingText}>Modifier mon mot de passe</Text>

              <Feather name="chevron-right" size={20} color="#53665a" />
            </Pressable>

            <View style={styles.separator} />

            {/* Préférences de notifications : prochain ticket */}
            <Pressable style={styles.settingItem} disabled={true}>
              <View style={styles.iconContainer}>
                <Feather name="bell" size={20} color="#193e32" />
              </View>

              <Text style={styles.settingText}>Notifications</Text>

              <Feather name="chevron-right" size={20} color="#53665a" />
            </Pressable>
          </View>

          {/* Déconnexion : à intégrer ultérieurement */}
          <Pressable style={styles.logoutButton} disabled={true}>
            <Feather name="log-out" size={20} color="#193e32" />

            <Text style={styles.logoutText}>Se déconnecter</Text>
          </Pressable>

          {/* Suppression du compte : prochain ticket */}
          <Pressable style={styles.deleteButton} disabled={true}>
            <Text style={styles.deleteText}>Supprimer mon compte</Text>
          </Pressable>
        </>
      )}
    </ScrollView>
  );
};

export default Account;

const styles = StyleSheet.create({
  // Conteneur principal de la page
  container: {
    flex: 1,
    backgroundColor: "#f5f6ef",
  },

  // Espacement du contenu de la ScrollView
  content: {
    padding: 16,
    paddingBottom: 24,
    gap: 16,
  },

  // Titre de la page et bouton retour
  pageHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  pageTitle: {
    fontSize: 26,
    fontWeight: "700",
    color: "#193e32",
  },

  // Carte principale du profil
  profileCard: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e2eddb",
    borderRadius: 20,
    padding: 24,
    alignItems: "center",
    gap: 10,
  },

  // Photo de profil utilisateur
  avatar: {
    width: 84,
    height: 84,
    borderRadius: 42,
    resizeMode: "cover",
  },

  // Avatar utilisé en l'absence de photo
  avatarPlaceholder: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: "#e2eddb",
    justifyContent: "center",
    alignItems: "center",
  },

  profileName: {
    fontSize: 22,
    fontWeight: "700",
    color: "#193e32",
    textAlign: "center",
  },

  description: {
    fontSize: 14,
    color: "#53665a",
    textAlign: "center",
  },

  // Titres des différentes sections
  sectionTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: "#53665a",
    marginTop: 4,
  },

  // Conteneur des informations et paramètres
  card: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e2eddb",
    borderRadius: 16,
    padding: 16,
    gap: 14,
  },

  // Affichage d'une information personnelle
  infoItem: {
    gap: 5,
  },

  label: {
    fontSize: 12,
    color: "#53665a",
  },

  value: {
    fontSize: 16,
    fontWeight: "600",
    color: "#193e32",
  },

  // Séparation entre les informations
  separator: {
    height: 1,
    backgroundColor: "#e2eddb",
  },

  // Bouton de modification du profil
  editButton: {
    backgroundColor: "#193e32",
    borderRadius: 12,
    padding: 14,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
  },

  editButtonText: {
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "600",
  },

  // Entrées des paramètres du compte
  settingItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: "#e2eddb",
    justifyContent: "center",
    alignItems: "center",
  },

  settingText: {
    flex: 1,
    fontSize: 14,
    fontWeight: "600",
    color: "#193e32",
  },

  // Bouton de déconnexion
  logoutButton: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e2eddb",
    borderRadius: 12,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  logoutText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#193e32",
  },

  // Bouton de suppression du compte
  deleteButton: {
    alignItems: "center",
    padding: 12,
  },

  deleteText: {
    fontSize: 14,
    color: "#b42318",
    textDecorationLine: "underline",
  },

  // Affichage pendant le chargement
  loadingContainer: {
    padding: 32,
    alignItems: "center",
    gap: 12,
  },

  // Affichage en cas d'erreur
  errorContainer: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: 24,
    alignItems: "center",
    gap: 12,
  },

  errorText: {
    color: "#b42318",
    fontSize: 14,
    textAlign: "center",
  },

  // Affichage d'un animal
  animalRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  // Informations de l'animal
  animalInformation: {
    flex: 1,
    gap: 4,
  },

  // Nombre d'animaux enregistrés
  animalCount: {
    fontSize: 18,
    fontWeight: "700",
    color: "#193e32",
  },

  // Nom de l'animal
  animalName: {
    fontSize: 15,
    fontWeight: "600",
    color: "#193e32",
  },

  // Photo de l'animal
  animalAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    resizeMode: "cover",
  },

  // Icône utilisée en l'absence de photo
  animalAvatarPlaceholder: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#e2eddb",
    justifyContent: "center",
    alignItems: "center",
  },
});
