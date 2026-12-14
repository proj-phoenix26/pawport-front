import { useContext, useState } from "react";
import {
  Button,
  StyleSheet,
  Text,
  TextInput,
  View,
  Platform,
} from "react-native";
import { router } from "expo-router";
import { SessionContext } from "../../context/SessionContext"; // adapte le chemin

const API_URL =
  Platform.OS === "ios" ? "http://192.168.1.11:3000" : "http://10.0.2.2:3000";

const Login = () => {
  const { signIn } = useContext(SessionContext);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleLogin = async () => {
    setError("");
    try {
      const response = await fetch(`${API_URL}/user/signin`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Identifiants incorrects");
        return;
      }

      await signIn(data.token.value, data._id);
      router.replace("/");
    } catch (e) {
      console.log(e);
      setError("Connexion impossible");
    }
  };

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.input}
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
      />
      <TextInput
        style={styles.input}
        placeholder="Mot de passe"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />
      <Button title="Se connecter" onPress={handleLogin} />
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
};

export default Login;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 24,
    gap: 12,
    backgroundColor: "#fff",
  },
  input: { borderWidth: 1, borderColor: "#ccc", borderRadius: 8, padding: 12 },
  error: { color: "red", textAlign: "center" },
});
