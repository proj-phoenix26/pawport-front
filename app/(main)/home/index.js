import {
  Animated,
  Easing,
  StyleSheet,
  Text,
  View,
  FlatList,
  TouchableOpacity,
  Image,
  useWindowDimensions,
  ScrollView,
} from "react-native";
import axios from "axios";
import { useCallback, useContext, useRef, useState } from "react";
import { LinearGradient } from "expo-linear-gradient";
import { FontAwesome } from "@react-native-vector-icons/fontawesome";
import { Feather } from "@react-native-vector-icons/feather";
import { SessionContext } from "../../../context/SessionContext";
import { buildUrl, getApiBaseUrl } from "../../../helpers/urlHelper";
import { router, useFocusEffect } from "expo-router";

// URL du backend Pawport
const API_URL = getApiBaseUrl();

const HomeIndex = () => {
  const [data, setData] = useState({});
  const [isHomeLoading, setIsHomeLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const { token, isRestoringSession, user } = useContext(SessionContext);

  const { width } = useWindowDimensions();

  const cardWidth =
    data.animalsData?.length > 1 ? (width - 60) * 0.82 : width - 60;
  const cardPadding = data.animalsData?.length > 1 ? 15 : 30;

  const fetchData = async () => {
    // Réinitialise le chargement et le message d'erreur
    setIsHomeLoading(true);
    setErrorMessage("");

    try {
      const response = await axios.get(buildUrl(API_URL, "home"), {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setData(response.data);
    } catch (error) {
      console.error("Erreur route /home :", {
        status: error.response?.status ?? null,
        message: error.response?.data?.message ?? error.message,
      });

      // Informe l'utilisateur si les données sont indisponibles
      setErrorMessage("Impossible de récupérer vos informations.");
    } finally {
      setIsHomeLoading(false);
    }
  };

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

  // Actualise les données lorsque l'utilisateur revient sur Home
  useFocusEffect(
    useCallback(() => {
      if (isRestoringSession) return;
      if (token) {
        setIsHomeLoading(true);
        fetchData();
      } else {
        setIsHomeLoading(false);
      }
    }, [token, isRestoringSession]),
  );

  const date = new Date();

  const formattedDate = date.toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const displayDate =
    formattedDate.charAt(0).toUpperCase() + formattedDate.slice(1);

  if (isRestoringSession || isHomeLoading) {
    return (
      <Animated.View style={[styles.loading, { opacity: fadeAnim }]}>
        <FontAwesome name="paw" size={40} color="#1B3F32" />
      </Animated.View>
    );
  }

  // Affiche un message si les données de la Home sont indisponibles
  if (errorMessage || !data.animalsData) {
    return (
      <View style={styles.container}>
        <Text style={styles.date}>{displayDate}</Text>
        <Text style={styles.title}>Bonjour, {user?.firstName} !</Text>

        <Text style={styles.description}>
          {errorMessage || "Impossible de récupérer vos informations."}
        </Text>

        <TouchableOpacity style={styles.button} onPress={fetchData}>
          <Text style={styles.animal}>Réessayer</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
      <View style={styles.container}>
        <Text style={styles.date}>{displayDate}</Text>
        <Text style={styles.title}>Bonjour, {user?.firstName} !</Text>
        <Text style={styles.description}>
          Retrouvez les informations essentielles de vos compagnons, au même
          endroit.
        </Text>
        <View style={styles.activeAnimal}>
          <Text style={styles.active}>
            <Text>{data.activeAnimalsCount}</Text>{" "}
            {data.activeAnimalsCount > 1 ? "animaux actifs" : "animal actif"}
          </Text>
          <TouchableOpacity
            style={styles.button}
            onPress={() => router.push("/animal")}
          >
            <Text style={styles.animal}>Mes animaux →</Text>
          </TouchableOpacity>
        </View>
        {data.animalsData.length === 0 ? (
          <TouchableOpacity
            style={styles.addAnimalButton}
            onPress={() => router.push("/animal/add")}
          >
            <Text style={styles.addAnimalText}>+ Ajouter un animal</Text>
          </TouchableOpacity>
        ) : (
          <FlatList
            horizontal={data.animalsData.length > 1}
            scrollEnabled={data.animalsData.length > 1}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 20 }}
            data={data.animalsData}
            keyExtractor={(animal) => animal._id}
            renderItem={({ item: animal }) => (
              <View
                style={[
                  styles.animalAndPicture,
                  !animal.avatarUrl && {
                    backgroundColor: "#1B3F32",
                    borderRadius: 25,
                  },
                  { width: cardWidth },
                ]}
              >
                <View
                  style={[styles.animalContainer, { padding: cardPadding }]}
                >
                  <Text style={styles.compagnon}>MON COMPAGNON</Text>
                  <Text style={styles.animalName}>{animal.name}</Text>
                  <View
                    style={[
                      styles.info,
                      {
                        flexDirection:
                          data.animalsData?.length > 1 ? "column" : "row",
                      },
                    ]}
                  >
                    <Text style={styles.text}>{animal.type} •</Text>
                    <Text style={styles.text}>{animal.breed}</Text>
                  </View>
                  <TouchableOpacity
                    style={styles.passportButton}
                    onPress={() =>
                      router.push(`/animal/passport/${animal._id}`, {
                        withAnchor: true,
                      })
                    }
                  >
                    <Text style={styles.passportText}>Voir le passeport →</Text>
                  </TouchableOpacity>
                </View>
                <View style={styles.picture}>
                  {animal.avatarUrl && (
                    <>
                      <Image
                        source={{ uri: animal.avatarUrl }}
                        style={styles.animalPicture}
                      />
                      <LinearGradient
                        colors={[
                          "rgba(27,63,50,1)",
                          "rgba(27,63,50,0.95)",
                          "rgba(27,63,50,0.8)",
                          "rgba(27,63,50,0.55)",
                          "rgba(27,63,50,0.3)",
                          "rgba(27,63,50,0.1)",
                          "rgba(27,63,50,0)",
                        ]}
                        locations={[0, 0.15, 0.3, 0.5, 0.7, 0.85, 1]}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={styles.gradientOverlay}
                        pointerEvents="none"
                      />
                    </>
                  )}
                </View>
              </View>
            )}
          />
        )}
        <Text style={styles.titleAccess}>Accès Rapide</Text>
        <TouchableOpacity
          style={styles.fastAccessCard}
          onPress={() => router.push("/treatment")}
        >
          <Feather
            name="heart"
            size={20}
            color="#193e32"
            style={styles.icons}
          />
          <View style={styles.titleDisposition}>
            <Text style={styles.titleCard}>Carnet de santé</Text>
            <Text style={styles.titleCardDetails}>
              {data.healthCount} entrée(s) dans le(s) carnet(s)
            </Text>
          </View>
          <Text>→</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.fastAccessCard}
          onPress={() => router.push("/vet")}
        >
          <Feather
            name="map-pin"
            size={20}
            color="#193e32"
            style={styles.icons}
          />
          <View style={styles.titleDisposition}>
            <Text style={styles.titleCard}>Vétérinaires</Text>
            <Text style={styles.titleCardDetails}>Trouvez un vétérinaire</Text>
          </View>
          <Text>→</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.fastAccessCard}
          onPress={() => router.push("/document")}
        >
          <Feather
            name="folder"
            size={20}
            color="#193e32"
            style={styles.icons}
          />
          <View style={styles.titleDisposition}>
            <Text style={styles.titleCard}>Documents</Text>
            <Text style={styles.titleCardDetails}>
              {data.documentsCount} fichier(s) ajouté(s)
            </Text>
          </View>
          <Text>→</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

export default HomeIndex;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 25,
    backgroundColor: "#F6F7F2",
  },
  date: {
    color: "#728177",
    fontSize: 14,
    marginBottom: 10,
  },
  title: {
    color: "#19372D",
    fontSize: 40,
    fontWeight: "bold",
  },
  description: {
    color: "#5A6E62",
    fontSize: 16,
    marginBottom: 30,
  },
  activeAnimal: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 30,
  },
  active: {
    color: "#213E34",
    fontWeight: "bold",
  },
  button: {
    backgroundColor: "#E2EDDA",
    height: 40,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 10,
  },
  animal: {
    color: "#18372E",
    fontWeight: "bold",
    padding: 10,
  },
  animalContainer: {
    width: "60%",
    backgroundColor: "#1B3F32",
    borderTopLeftRadius: 25,
    borderBottomLeftRadius: 25,
  },
  compagnon: {
    backgroundColor: "#E3EFD7",
    color: "#18372E",
    borderRadius: 10,
    width: 120,
    paddingVertical: 5,
    fontSize: 10,
    textAlign: "center",
    marginBottom: 10,
  },
  info: {
    flexDirection: "row",
    gap: 3,
    marginBottom: 20,
  },
  animalName: {
    color: "white",
    fontSize: 30,
    fontWeight: "bold",
    marginBottom: 10,
  },
  animalAndPicture: {
    flexDirection: "row",
    position: "relative",
    marginBottom: 20,
    overflow: "hidden",
  },
  text: {
    color: "#D9E5CE",
  },
  picture: {
    width: "40%",
    height: "100%",
    overflow: "hidden",
    marginLeft: -1,
  },
  animalPicture: {
    objectFit: "cover",
    width: "100%",
    height: "100%",
    borderTopRightRadius: 25,
    borderBottomRightRadius: 25,
  },
  passportButton: {
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
    paddingVertical: 10,
    marginTop: "auto",
  },
  passportText: {
    color: "#1E3B32",
    textAlign: "center",
    fontWeight: "bold",
    fontSize: 12,
  },
  gradientOverlay: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    width: "50%",
  },
  titleAccess: {
    color: "#18372E",
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 15,
  },
  fastAccessCard: {
    backgroundColor: "white",
    borderRadius: 10,
    minWidth: 0,
    padding: 10,
    marginBottom: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: 0.5,
    borderColor: "#E5E5E5",
  },
  titleCard: {
    color: "#19372D",
    fontWeight: "bold",
    marginBottom: 5,
  },
  icons: {
    backgroundColor: "#E7F0E1",
    borderRadius: 10,
    padding: 10,
    width: 40,
  },
  titleDisposition: {
    width: "75%",
  },
  loading: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  titleCardDetails: {
    color: "#5A6E62",
    fontSize: 12,
  },
  addAnimalButton: {
    backgroundColor: "#18372E",
    borderRadius: 10,
    marginBottom: 20,
    padding: 10,
    width: "50%",
  },
  addAnimalText: {
    color: "white",
    textAlign: "center",
    fontSize: 14,
    fontWeight: "bold",
  },
});
