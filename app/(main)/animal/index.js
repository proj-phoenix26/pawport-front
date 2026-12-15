import {
  Animated,
  Easing,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useCallback, useContext, useEffect, useRef, useState } from "react";
import { useFocusEffect, useRouter } from "expo-router";
import { FontAwesome } from "@react-native-vector-icons/fontawesome";
import { MaterialDesignIcons } from "@react-native-vector-icons/material-design-icons";
import axios from "axios";
import { SessionContext } from "../../../context/SessionContext";
import { buildUrl, getApiBaseUrl } from "../../../helpers/urlHelper";

// URL du backend Pawport
const API_URL = getApiBaseUrl();

const AnimalIndex = () => {
  const router = useRouter();
  const { isRestoringSession, token, user } = useContext(SessionContext);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [warningMessage, setWarningMessage] = useState("");
  const [animals, setAnimals] = useState([]);
  const [showArchived, setShowArchived] = useState(false);

  const fetchAnimals = async () => {
    setErrorMessage("");
    setWarningMessage("");
    try {
      const response = await axios.get(buildUrl(API_URL, "animals"), {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const animalsData = response.data.animalsData;
      setAnimals(animalsData);
      if (animalsData.length === 0) {
        setWarningMessage("Vous n'avez pas encore d'animaux !");
      }
    } catch (error) {
      console.log("Erreur route /animals :", {
        status: error.response?.status ?? null,
        message: error.response?.data?.message ?? error.message,
      });
      setErrorMessage(
        "Une erreur est survenue lors de la récupération des animaux.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  const displayedAnimals = animals.filter(
    (animal) => showArchived || !animal.isArchived,
  );

  const fadeAnim = useRef(new Animated.Value(0)).current;
  useFocusEffect(
    useCallback(() => {
      fadeAnim.setValue(0);

      const animation = Animated.loop(
        Animated.sequence([
          Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 800,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(fadeAnim, {
            toValue: 0,
            duration: 800,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ]),
      );

      animation.start();

      return () => {
        animation.stop();
        fadeAnim.setValue(0);
      };
    }, [fadeAnim]),
  );

  useFocusEffect(
    useCallback(() => {
      if (isRestoringSession) return;
      setShowArchived(false);
      if (token) {
        setIsLoading(true);
        fetchAnimals();
      } else {
        setIsLoading(false);
      }
    }, [token, isRestoringSession]),
  );

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.user}>{user.firstName} / Espace propriétaire</Text>
      <Text style={styles.title}>Mes animaux</Text>
      <TouchableOpacity
        style={styles.addAnimalButton}
        onPress={() =>
          router.push({
            pathname: "/animal/add",
            params: { from: "animal" },
          })
        }
      >
        <Text style={styles.addAnimalText}>+ Ajouter un animal</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={styles.archivedToggle}
        onPress={() => setShowArchived((prev) => !prev)}
        activeOpacity={0.7}
      >
        <View style={[styles.toggle, showArchived && styles.toggleActive]}>
          <View
            style={[
              styles.toggleCircle,
              showArchived && styles.toggleCircleActive,
            ]}
          />
        </View>

        <Text style={styles.archivedText}>Afficher les animaux archivés</Text>
      </TouchableOpacity>
      {isLoading ? (
        <Animated.View style={[styles.loading, { opacity: fadeAnim }]}>
          <FontAwesome name="paw" size={40} color="#1B3F32" />
        </Animated.View>
      ) : errorMessage ? (
        <View style={styles.errorContainer}>
          <MaterialDesignIcons name="cancel" size={26} color="#B42318" />
          <Text style={styles.errorText}>{errorMessage}</Text>
        </View>
      ) : warningMessage ? (
        <View style={styles.warningContainer}>
          <MaterialDesignIcons
            name="alert-circle-outline"
            size={26}
            color="#193e32"
          />
          <Text style={styles.warningText}>{warningMessage}</Text>
        </View>
      ) : (
        displayedAnimals.map((animal) => (
          <TouchableOpacity
            key={animal._id}
            style={styles.card}
            onPress={() =>
              router.push({
                pathname: `/animal/passport/${animal._id}`,
                params: { from: "animal" },
              })
            }
          >
            <MaterialDesignIcons
              name={animal.icon}
              size={30}
              color="#193e32"
              style={styles.cardIcon}
            />
            <View style={styles.cardContent}>
              <Text style={styles.cardContentTitle}>{animal.name}</Text>
              <Text style={styles.cardContentInfo}>
                {animal.type} · {animal.breed}
              </Text>
              <Text style={styles.cardContentArchivedStatus}>
                {animal.isArchived ? "Animal archivé" : "Animal actif"}
              </Text>
            </View>
            <Text>→</Text>
          </TouchableOpacity>
        ))
      )}
    </ScrollView>
  );
};

export default AnimalIndex;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F6F7F2",
    padding: 25,
  },
  content: {
    gap: 15,
  },
  user: {
    color: "#53665A",
  },
  title: {
    fontSize: 26,
    fontWeight: "700",
    color: "#1B3F32",
  },
  addAnimalButton: {
    backgroundColor: "#18372E",
    borderRadius: 10,
    padding: 10,
    marginBottom: 10,
    width: "50%",
  },
  addAnimalText: {
    color: "white",
    textAlign: "center",
    fontSize: 14,
    fontWeight: "bold",
  },
  archivedToggle: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  toggle: {
    width: 42,
    height: 24,
    borderRadius: 20,
    backgroundColor: "#D5DCD6",
    justifyContent: "center",
    padding: 3,
  },
  toggleActive: {
    backgroundColor: "#1B3F32",
  },
  toggleCircle: {
    width: 18,
    height: 18,
    borderRadius: 10,
    backgroundColor: "white",
  },
  toggleCircleActive: {
    alignSelf: "flex-end",
  },
  archivedText: {
    color: "#53665A",
    fontSize: 14,
  },
  loading: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  card: {
    backgroundColor: "white",
    borderRadius: 10,
    padding: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderWidth: 0.5,
    borderColor: "#E5E5E5",
  },
  cardContent: {
    flex: 1,
  },
  cardIcon: {
    backgroundColor: "#E7F0E1",
    borderRadius: 10,
    padding: 20,
    width: 70,
  },
  cardContentTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: "#193e32",
  },
  cardContentInfo: {
    fontSize: 12,
    color: "#53665a",
  },
  cardContentArchivedStatus: {
    fontSize: 12,
    fontWeight: "600",
    color: "#53665a",
  },
  errorContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#FDECEC",
    borderWidth: 1,
    borderColor: "#F5B7B1",
    borderRadius: 10,
    padding: 15,
  },
  errorText: {
    flex: 1,
    color: "#B42318",
    fontSize: 14,
    fontWeight: "500",
    lineHeight: 20,
  },
  warningContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#EAF5EE",
    borderWidth: 1,
    borderColor: "#B7D8C5",
    borderRadius: 10,
    padding: 15,
  },
  warningText: {
    flex: 1,
    color: "#193e32",
    fontSize: 14,
    fontWeight: "500",
    lineHeight: 20,
  },
});
