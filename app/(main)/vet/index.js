import { useCallback, useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Pressable,
  TextInput,
} from "react-native";
import * as Location from "expo-location";
import MapView, { Marker, Circle } from "react-native-maps";
import { useRouter, useLocalSearchParams } from "expo-router";

const API_KEY = "4578af32ced746e7b22ab54d6bfe56af"; // <-- ta clé ici
const RADIUS = 5000; // en mètres

async function fetchVets({ latitude, longitude }) {
  // Geoapify attend la longitude PUIS la latitude
  const url =
    "https://api.geoapify.com/v2/places" +
    "?categories=pet.veterinary" +
    `&filter=circle:${longitude},${latitude},${RADIUS}` +
    `&bias=proximity:${longitude},${latitude}` +
    "&limit=50" +
    `&apiKey=${API_KEY}`;

  const response = await fetch(url);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(`Erreur ${response.status} : ${data.message}`);
  }

  return data.features.map((element) => ({
    id: element.properties.place_id,
    name: element.properties.name || "Vétérinaire",
    latitude: element.properties.lat,
    longitude: element.properties.lon,
    address: element.properties.address_line2 || "",
    email: element.properties.datasource?.raw?.email || null,
    phone: element.properties.datasource?.raw?.phone || null,
  }));
}

export default function HomeScreen() {
  const router = useRouter();
  // Récupération de l'identifiant si l'utilisateur vient du passeport
  const { animalId } = useLocalSearchParams();

  // STATES
  const [coords, setCoords] = useState(null);
  const [vets, setVets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [city, setCity] = useState("");
  const mapRef = useRef(null);

  // 1. GÉOLOCALISATION
  const loadVets = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const { status } = await Location.requestForegroundPermissionsAsync();

      if (status !== "granted") {
        throw new Error("Permission GPS refusée");
      }

      const position = await Location.getCurrentPositionAsync();

      const userCoords = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      };

      setCoords(userCoords);
      setCity("");

      const results = await fetchVets(userCoords);
      setVets(results);

      mapRef.current?.animateToRegion(
        {
          ...userCoords,
          latitudeDelta: 0.1,
          longitudeDelta: 0.1,
        },
        500,
      );
    } catch (error) {
      console.log("Erreur :", error.message);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }, []);

  // 2. RECHERCHE PAR VILLE
  const searchCity = async () => {
    if (city.trim() === "") return;

    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `https://api.geoapify.com/v1/geocode/search?text=${encodeURIComponent(city)}&type=city&format=json&apiKey=${API_KEY}`,
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error("Erreur lors de la recherche");
      }

      if (!data.results || data.results.length === 0) {
        throw new Error("Ville introuvable");
      }

      const newCoords = {
        latitude: data.results[0].lat,
        longitude: data.results[0].lon,
      };

      setCoords(newCoords);

      const results = await fetchVets(newCoords);
      setVets(results);

      mapRef.current?.animateToRegion(
        {
          ...newCoords,
          latitudeDelta: 0.1,
          longitudeDelta: 0.1,
        },
        500,
      );
    } catch (error) {
      console.log("Erreur :", error.message);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  // 3. CHARGEMENT INITIAL
  useEffect(() => {
    loadVets();
  }, [loadVets]);

  // 4. SÉLECTION VÉTÉRINAIRE

  const openVet = (vet) => {
    router.push({
      pathname: "/vet/add",
      params: {
        veterinary: JSON.stringify(vet),
        animalId: animalId,
      },
    });
  };

  // 5. RETURN
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Vétérinaires autour de moi</Text>

      <View style={styles.searchContainer}>
        <TextInput
          style={styles.input}
          placeholder="Rechercher une ville..."
          placeholderTextColor="#9AA69E"
          value={city}
          onChangeText={setCity}
          onSubmitEditing={searchCity}
          returnKeyType="search"
        />

        <Pressable style={styles.searchButton} onPress={searchCity}>
          <Text style={styles.searchButtonText}>Rechercher</Text>
        </Pressable>
      </View>

      <Pressable style={styles.locationButton} onPress={loadVets}>
        <Text style={styles.locationText}>
          <Text>⌖ </Text> Utiliser ma position actuelle
        </Text>
      </Pressable>

      {loading && <ActivityIndicator size="large" />}

      {error !== "" && (
        <View>
          <Text style={styles.error}>{error}</Text>
          <Pressable onPress={loadVets}>
            <Text style={styles.link}>Réessayer</Text>
          </Pressable>
        </View>
      )}

      {coords && (
        <MapView
          ref={mapRef}
          style={styles.map}
          initialRegion={{
            ...coords,
            latitudeDelta: 0.1,
            longitudeDelta: 0.1,
          }}
          showsUserLocation
          showsMyLocationButton
        >
          <Circle
            center={coords}
            radius={RADIUS}
            strokeColor="rgba(46,139,117,0.6)"
            fillColor="rgba(46,139,117,0.08)"
          />
          {vets.map((vet) => (
            <Marker
              key={vet.id}
              coordinate={{
                latitude: vet.latitude,
                longitude: vet.longitude,
              }}
              title={vet.name}
              description={vet.address}
              onPress={() => openVet(vet)}
            />
          ))}
        </MapView>
      )}

      {!loading && error === "" && (
        <Text style={styles.subtitle}>
          {vets.length} vétérinaire(s) trouvé(s)
        </Text>
      )}

      {vets.map((vet) => (
        <Pressable
          key={vet.id}
          style={styles.card}
          onPress={() => openVet(vet)}
        >
          <Text style={styles.name}>{vet.name}</Text>
          <Text style={styles.description}>
            Adresse : {vet.address || "non renseignée"}
          </Text>
          <Text style={styles.description}>
            Email : {vet.email || "non renseigné"}
          </Text>
          <Text style={styles.description}>
            Tel : {vet.phone || "non renseigné"}
          </Text>
          <Text style={styles.link}>Voir la fiche vétérinaire →</Text>
        </Pressable>
      ))}

      <Text style={styles.credit}>
        Powered by Geoapify · © OpenStreetMap contributors
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F7F8F5",
  },

  content: {
    paddingHorizontal: 20,
    paddingTop: 25,
    paddingBottom: 40,
  },

  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#1B3F32",
    marginBottom: 20,
  },

  map: {
    width: "100%",
    height: 300,
    borderRadius: 20,
    marginBottom: 20,
  },

  subtitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1B3F32",
    marginBottom: 15,
  },

  card: {
    backgroundColor: "#FFFFFF",
    padding: 18,
    borderRadius: 18,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E8EDE8",
  },

  name: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#1B3F32",
    marginBottom: 7,
  },
  description: {
    color: "#5A6E62",
    marginBottom: "3",
  },
  link: {
    color: "#1B3F32",
    fontSize: 14,
    fontWeight: "600",
    marginTop: 8,
  },

  error: {
    color: "#C45B50",
    fontSize: 14,
    marginBottom: 8,
  },

  credit: {
    fontSize: 11,
    color: "#9AA69E",
    textAlign: "center",
    marginTop: 15,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 15,
    padding: 5,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#E8EDE8",
  },

  input: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 12,
    color: "#1B3F32",
  },

  searchButton: {
    backgroundColor: "#1B3F32",
    paddingHorizontal: 15,
    paddingVertical: 12,
    borderRadius: 12,
  },

  searchButtonText: {
    color: "#FFFFFF",
    fontWeight: "600",
  },

  locationButton: {
    alignSelf: "flex-start",
    marginBottom: 20,
    paddingVertical: 5,
  },

  locationText: {
    color: "#1B3F35",
    fontWeight: "600",
  },
});
