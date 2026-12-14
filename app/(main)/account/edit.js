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
import * as ImagePicker from "expo-image-picker";
import { SessionContext } from "../../../context/SessionContext";
<<<<<<< HEAD
import { buildUrl } from "../../../helpers/urlHelper";
=======
>>>>>>> fa6388c (feat(IHM-002): implement navigation and account management)

// URL du backend Pawport
const API_URL = process.env.EXPO_PUBLIC_API_URL;

const EditProfile = () => {
  // Récupère les informations utilisateur depuis le contexte
<<<<<<< HEAD
  const { token, user, fetchUser, signOut } = useContext(SessionContext);
=======
  const { token, userId, user, fetchUser, signOut } =
    useContext(SessionContext);
>>>>>>> fa6388c (feat(IHM-002): implement navigation and account management)

  // Informations personnelles modifiables
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");

  // Stocke la photo sélectionnée avant son enregistrement
  const [picture, setPicture] = useState(null);

  // Messages propres à chaque champ
  const [firstNameError, setFirstNameError] = useState("");
  const [lastNameError, setLastNameError] = useState("");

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
  const [currentPasswordError, setCurrentPasswordError] = useState("");
  const [newPasswordError, setNewPasswordError] = useState("");
  const [confirmPasswordError, setConfirmPasswordError] = useState("");

  // Préremplit les champs avec les informations du profil
  useEffect(() => {
    if (user) {
      setFirstName(user.firstName);
      setLastName(user.lastName);
    }
  }, [user]);

  // Vérifie si l'utilisateur a modifié ses informations ou sa photo
  const hasChanges =
    firstName !== user?.firstName ||
    lastName !== user?.lastName ||
    picture !== null;

  // Vérifie si une modification est en cours
  const isBusy = isUpdating || isUpdatingPassword;

  // Désactive le bouton si aucune modification ne peut être enregistrée
  const isSaveDisabled = !hasChanges || !user || isBusy;

  // Ouvre la galerie pour sélectionner une photo de profil
  const selectPicture = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      // Ne change pas la photo si l'utilisateur annule
      if (!result.canceled) {
        setPicture(result.assets[0]);
        setErrorMessage("");
        setSuccessMessage("");
      }
    } catch (error) {
      setErrorMessage("Impossible d'ouvrir la galerie.");
    }
  };

  // Enregistre les modifications du profil
  const handleUpdateProfile = async () => {
    setErrorMessage("");
    setSuccessMessage("");

    // Réinitialise les erreurs des champs
    setFirstNameError("");
    setLastNameError("");

    // Reprend les règles de longueur de la route d'inscription
    let isValid = true;

    if (!firstName.trim()) {
      setFirstNameError("Le prénom doit être renseigné.");
      isValid = false;
    } else if (firstName.trim().length > 20) {
      setFirstNameError("Le prénom doit contenir entre 1 et 20 caractères.");
      isValid = false;
    }

    if (!lastName.trim()) {
      setLastNameError("Le nom doit être renseigné.");
      isValid = false;
    } else if (lastName.trim().length > 30) {
      setLastNameError("Le nom doit contenir entre 1 et 30 caractères.");
      isValid = false;
    }

    // Arrête la fonction si au moins un champ est invalide
    if (!isValid) {
      return;
    }

    try {
      setIsUpdating(true);

      // FormData permet d'envoyer du texte et un fichier dans la même requête
      const formData = new FormData();

      formData.append("firstName", firstName.trim());
      formData.append("lastName", lastName.trim());

      // Ajoute le fichier seulement si une nouvelle photo a été choisie
      if (picture) {
        // Récupère l'extension du fichier sélectionné
        const tab = picture.uri.split(".");
        const extension = tab[tab.length - 1].toLowerCase();

        formData.append("picture", {
          uri: picture.uri,
          name: picture.fileName || `profile.${extension}`,
          type:
            picture.mimeType ||
            (extension === "jpg" ? "image/jpeg" : `image/${extension}`),
        });
      }

      // Envoie les informations sans modifier l'adresse e-mail
      // La modification de l'adresse e-mail est prévue en V2
      const response = await axios.put(
<<<<<<< HEAD
        buildUrl(API_URL, "user/update"),
=======
        `${API_URL}/user/update/${userId}`,
>>>>>>> fa6388c (feat(IHM-002): implement navigation and account management)
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        },
      );

      // Actualise le profil dans le contexte utilisateur
      await fetchUser();

      // Réinitialise la photo sélectionnée après son enregistrement
      setPicture(null);

      // Affiche le message de succès retourné par le backend
      setSuccessMessage(response.data.message || "Informations enregistrées !");
    } catch (error) {
      // Ne transmet pas les erreurs techniques du serveur à l'utilisateur
      setErrorMessage("Impossible de modifier votre profil.");
    } finally {
      setIsUpdating(false);
    }
  };

  // Enregistre le nouveau mot de passe
  const handleUpdatePassword = async () => {
    // Réinitialise les messages d'erreur
    setPasswordError("");
    setCurrentPasswordError("");
    setNewPasswordError("");
    setConfirmPasswordError("");

    // Vérifie les champs avant d'envoyer la requête
    let isValid = true;

    if (!currentPassword) {
      setCurrentPasswordError("Le mot de passe doit être renseigné.");
      isValid = false;
    }

    if (!newPassword) {
      setNewPasswordError("Le mot de passe doit être renseigné.");
      isValid = false;
    }

    if (!confirmPassword) {
      setConfirmPasswordError("Veuillez confirmer le nouveau mot de passe.");
      isValid = false;
    } else if (newPassword !== confirmPassword) {
      setConfirmPasswordError("Les mots de passe ne correspondent pas.");
      isValid = false;
    }

    // Arrête la fonction si au moins un champ est invalide
    if (!isValid) {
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
<<<<<<< HEAD
        buildUrl(API_URL, "user/update/password"),
=======
        `${API_URL}/user/update/password/${userId}`,
>>>>>>> fa6388c (feat(IHM-002): implement navigation and account management)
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
      // Le middleware valide le nouveau mot de passe (400)
<<<<<<< HEAD
      // La route renvoie 401 si le mot de passe actuel est incorrect
=======
      // La route renvoie 403 si le mot de passe actuel est incorrect
>>>>>>> fa6388c (feat(IHM-002): implement navigation and account management)
      if (error.response?.status === 400) {
        setNewPasswordError(
          error.response.data.message || "Nouveau mot de passe invalide.",
        );
<<<<<<< HEAD
      } else if (error.response?.status === 401) {
=======
      } else if (error.response?.status === 403) {
>>>>>>> fa6388c (feat(IHM-002): implement navigation and account management)
        setCurrentPasswordError(
          error.response.data.message ||
            "Impossible de vérifier le mot de passe actuel.",
        );
      } else {
        setPasswordError(
          "Impossible de terminer l’opération. Veuillez réessayer ou vous reconnecter.",
        );
      }
    } finally {
      // Réactive les champs et les boutons dans tous les cas
      setIsUpdatingPassword(false);
    }
  };

  // Affiche la photo sélectionnée en priorité, sinon la photo enregistrée
  const avatarUri = picture ? picture.uri : user?.avatar;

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
        {/* Photo de profil actuelle ou nouvelle photo sélectionnée */}
        <View style={styles.avatarContainer}>
          {avatarUri ? (
            <Image source={{ uri: avatarUri }} style={styles.avatar} />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <Feather name="user" size={44} color="#193e32" />
            </View>
          )}

          {/* Sélectionne une nouvelle photo sans l'envoyer immédiatement */}
          <Pressable onPress={selectPicture} disabled={isBusy}>
            <Text style={styles.photoButtonText}>Modifier ma photo</Text>
          </Pressable>

          {/* Permet d'annuler la sélection avant l'enregistrement */}
          {picture && (
            <Pressable onPress={() => setPicture(null)} disabled={isBusy}>
              <Text style={styles.description}>Annuler la sélection</Text>
            </Pressable>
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
            onChangeText={(text) => {
              setFirstName(text);
              setFirstNameError("");
            }}
            autoCapitalize="words"
            editable={!isBusy}
          />

          {/* Affiche l'erreur liée au prénom */}
          {firstNameError !== "" && (
            <Text style={styles.errorText}>{firstNameError}</Text>
          )}

          {/* Modification du nom */}
          <Text style={styles.label}>Nom</Text>
          <TextInput
            style={styles.input}
            value={lastName}
            onChangeText={(text) => {
              setLastName(text);
              setLastNameError("");
            }}
            autoCapitalize="words"
            editable={!isBusy}
          />

          {/* Affiche l'erreur liée au nom */}
          {lastNameError !== "" && (
            <Text style={styles.errorText}>{lastNameError}</Text>
          )}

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
                onChangeText={(text) => {
                  setCurrentPassword(text);
                  setCurrentPasswordError("");
                }}
                secureTextEntry={true}
                autoCapitalize="none"
                autoCorrect={false}
                editable={!isBusy}
              />

              {/* Affiche l'erreur liée au mot de passe actuel */}
              {currentPasswordError !== "" && (
                <Text style={styles.errorText}>{currentPasswordError}</Text>
              )}

              {/* Saisie du nouveau mot de passe */}
              <Text style={styles.label}>Nouveau mot de passe</Text>
              <TextInput
                style={styles.input}
                value={newPassword}
                onChangeText={(text) => {
                  setNewPassword(text);
                  setNewPasswordError("");
                }}
                secureTextEntry={true}
                autoCapitalize="none"
                autoCorrect={false}
                editable={!isBusy}
              />

              {/* Affiche l'erreur liée au nouveau mot de passe */}
              {newPasswordError !== "" && (
                <Text style={styles.errorText}>{newPasswordError}</Text>
              )}

              {/* Confirmation du nouveau mot de passe */}
              <Text style={styles.label}>
                Confirmer le nouveau mot de passe
              </Text>
              <TextInput
                style={styles.input}
                value={confirmPassword}
                onChangeText={(text) => {
                  setConfirmPassword(text);
                  setConfirmPasswordError("");
                }}
                secureTextEntry={true}
                autoCapitalize="none"
                autoCorrect={false}
                editable={!isBusy}
              />

              {/* Affiche l'erreur liée à la confirmation */}
              {confirmPasswordError !== "" && (
                <Text style={styles.errorText}>{confirmPasswordError}</Text>
              )}

              {/* Informe l'utilisateur des conditions du nouveau mot de passe */}
              <Text style={styles.description}>
                Le nouveau mot de passe doit respecter les conditions suivantes
                :{"\n"}• Entre 12 et 64 caractères
                {"\n"}• Au moins une majuscule
                {"\n"}• Au moins un chiffre
                {"\n"}• Au moins un caractère spécial
              </Text>

              {/* Informe l'utilisateur avant la modification */}
              <Text style={styles.description}>
                Vous devrez vous reconnecter après avoir modifié votre mot de
                passe.
              </Text>

              {/* Affiche les erreurs générales du formulaire de sécurité */}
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
    gap: 12,
  },

  photoButtonText: {
    color: "#193e32",
    fontSize: 14,
    fontWeight: "600",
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
