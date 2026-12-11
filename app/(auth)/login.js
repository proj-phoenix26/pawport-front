import { StatusBar } from "expo-status-bar";
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  TextInput,
<<<<<<< HEAD
  ActivityIndicator,
} from "react-native";
import { useState, useContext, useEffect } from "react";
import FontAwesome5 from "@expo/vector-icons/FontAwesome5";
// import { AuthContext } from "../../context/SessionContext";
import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Link } from "expo-router";

const Login = () => {
  // const { authentification } = useContext(AuthContext);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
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
    if (!email || !password) {
      setErrorMessage("Please fill all fields");
    }
    try {
      const { data } = await axios.post("http://localhost:3000/user/signin", {
        email,
        password,
      });
      if (data.token) {
        setErrorMessage("");
        authentification(data.token, data.id);
      }
=======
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
>>>>>>> b99278c (beginings of login page)
    } catch (error) {
      setErrorMessage(error.response?.data?.error);
    }
  };

<<<<<<< HEAD
  return isLoading ? (
    <ActivityIndicator />
  ) : (
=======
  return (
>>>>>>> b99278c (beginings of login page)
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.logo}>
          <FontAwesome5 name="paw" size={20} color="#E3EFD7" />
        </View>
        <Text>Pawport</Text>
      </View>
      <View style={styles.insert}>
<<<<<<< HEAD
        <View style={styles.loginButtons}>
=======
        <View>
>>>>>>> b99278c (beginings of login page)
          <TouchableOpacity>
            <Text>Connexion</Text>
          </TouchableOpacity>
          <TouchableOpacity>
<<<<<<< HEAD
            <Link href="/signup">
              <Text>Inscription</Text>
            </Link>
=======
            <Text>Inscription</Text>
>>>>>>> b99278c (beginings of login page)
          </TouchableOpacity>
        </View>
        <View>
          <Text style={styles.welcome}>Bienvenue !</Text>
<<<<<<< HEAD
          <Text style={styles.welcomeText}>
            Retrouve les passeports, les soins et les rappels de tes compagnons
            au même endroit.
          </Text>
          <Text style={styles.inputText}>Adresse e-mail</Text>
=======
          <Text>
            Retrouve les passeports, les soins et les rappels de tes compagnons
            au même endroit.
          </Text>
          <Text>Adresse e-mail</Text>
>>>>>>> b99278c (beginings of login page)
          <TextInput
            style={styles.input}
            placeholder="camille@example.com"
            autoCapitalize="none"
            onChangeText={(text) => {
              setEmail(text);
            }}
            value={email}
          />
<<<<<<< HEAD
          <Text style={styles.inputText}>Mot de passe</Text>
=======
          <Text>Mot de passe</Text>
>>>>>>> b99278c (beginings of login page)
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
    alignItems: "center",
    justifyContent: "center",
  },
<<<<<<< HEAD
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
    height: 450,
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
=======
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
>>>>>>> b99278c (beginings of login page)
  input: {
    height: 40,
    width: 260,
    backgroundColor: "#FCFCF8",
    borderColor: "#87998C",
    borderRadius: 5,
<<<<<<< HEAD
    marginBottom: 15,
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
=======
  },
  caracterText: { color: "#8A9B8E", fontSize: 12, marginBottom: 17 },
  loginButton: { backgroundColor: "#1A3E32", borderRadius: 5 },
  loginButtonText: { color: "#ffffff" },
>>>>>>> b99278c (beginings of login page)
});
