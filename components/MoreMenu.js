import {
  Modal,
  View,
  Text,
  Pressable,
  StyleSheet,
  PanResponder,
} from "react-native";
import { Feather } from "@react-native-vector-icons/feather";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useRef } from "react";

const MoreMenu = ({ isVisible, setIsVisible }) => {
  // Récupère les dimensions des zones de sécurité du téléphone
  const insets = useSafeAreaInsets();

  // Permet de naviguer vers les différentes pages
  const router = useRouter();

  // Permet de fermer le menu en glissant vers le bas
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,

      onPanResponderRelease: (event, gestureState) => {
        if (gestureState.dy > 50) {
          setIsVisible(false);
        }
      },
    }),
  ).current;

  // Ferme le menu et redirige vers la page sélectionnée
  const handleNavigation = (path) => {
    setIsVisible(false);
    router.navigate(path);
  };

  return (
    <Modal
      // Gère l'affichage du menu
      visible={isVisible}
      // Permet de conserver la page actuelle en arrière-plan
      transparent={true}
      // Animation d'ouverture depuis le bas de l'écran
      animationType="slide"
      // Permet de fermer le menu avec le bouton retour
      onRequestClose={() => setIsVisible(false)}
    >
      {/* Arrière-plan de la modale */}
      <View style={styles.overlay}>
        {/* Permet de fermer le menu en cliquant sur l'arrière-plan */}
        <Pressable
          style={styles.backdrop}
          onPress={() => setIsVisible(false)}
        />

        {/* Conteneur principal du menu */}
        <View style={[styles.container, { paddingBottom: 20 + insets.bottom }]}>
          {/* Zone permettant de fermer le menu par glissement */}
          <View style={styles.indicatorZone} {...panResponder.panHandlers}>
            <View style={styles.indicator} />
          </View>

          {/* Titre du menu et bouton de fermeture */}
          <View style={styles.header}>
            <Text style={styles.title}>Plus</Text>

            <Pressable
              style={styles.closeButton}
              onPress={() => setIsVisible(false)}
            >
              <Feather name="x" size={22} color="#193e32" />
            </Pressable>
          </View>

          {/* Entrée Rappels */}
          <Pressable
            style={styles.menuItem}
            onPress={() => handleNavigation("/reminder")}
          >
            <View style={styles.iconContainer}>
              <Feather name="bell" size={24} color="#193e32" />
            </View>

            <View style={styles.textContainer}>
              <Text style={styles.menuTitle}>Rappels</Text>
              <Text style={styles.menuDescription}>Mes rappels</Text>
            </View>

            <Feather name="chevron-right" size={20} color="#53665a" />
          </Pressable>

          {/* Entrée Vétérinaires */}
          <Pressable
            style={styles.menuItem}
            onPress={() => handleNavigation("/vet")}
          >
            <View style={styles.iconContainer}>
              <Feather name="map-pin" size={24} color="#193e32" />
            </View>

            <View style={styles.textContainer}>
              <Text style={styles.menuTitle}>Vétérinaires autour de moi</Text>
              <Text style={styles.menuDescription}>
                Trouver un professionnel
              </Text>
            </View>

            <Feather name="chevron-right" size={20} color="#53665a" />
          </Pressable>

          {/* Entrée Documents */}
          <Pressable
            style={styles.menuItem}
            onPress={() => handleNavigation("/document")}
          >
            <View style={styles.iconContainer}>
              <Feather name="folder" size={24} color="#193e32" />
            </View>

            <View style={styles.textContainer}>
              <Text style={styles.menuTitle}>Documents</Text>
              <Text style={styles.menuDescription}>Mes documents</Text>
            </View>

            <Feather name="chevron-right" size={20} color="#53665a" />
          </Pressable>

          {/* Entrée Mon compte */}
          <Pressable
            style={[styles.menuItem, styles.lastMenuItem]}
            onPress={() => handleNavigation("/account")}
          >
            <View style={styles.iconContainer}>
              <Feather name="user" size={24} color="#193e32" />
            </View>

            <View style={styles.textContainer}>
              <Text style={styles.menuTitle}>Mon compte</Text>
              <Text style={styles.menuDescription}>
                Gérer mes informations personnelles
              </Text>
            </View>

            <Feather name="chevron-right" size={20} color="#53665a" />
          </Pressable>
        </View>
      </View>
    </Modal>
  );
};

export default MoreMenu;

const styles = StyleSheet.create({
  // Arrière-plan semi-transparent de la modale
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.4)",
    justifyContent: "flex-end",
  },

  // Zone cliquable permettant de fermer le menu
  backdrop: {
    flex: 1,
  },

  // Conteneur principal du menu
  container: {
    backgroundColor: "#ffffff",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
  },

  // Positionnement du titre et du bouton de fermeture
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },

  // Titre principal du menu
  title: {
    fontSize: 24,
    fontWeight: "700",
    color: "#193e32",
  },

  // Bouton de fermeture
  closeButton: {
    backgroundColor: "#e2eddb",
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
  },

  // Organisation horizontale des entrées du menu
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#e2eddb",
  },

  // Supprime la bordure de la dernière entrée
  lastMenuItem: {
    borderBottomWidth: 0,
  },

  // Fond et positionnement des icônes
  iconContainer: {
    backgroundColor: "#e2eddb",
    width: 46,
    height: 46,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },

  // Permet au texte d'occuper l'espace disponible
  textContainer: {
    flex: 1,
    gap: 4,
  },

  // Titre de chaque entrée
  menuTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: "#193e32",
  },

  // Description secondaire
  menuDescription: {
    fontSize: 12,
    color: "#53665a",
  },
  indicatorZone: {
    paddingVertical: 10,
    alignItems: "center",
  },

  // Indicateur visuel situé en haut du menu
  indicator: {
    width: 36,
    height: 4,
    backgroundColor: "#d3d9d4",
    borderRadius: 2,
  },
});
