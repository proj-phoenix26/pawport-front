import {
  View,
  Text,
  Image,
  TextInput,
  ScrollView,
  Pressable,
  ActivityIndicator,
  StyleSheet,
} from "react-native";
import { Feather } from "@react-native-vector-icons/feather";
import { useState, useContext, useEffect } from "react";
import { router } from "expo-router";
import axios from "axios";
import { SessionContext } from "../../../context/SessionContext";

// URL du backend Pawport
const API_URL = process.env.EXPO_PUBLIC_API_URL;

const EditProfile = () => {
  // Récupère les informations utilisateur depuis le contexte
  const { token, userId, user, fetchUser, signOut } =
    useContext(SessionContext);

  // Informations personnelles modifiables
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");

  // Gestion de la modification du profil
  const [isUpdating, setIsUpdating] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Affiche ou masque le formulaire de modification du mot de passe
  const [showPasswordForm, setShowPasswordForm] = useState(false);

  // Informations du formulaire de sécurité
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Gestion de la modification du mot de passe
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState("");

  // Préremplit les champs avec les informations du profil
  useEffect(() => {
    if (user) {
      setFirstName(user.firstName);
      setLastName(user.lastName);
    }
  }, [user]);

  // Vérifie si l'utilisateur a modifié ses informations
  const hasChanges =
    firstName !== user?.firstName || lastName !== user?.lastName;

  // Vérifie si une modification est en cours
  const isBusy = isUpdating || isUpdatingPassword;

  // Désactive le bouton si aucune modification ne peut être enregistrée
  const isSaveDisabled = !hasChanges || !user || isBusy;

  // Enregistre les modifications du profil
  const handleUpdateProfile = async () => {
    setErrorMessage("");
    setSuccessMessage("");

    // Vérifie que les champs sont renseignés
    if (!firstName.trim() || !lastName.trim()) {
      setErrorMessage("Veuillez renseigner tous les champs.");
      return;
    }

    try {
      setIsUpdating(true);

      // Envoie uniquement le prénom et le nom vers le backend
      // La modification de l'adresse e-mail est prévue en V2
      await axios.put(
        `${API_URL}/user/update/${userId}`,
        {
          firstName: firstName.trim(),
          lastName: lastName.trim(),
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      // Actualise le profil dans le contexte utilisateur
      await fetchUser();

      setSuccessMessage("Informations enregistrées !");
    } catch (error) {
      // Ne transmet pas les erreurs techniques du serveur à l’utilisateur
      setErrorMessage("Impossible de modifier votre profil.");
    } finally {
      setIsUpdating(false);
    }
  };

  // Enregistre le nouveau mot de passe
  const handleUpdatePassword = async () => {
    setPasswordError("");

    // Vérifie que tous les champs sont renseignés
    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordError("Veuillez renseigner tous les champs.");
      return;
    }

    // Vérifie que les nouveaux mots de passe correspondent
    if (newPassword !== confirmPassword) {
      setPasswordError("Les mots de passe ne correspondent pas.");
      return;
    }

    // Évite de perdre les modifications du profil
    if (hasChanges) {
      setPasswordError("Veuillez enregistrer vos informations personnelles.");
      return;
    }

    try {
      setIsUpdatingPassword(true);

      // Envoie les deux mots de passe attendus par le backend
      await axios.put(
        `${API_URL}/user/update/password/${userId}`,
        {
          currentPassword,
          newPassword,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      // Vide les champs après la modification réussie du mot de passe
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");

      // Le backend invalide le token : supprime la session locale
      await signOut();
    } catch (error) {
      // Réutilise les messages de validation connus du backend
      if (error.response?.status === 400 || error.response?.status === 403) {
        setPasswordError(
          error.response.data?.message || "Impossible de terminer l’opération.",
        );
      } else {
        // Message général en cas d’erreur serveur, réseau ou déconnexion
        setPasswordError(
          "Impossible de terminer l’opération. Veuillez réessayer ou vous reconnecter.",
        );
      }
    } finally {
      // Réactive les champs et les boutons dans tous les cas
      setIsUpdatingPassword(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* En-tête de navigation */}
      <View style={styles.header}>
        <Pressable
          onPress={() => router.back()}
          disabled={isBusy}
          style={styles.backButton}
        >
          <Feather name="arrow-left" size={24} color="#193e32" />
        </Pressable>

        <Text style={styles.title}>Modifier mon profil</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Photo de profil actuelle */}
        <View style={styles.avatarContainer}>
          {user?.avatar ? (
            <Image source={{ uri: user.avatar }} style={styles.avatar} />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <Feather name="user" size={44} color="#193e32" />
            </View>
          )}
        </View>

        {/* Informations personnelles */}
        <Text style={styles.sectionTitle}>Informations personnelles</Text>

        <View style={styles.card}>
          {/* Modification du prénom */}
          <Text style={styles.label}>Prénom</Text>
          <TextInput
            style={styles.input}
            value={firstName}
            onChangeText={setFirstName}
            autoCapitalize="words"
            editable={!isBusy}
          />

          {/* Modification du nom */}
          <Text style={styles.label}>Nom</Text>
          <TextInput
            style={styles.input}
            value={lastName}
            onChangeText={setLastName}
            autoCapitalize="words"
            editable={!isBusy}
          />

          {/* Adresse e-mail consultable uniquement */}
          {/* Sa modification est prévue en V2 pour des raisons de sécurité */}
          <Text style={styles.label}>Adresse e-mail</Text>
          <TextInput
            style={[styles.input, styles.readOnlyInput]}
            value={user?.email || ""}
            editable={false}
          />

          {/* Informe l'utilisateur que son adresse e-mail ne peut pas être modifiée */}
          <Text style={styles.description}>
            Votre adresse e-mail ne peut pas être modifiée pour le moment.
          </Text>

          {/* Messages retournés après la modification */}
          {errorMessage !== "" && (
            <Text style={styles.errorText}>{errorMessage}</Text>
          )}

          {successMessage !== "" && (
            <Text style={styles.successText}>{successMessage}</Text>
          )}

          {/* Bouton actif uniquement si le profil est modifié */}
          <Pressable
            style={[styles.button, isSaveDisabled && styles.disabledButton]}
            onPress={handleUpdateProfile}
            disabled={isSaveDisabled}
          >
            {isUpdating ? (
              <ActivityIndicator color="#ffffff" />
            ) : (
              <Text style={styles.buttonText}>
                Enregistrer les modifications
              </Text>
            )}
          </Pressable>
        </View>

        {/* Sécurité du compte */}
        <Text style={styles.sectionTitle}>Sécurité</Text>

        <View style={styles.card}>
          {/* Ouvre ou ferme le formulaire de modification */}
          <Pressable
            style={styles.passwordToggle}
            onPress={() => setShowPasswordForm(!showPasswordForm)}
            disabled={isBusy}
          >
            <Feather name="lock" size={22} color="#193e32" />

            <Text style={styles.settingText}>Modifier mon mot de passe</Text>

            <Feather
              name={showPasswordForm ? "chevron-up" : "chevron-down"}
              size={22}
              color="#53665a"
            />
          </Pressable>

          {/* Formulaire masqué par défaut */}
          {showPasswordForm && (
            <>
              <View style={styles.separator} />

              {/* Saisie du mot de passe actuel */}
              <Text style={styles.label}>Mot de passe actuel</Text>
              <TextInput
                style={styles.input}
                value={currentPassword}
                onChangeText={setCurrentPassword}
                secureTextEntry={true}
                autoCapitalize="none"
                autoCorrect={false}
                editable={!isBusy}
              />

              {/* Saisie du nouveau mot de passe */}
              <Text style={styles.label}>Nouveau mot de passe</Text>
              <TextInput
                style={styles.input}
                value={newPassword}
                onChangeText={setNewPassword}
                secureTextEntry={true}
                autoCapitalize="none"
                autoCorrect={false}
                editable={!isBusy}
              />

              {/* Confirmation du nouveau mot de passe */}
              <Text style={styles.label}>
                Confirmer le nouveau mot de passe
              </Text>
              <TextInput
                style={styles.input}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry={true}
                autoCapitalize="none"
                autoCorrect={false}
                editable={!isBusy}
              />

              {/* Informe l'utilisateur avant la modification */}
              <Text style={styles.description}>
                Vous devrez vous reconnecter après avoir modifié votre mot de
                passe.
              </Text>

              {/* Affiche les erreurs du formulaire de sécurité */}
              {passwordError !== "" && (
                <Text style={styles.errorText}>{passwordError}</Text>
              )}

              {/* Bouton de modification du mot de passe */}
              <Pressable
                style={[styles.button, isBusy && styles.disabledButton]}
                onPress={handleUpdatePassword}
                disabled={isBusy}
              >
                {isUpdatingPassword ? (
                  <ActivityIndicator color="#ffffff" />
                ) : (
                  <Text style={styles.buttonText}>
                    Modifier le mot de passe
                  </Text>
                )}
              </Pressable>
            </>
          )}
        </View>
      </ScrollView>
    </View>
  );
};

export default EditProfile;

const styles = StyleSheet.create({
  // Structure principale
  container: {
    flex: 1,
    backgroundColor: "#f5f6ef",
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    gap: 12,
  },

  backButton: {
    width: 44,
    height: 44,
    justifyContent: "center",
    alignItems: "center",
  },

  title: {
    fontSize: 24,
    fontWeight: "700",
    color: "#193e32",
  },

  content: {
    padding: 20,
    paddingBottom: 32,
    gap: 16,
  },

  // Photo de profil
  avatarContainer: {
    alignItems: "center",
    paddingVertical: 12,
  },

  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },

  avatarPlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "#e2eddb",
    justifyContent: "center",
    alignItems: "center",
  },

  // Sections et cartes
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#193e32",
  },

  card: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: 16,
    gap: 12,
  },

  // Champs des deux formulaires
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#53665a",
  },

  input: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: "#d1dbd0",
    borderRadius: 10,
    padding: 12,
    fontSize: 16,
    color: "#193e32",
  },

  // Style du champ e-mail non modifiable
  readOnlyInput: {
    backgroundColor: "#f5f6ef",
    color: "#53665a",
  },

  // Boutons d'enregistrement
  button: {
    backgroundColor: "#193e32",
    borderRadius: 12,
    minHeight: 48,
    padding: 14,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 4,
  },

  buttonText: {
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "600",
    textAlign: "center",
  },

  disabledButton: {
    opacity: 0.4,
  },

  // Ouverture du formulaire de sécurité
  passwordToggle: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 44,
    gap: 12,
  },

  settingText: {
    flex: 1,
    fontSize: 15,
    fontWeight: "600",
    color: "#193e32",
  },

  separator: {
    height: 1,
    backgroundColor: "#e2eddb",
  },

  // Messages d'information, d'erreur et de succès
  description: {
    fontSize: 13,
    lineHeight: 19,
    color: "#53665a",
  },

  errorText: {
    fontSize: 13,
    color: "#b42318",
  },

  successText: {
    fontSize: 13,
    color: "#193e32",
    fontWeight: "600",
  },
});
