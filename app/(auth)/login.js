import { useContext, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
} from "react-native";
import axios from "axios";
// Adapte le chemin vers ton fichier de contexte
import { SessionContext } from "../../context/SessionContext";

const API_URL =
  Platform.OS === "ios" ? "http://192.168.1.11:3000" : "http://10.0.2.2:3000";

export default function SignIn() {
  const { signIn } = useContext(SessionContext);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSignIn = async () => {
    setError("");

    if (!email.trim() || !password) {
      setError("Remplis tous les champs.");
      return;
    }

    try {
      setIsSubmitting(true);

      const { data } = await axios.post(
        `${API_URL}/user/signin`,
        { email: email.trim(), password },
        { timeout: 10000 },
      );

      // La redirection est gérée par le RootNavigator
      await signIn(data.token.value, data._id);
    } catch (err) {
      const message = err.response?.data?.message || err.message;
      console.error("Erreur connexion :", {
        status: err.response?.status ?? null,
        message,
      });
      setError(err.response?.data?.message || "Connexion impossible.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <Text style={styles.title}>Connexion</Text>

      <TextInput
        style={styles.input}
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
      />
      <TextInput
        style={styles.input}
        placeholder="Mot de passe"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Pressable
        style={styles.button}
        onPress={handleSignIn}
        disabled={isSubmitting}
      >
        {isSubmitting ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>Se connecter</Text>
        )}
      </Pressable>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: 24, gap: 12 },
  title: { fontSize: 28, fontWeight: "bold", marginBottom: 12 },
  input: { borderWidth: 1, borderColor: "#ccc", borderRadius: 8, padding: 14 },
  error: { color: "#c0392b" },
  button: {
    backgroundColor: "#222",
    borderRadius: 8,
    padding: 16,
    alignItems: "center",
  },
  buttonText: { color: "#fff", fontWeight: "bold" },
});
