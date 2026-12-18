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
import { SessionContext } from "../../context/SessionContext";
import axios from "axios";
import { Link } from "expo-router";
import { buildUrl, getApiBaseUrl } from "../../helpers/urlHelper";
import { SafeAreaView } from "react-native-safe-area-context";

const API_URL = getApiBaseUrl();

const Login = () => {
  const { signIn } = useContext(SessionContext);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleLoginPress = async () => {
    if (!email || !password) {
      setErrorMessage("Tous les champs sont obligatoires");
      return;
    }
    try {
      setIsLoading(true);
      setErrorMessage("");

      const { data } = await axios.post(buildUrl(API_URL, "user/signin"), {
        email,
        password,
      });

      await signIn(data.token.value, String(data._id));
    } catch (error) {
      setErrorMessage(
        error.response?.data?.error ||
          "Connexion impossible, merci de réessayer.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return isLoading ? (
    <ActivityIndicator />
  ) : (
    <SafeAreaView style={{ flexGrow: 1, backgroundColor: "#F6F7F2" }}>
      <ScrollView>
        <KeyboardAvoidingView
          style={styles.container}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          <View style={styles.header}>
            <View style={styles.logo}>
              <FontAwesome name="paw" size={20} color="#E3EFD7" />
            </View>
            <Text style={styles.brand}>Pawport</Text>
          </View>
          <View style={styles.insert}>
            <View style={styles.loginButtons}>
              <TouchableOpacity style={styles.tabActive}>
                <Text style={styles.loginButtonsText}>Connexion</Text>
              </TouchableOpacity>
              <Link href="/signup" asChild>
                <TouchableOpacity style={styles.isDisabled}>
                  <Text style={styles.loginButtonsText}>Inscription</Text>
                </TouchableOpacity>
              </Link>
            </View>
            <View>
              <Text style={styles.welcome}>Bienvenue !</Text>
              <Text style={styles.welcomeText}>
                Retrouve les passeports, les soins et les rappels de tes
                compagnons au même endroit.
              </Text>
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
              {errorMessage ? (
                <Text style={styles.errorText}>{errorMessage}</Text>
              ) : null}
              <TouchableOpacity
                style={styles.loginButton}
                onPress={handleLoginPress}
              >
                <Text style={styles.loginButtonText}>Se connecter</Text>
              </TouchableOpacity>
            </View>
          </View>
          <StatusBar style="auto" />
        </KeyboardAvoidingView>
      </ScrollView>
    </SafeAreaView>
  );
};

export default Login;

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
    borderStyle: "solid",
    borderWidth: 0.5,
    borderRadius: 5,
    marginBottom: 15,
    paddingLeft: 10,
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
  },
  loginButtonText: {
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "bold",
    textAlign: "center",
  },
  errorText: { color: "#B3261E", fontSize: 14, marginBottom: 12 },
});
