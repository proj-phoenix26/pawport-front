import { StatusBar } from "expo-status-bar";
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  TextInput,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import { useState, useContext } from "react";
import FontAwesome from "@react-native-vector-icons/fontawesome";
import axios from "axios";
import { SessionContext } from "../../context/SessionContext";
import { Link } from "expo-router";
import { buildUrl, getApiBaseUrl } from "../../helpers/urlHelper";
import { SafeAreaView } from "react-native-safe-area-context";

const API_URL = getApiBaseUrl();

const Signup = () => {
  const { signIn } = useContext(SessionContext);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSignupPress = async () => {
    if (!email || !password || !firstName || !lastName) {
      setErrorMessage("Tous les champs sont obligatoires");
      return;
    }
    if (password.length < 8) {
      setErrorMessage("Le mot de passe doit contenir au moins 8 caractères.");
      return;
    }
    try {
      setIsLoading(true);
      setErrorMessage("");

      const { data } = await axios.post(buildUrl(API_URL, "user/signup"), {
        firstName,
        lastName,
        email,
        password,
      });
      await signIn(data.token.value, String(data._id));
    } catch (error) {
      setErrorMessage(
        error.response?.data?.error ||
          "L'inscription n'a pas pu aboutir, merci de réessayer.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  // Test tout les cas de figure des prérequis
  const hasValidLength = password.length >= 12 && password.length <= 64;
  const hasUppercase = /[A-Z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecialChar = /[!@#$%^&*(),.?":;{}<>\-_+=]/.test(password);

  return isLoading ? (
    <ActivityIndicator />
  ) : (
    <SafeAreaView style={{ flexGrow: 1, backgroundColor: "#F6F7F2" }}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView contentContainerStyle={styles.container}>
          <View style={styles.header}>
            <View style={styles.logo}>
              <FontAwesome name="paw" size={20} color="#E3EFD7" />
            </View>
            <Text style={styles.brand}>Pawport</Text>
          </View>
          <View style={styles.insert}>
            <View style={styles.loginButtons}>
              <Link href="/" asChild>
                <TouchableOpacity style={styles.isDisabled}>
                  <Text style={styles.loginButtonsText}>Connexion</Text>
                </TouchableOpacity>
              </Link>
              <TouchableOpacity style={styles.tabActive}>
                <Text style={styles.loginButtonsText}>Inscription</Text>
              </TouchableOpacity>
            </View>
            <View>
              <Text style={styles.welcome}>Créer un compte</Text>
              <Text style={styles.welcomeText}>
                Retrouve les passeports, les soins et les rappels de tes
                compagnons au même endroit.
              </Text>
              <Text style={styles.inputText}>Prénom</Text>
              <TextInput
                style={styles.input}
                placeholder=""
                onChangeText={(text) => {
                  setFirstName(text);
                }}
                value={firstName}
              />
              <Text style={styles.inputText}>Nom</Text>
              <TextInput
                style={styles.input}
                placeholder=""
                onChangeText={(text) => {
                  setLastName(text);
                }}
                value={lastName}
              />
              <Text style={styles.inputText}>Adresse e-mail</Text>
              <TextInput
                style={styles.input}
                placeholder="camille@example.com"
                autoCapitalize="none"
                keyboardType="email-address"
                onChangeText={(text) => {
                  setEmail(text);
                }}
                value={email}
              />
              <Text style={styles.inputText}>Mot de passe</Text>
              <TextInput
                style={styles.input}
                placeholder=""
                autoCapitalize="none"
                secureTextEntry={true}
                onChangeText={(text) => {
                  setPassword(text);
                }}
                value={password}
              />
              <Text style={styles.caracterText}>
                Le mot de passe doit respecter les conditions suivantes :
              </Text>
              <Text style={{ color: hasValidLength ? "green" : "#B3261E" }}>
                • Entre 12 et 64 caractères
              </Text>
              <Text style={{ color: hasUppercase ? "green" : "#B3261E" }}>
                • Au moins une majuscule
              </Text>
              <Text style={{ color: hasNumber ? "green" : "#B3261E" }}>
                • Au moins un chiffre
              </Text>
              <Text style={{ color: hasSpecialChar ? "green" : "#B3261E" }}>
                • Au moins un caractère spécial
              </Text>
              {errorMessage ? (
                <Text style={styles.errorText}>{errorMessage}</Text>
              ) : null}
              <TouchableOpacity
                style={styles.loginButton}
                onPress={handleSignupPress}
              >
                <Text style={styles.loginButtonText}>Créer mon compte</Text>
              </TouchableOpacity>
            </View>
          </View>
          <StatusBar style="auto" />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default Signup;

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#F6F7F2",
    alignItems: "center",
    justifyContent: "center",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 20,
    marginTop: 40,
  },
  logo: {
    backgroundColor: "#1A3E32",
    borderRadius: 10,
    height: 32,
    width: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  brand: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#18372E",
  },
  insert: {
    marginLeft: 15,
    marginRight: 15,
    backgroundColor: "#ffffff",
    borderRadius: 15,
    padding: 20,
  },
  loginButtons: {
    padding: 5,
    backgroundColor: "#EDF2E8",
    borderRadius: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    marginBottom: 30,
  },
  tabActive: {
    backgroundColor: "#ffffff",
    borderRadius: 8,
    padding: 10,
    width: "50%",
    borderWidth: 0.5,
    borderColor: "#87998C",
  },
  isDisabled: {
    backgroundColor: "#EDF2E8",
    borderRadius: 8,
    padding: 10,
    width: "50%",
  },
  loginButtonsText: {
    textAlign: "center",
    fontWeight: "bold",
    fontSize: 14,
  },
  welcome: {
    color: "#18372E",
    fontSize: 27,
    marginBottom: 15,
    fontWeight: "bold",
  },
  input: {
    height: 40,
    backgroundColor: "#FCFCF8",
    borderColor: "#87998C",
    borderRadius: 5,
    marginBottom: 15,
    paddingLeft: 10,
    borderStyle: "solid",
    borderWidth: 0.5,
  },
  inputText: {
    color: "#1E3A31",
    fontSize: 15,
    fontWeight: "500",
    marginBottom: 10,
  },
  welcomeText: { color: "#617369", fontSize: 14, marginBottom: 25 },
  caracterText: { color: "#8A9B8E", fontSize: 15, marginBottom: 17 },
  loginButton: {
    backgroundColor: "#1A3E32",
    borderRadius: 10,
    height: 40,
    justifyContent: "center",
    marginTop: 20,
  },
  loginButtonText: {
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "bold",
    textAlign: "center",
  },
  errorText: {
    color: "#B3261E",
    fontSize: 14,
    marginBottom: 12,
    marginTop: 12,
  },
});
