import { StatusBar } from "expo-status-bar";
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  TextInput,
  ActivityIndicator,
} from "react-native";
import { useState, useContext, useEffect } from "react";
import FontAwesome5 from "@expo/vector-icons/FontAwesome5";
// import { AuthContext } from "../../context/SessionContext";
import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Link } from "expo-router";
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  TextInput,
  ActivityIndicator,
} from "react-native";
import { useState, useContext, useEffect } from "react";
import FontAwesome5 from "@expo/vector-icons/FontAwesome5";
// import { AuthContext } from "../../context/SessionContext";
import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Link } from "expo-router";

const Signup = () => {
  // const { authentification } = useContext(AuthContext);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setisLoading] = useState(true);

  useEffect(() => {
    const getAsyncStorage = async () => {
      setisLoading(true);
      const userToken = await AsyncStorage.getItem("userToken");
      const userID = await AsyncStorage.getItem("userID");
      if (userToken && userID) {
        // authentification(userToken, userID);
      }
      setisLoading(false);
    };
    getAsyncStorage();
  }, []);

  const handleLoginPress = async () => {
    if (!email || !password || !firstName) {
      setErrorMessage("Please fill all fields");
    }
    try {
      const { data } = await axios.post("http://localhost:3000//user/signup", {
        firstName,
        email,
        password,
      });
      if (data.token) {
        setErrorMessage("");
        authentification(data.token, data.id);
      }
    } catch (error) {
      setErrorMessage(error.response?.data?.error);
    }
  };

  return isLoading ? (
    <ActivityIndicator />
  ) : (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.logo}>
          <FontAwesome5 name="paw" size={20} color="#E3EFD7" />
        </View>
        <Text>Pawport</Text>
      </View>
      <View style={styles.insert}>
        <View style={styles.loginButtons}>
          <TouchableOpacity>
            <Link href="/login">
              <Text>Connexion</Text>
            </Link>
          </TouchableOpacity>
          <TouchableOpacity>
            <Text>Inscription</Text>
          </TouchableOpacity>
        </View>
        <View>
          <Text style={styles.welcome}>Créer un compte</Text>
          <Text style={styles.welcomeText}>
            Retrouve les passeports, les soins et les rappels de tes compagnons
            au même endroit.
          </Text>
          <Text style={styles.inputText}>Prénom</Text>
          <TextInput
            style={styles.input}
            placeholder=""
            autoCapitalize="none"
            onChangeText={(text) => {
              setFirstName(text);
            }}
            value={firstName}
          />
          <Text style={styles.inputText}>Adresse e-mail</Text>
          <TextInput
            style={styles.input}
            placeholder="camille@example.com"
            autoCapitalize="none"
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
          <Text style={styles.caracterText}>Au moins 8 caractères.</Text>
          <TouchableOpacity style={styles.loginButton}>
            <Text style={styles.loginButtonText}>Créer mon compte</Text>
          </TouchableOpacity>
        </View>
      </View>
      <StatusBar style="auto" />
    </View>
  );
};

export default Signup;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F6F7F2",
    alignItems: "center",
    justifyContent: "center",
  },
  header: {
    display: "flex",
    marginBottom: 20,
    fontSize: 15,
    fontWeight: "bold",
  },
  logo: {
    backgroundColor: "#1A3E32",
    borderRadius: 10,
    height: 32,
    width: 32,
  },
  insert: {
    marginLeft: 15,
    marginRight: 15,
    backgroundColor: "#ffffff",
    borderRadius: 15,
    padding: 20,
  },
  loginButtons: {
    width: 130,
    height: 35,
    backgroundColor: "#EDF2E8",
    borderRadius: 10,
    display: "flex",
    marginBottom: 30,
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
    borderWidth: 1,
  },
  inputText: {
    color: "#1E3A31",
    fontSize: 15,
    fontWeight: 500,
    marginBottom: 10,
  },
  welcomeText: { color: "#617369", fontSize: 14, marginBottom: 25 },
  caracterText: { color: "#8A9B8E", fontSize: 15, marginBottom: 17 },
  loginButton: { backgroundColor: "#1A3E32", borderRadius: 10, height: 35 },
  loginButtonText: {
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "bold",
    textAlign: "center",
    alignItems: "center",
  },
});
