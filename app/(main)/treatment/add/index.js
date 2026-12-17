import { useState, useContext } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ScrollView,
  Platform,
  Alert,
} from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import { SessionContext } from "../../../../context/SessionContext";
import { buildUrl, getApiBaseUrl } from "../../../../helpers/urlHelper";
import { useLocalSearchParams, router } from "expo-router";
import axios from "axios";
import * as Notifications from "expo-notifications";

const API_URL = getApiBaseUrl();

const TreatmentAdd = () => {
  const { user, token } = useContext(SessionContext);
  const { animalId, animalName } = useLocalSearchParams();

  const [name, setName] = useState("");
  const [addReminder, setAddReminder] = useState(false);
  const [mode, setMode] = useState("notification");
  const [date, setDate] = useState(new Date());
  const [reminderDate, setReminderDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showReminderPicker, setShowReminderPicker] = useState(false);

  // Vérifie que le nom du soin est renseigné et qu'un animal est sélectionné
  const handleSubmit = async () => {
    if (!name.trim() || !animalId) {
      Alert.alert(
        "Information manquante",
        "Veuillez renseigner le nom du soin et sélectionner un animal.",
      );
      return;
    }

    // Si un rappel est activé, vérifie qu'une date de rappel est sélectionnée
    if (addReminder && !reminderDate) {
      Alert.alert(
        "Information manquante",
        "Veuillez sélectionner une date de rappel.",
      );
      return;
    }

    // Envoie les informations du soin au backend avec une requête POST
    try {
      const response = await axios.post(
        buildUrl(API_URL, "treatment"),
        {
          name,
          date,
          animalRef: animalId,
          addReminder,
          reminderDate: addReminder ? reminderDate : null,
          modes: addReminder ? [mode] : [],
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      // Notification locale
      if (addReminder) {
        const { status } = await Notifications.requestPermissionsAsync();

        if (status !== "granted") {
          Alert.alert(
            "Notifications désactivées",
            "Autorisez les notifications pour recevoir vos rappels.",
          );
          return;
        }

        await Notifications.scheduleNotificationAsync({
          content: {
            title: `Rappel pour ${animalName}`,
            body: `${name} - prévu le ${reminderDate.toLocaleDateString("fr-FR")}`,
            sound: true,
          },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
            seconds: 5,
          },
        });
      }

      // Affiche un message de confirmation si le soin a bien été ajouté
      Alert.alert("Succès", "Le soin a bien été ajouté !", [
        {
          text: "OK",
          onPress: () => router.back(),
        },
      ]);
    } catch (error) {
      console.error(
        "Erreur ajout soin :",
        error.response?.data || error.message,
      );

      // Informe l'utilisateur que l'ajout a échoué
      Alert.alert("Erreur", "Impossible d'ajouter le soin.");
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.user}>{user?.firstName} / Espace propriétaire</Text>

      <Text style={styles.title}>Ajouter un soin</Text>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Nouveau soin pour {animalName}</Text>

        <Text style={styles.label}>Nom du soin</Text>
        <TextInput
          style={styles.input}
          value={name}
          onChangeText={setName}
          placeholder="Ex. Vaccin antirabique"
        />

        <Text style={styles.label}>Date du soin</Text>

        <Pressable style={styles.input} onPress={() => setShowDatePicker(true)}>
          <Text>{date.toLocaleDateString("fr-FR")}</Text>
        </Pressable>

        {showDatePicker && (
          <View>
            <DateTimePicker
              value={date}
              mode="date"
              display={Platform.OS === "ios" ? "spinner" : "default"}
              onValueChange={(event, selectedDate) => {
                if (selectedDate) setDate(selectedDate);

                if (Platform.OS === "android") {
                  setShowDatePicker(false);
                }
              }}
              onDismiss={() => setShowDatePicker(false)}
            />

            {Platform.OS === "ios" && (
              <Pressable
                style={styles.doneButton}
                onPress={() => setShowDatePicker(false)}
              >
                <Text style={styles.doneButtonText}>Terminé</Text>
              </Pressable>
            )}
          </View>
        )}
        <Pressable
          style={styles.checkboxContainer}
          onPress={() => setAddReminder(!addReminder)}
        >
          <View style={[styles.checkbox, addReminder && styles.checkboxActive]}>
            {addReminder && <Text style={styles.checkmark}>✓</Text>}
          </View>
          <Text style={styles.checkboxLabel}>Prévoir un rappel</Text>
        </Pressable>

        {addReminder && (
          <View style={styles.reminderContainer}>
            <Text style={styles.label}>Date du rappel</Text>

            <Pressable
              style={styles.input}
              onPress={() => setShowReminderPicker(true)}
            >
              <Text>{reminderDate.toLocaleDateString("fr-FR")}</Text>
            </Pressable>

            {showReminderPicker && (
              <View>
                <DateTimePicker
                  value={reminderDate}
                  mode="date"
                  display={Platform.OS === "ios" ? "spinner" : "default"}
                  onValueChange={(event, selectedDate) => {
                    if (selectedDate) setReminderDate(selectedDate);

                    if (Platform.OS === "android") {
                      setShowReminderPicker(false);
                    }
                  }}
                  onDismiss={() => setShowReminderPicker(false)}
                />

                {Platform.OS === "ios" && (
                  <Pressable
                    style={styles.doneButton}
                    onPress={() => setShowReminderPicker(false)}
                  >
                    <Text style={styles.doneButtonText}>Terminé</Text>
                  </Pressable>
                )}
              </View>
            )}

            <Text style={styles.label}>Canal envisagé</Text>
            <TextInput
              style={styles.input}
              value={mode === "notification" ? "Notification" : mode}
              editable={false}
            />

            <Text style={styles.description}>
              Le canal choisi est indiqué dans tes rappels. Les envois ne sont
              pas activés.
            </Text>
          </View>
        )}

        <View style={styles.buttons}>
          <Pressable style={styles.saveButton} onPress={handleSubmit}>
            <Text style={styles.saveButtonText}>Enregistrer le soin</Text>
          </Pressable>

          <Pressable onPress={() => router.back()}>
            <Text style={styles.cancelButton}>Annuler</Text>
          </Pressable>
        </View>
      </View>
    </ScrollView>
  );
};

export default TreatmentAdd;

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: "#F6F7F2",
    padding: 20,
  },
  user: {
    color: "#65736A",
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 12,
  },
  title: {
    color: "#1B3F32",
    fontSize: 30,
    fontWeight: "bold",
    marginBottom: 25,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#E3E7E1",
    padding: 20,
    gap: 12,
  },
  cardTitle: {
    color: "#1B3F32",
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 5,
  },
  label: {
    color: "#34483D",
    fontSize: 14,
    fontWeight: "600",
  },
  input: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#AEB8B0",
    borderRadius: 12,
    padding: 13,
    fontSize: 15,
    color: "#1B3F32",
  },
  checkboxContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 12,
    marginBottom: 5,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderWidth: 2,
    borderColor: "#1B3F32",
    borderRadius: 3,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  checkboxActive: {
    backgroundColor: "#1B3F32",
  },
  checkmark: {
    color: "#FFFFFF",
    fontWeight: "bold",
  },
  checkboxLabel: {
    color: "#34483D",
    fontWeight: "600",
  },
  reminderContainer: {
    backgroundColor: "#EDF2E9",
    padding: 15,
    borderRadius: 15,
    gap: 12,
  },
  description: {
    color: "#65736A",
    fontSize: 13,
    lineHeight: 19,
  },
  buttons: {
    flexDirection: "row",
    alignItems: "center",
    gap: 20,
    marginTop: 8,
  },
  saveButton: {
    backgroundColor: "#1B3F32",
    paddingVertical: 14,
    paddingHorizontal: 18,
    borderRadius: 12,
  },
  saveButtonText: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
  cancelButton: {
    color: "#1B3F32",
    textDecorationLine: "none",
    borderBottomWidth: 0.5,
    borderBottomColor: "#193e32",
    paddingBottom: 3,
    alignSelf: "flex-start",
    fontWeight: "500",
  },
  doneButton: {
    backgroundColor: "#1B3F32",
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 8,
  },

  doneButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },
});
