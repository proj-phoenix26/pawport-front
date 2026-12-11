import { StatusBar } from "expo-status-bar";
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  TextInput,
} from "react-native";
import { useState } from "react";
import FontAwesome5 from "@expo/vector-icons/FontAwesome5";
// import axios from "axios";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const handleLoginPress = async () => {
    try {
    } catch (error) {
      setErrorMessage(error.response?.data?.error);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.logo}>
          <FontAwesome5 name="paw" size={20} color="#E3EFD7" />
        </View>
        <Text>Pawport</Text>
      </View>
      <View style={styles.insert}>
        <View>
          <TouchableOpacity>
            <Text>Connexion</Text>
          </TouchableOpacity>
          <TouchableOpacity>
            <Text>Inscription</Text>
          </TouchableOpacity>
        </View>
        <View>
          <Text style={styles.welcome}>Bienvenue !</Text>
          <Text>
            Retrouve les passeports, les soins et les rappels de tes compagnons
            au même endroit.
          </Text>
          <Text>Adresse e-mail</Text>
          <TextInput
            style={styles.input}
            placeholder="camille@example.com"
            autoCapitalize="none"
            onChangeText={(text) => {
              setEmail(text);
            }}
            value={email}
          />
          <Text>Mot de passe</Text>
          <TextInput
            style={styles.input}
            placeholder="password"
            autoCapitalize="none"
            secureTextEntry={true}
            onChangeText={(text) => {
              setPassword(text);
            }}
            value={password}
          />
          <Text style={styles.caracterText}>Au moins 8 caractères.</Text>
          <TouchableOpacity style={styles.loginButton}>
            <Text style={styles.loginButtonText}>Se connecter</Text>
          </TouchableOpacity>
        </View>
      </View>
      <StatusBar style="auto" />
    </View>
  );
};

export default Login;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F6F7F2",
    backgroundColor: "#F6F7F2",
    alignItems: "center",
    justifyContent: "center",
  },
  header: { display: "flex" },
  logo: { backgroundColor: "#1A3E32", borderRadius: 10, height: 32, width: 32 },
  insert: {
    height: 450,
    width: 305,
    backgroundColor: "#ffffff",
    borderRadius: 10,
    padding: 20,
  },
  welcome: { color: "#18372E", fontSize: 1 },
  input: {
    height: 40,
    width: 260,
    backgroundColor: "#FCFCF8",
    borderColor: "#87998C",
    borderRadius: 5,
  },
  caracterText: { color: "#8A9B8E", fontSize: 12, marginBottom: 17 },
  loginButton: { backgroundColor: "#1A3E32", borderRadius: 5 },
  loginButtonText: { color: "#ffffff" },
});
