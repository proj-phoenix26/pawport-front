import { Tabs } from "expo-router";
import { Feather } from "@react-native-vector-icons/feather";
import { MaterialDesignIcons } from "@react-native-vector-icons/material-design-icons";
// Pour gérer le style des boutons du tabs
import { Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Header from "../../components/Header";
import { useState } from "react";
import MoreMenu from "../../components/MoreMenu";

const MainLayout = () => {
  // Récupère les dimensions des zones de sécurité du téléphone
  const insets = useSafeAreaInsets();

  // Gère l'ouverture et la fermeture du menu Plus
  const [isVisible, setIsVisible] = useState(false);

  return (
    <>
      <Tabs
        screenOptions={{
          headerShown: true,
          header: () => <Header />,
          tabBarActiveTintColor: "#193e32",
          tabBarInactiveTintColor: "#193e32",
          tabBarActiveBackgroundColor: "#e2eddb",
          tabBarStyle: {
            backgroundColor: "#ffffff",
            // Adapte la hauteur du menu selon la Safe Area Android/iOS
            height: 65 + insets.bottom,
          },
          tabBarItemStyle: {
            marginHorizontal: 4,
            marginVertical: 4,
          },
          tabBarLabelStyle: {
            fontSize: 13,
            fontWeight: "600",
          },
          tabBarButton: (props) => (
            // Personnalise le bouton de navigation
            <Pressable
              // Opérateur spread pour transmettre toutes les props à Pressable
              {...props}
              // Conserve les styles existants et ajoute les arrondis
              style={[props.style, { borderRadius: 16 }]}
            />
          ),
        }}
      >
        <Tabs.Screen
          name="home"
          options={{
            title: "Accueil",
            tabBarIcon: ({ color, size }) => (
              <Feather name="home" size={size} color={color} />
            ),
          }}
        />

        <Tabs.Screen
          name="animal"
          options={{
            title: "Animaux",
            tabBarIcon: ({ color, size }) => (
              // Empreinte de patte en contour
              <MaterialDesignIcons
                name="paw-outline"
                size={size}
                color={color}
              />
            ),
          }}
        />

        <Tabs.Screen
          name="treatment"
          options={{
            title: "Santé",
            tabBarIcon: ({ color, size }) => (
              <Feather name="heart" size={size} color={color} />
            ),
          }}
        />

        <Tabs.Screen
<<<<<<< HEAD
          name="more"
=======
          name="more/index"
>>>>>>> fa6388c (feat(IHM-002): implement navigation and account management)
          options={{
            title: "Plus",
            tabBarIcon: ({ color, size }) => (
              <Feather name="more-horizontal" size={size} color={color} />
            ),
          }}
          listeners={{
            tabPress: (event) => {
              // Empêche la navigation vers la page Plus
              event.preventDefault();

              // Ouvre le menu supplémentaire
              setIsVisible(true);
            },
          }}
        />

        <Tabs.Screen
          name="reminder"
          options={{
            title: "Rappels",
            // Masque le bouton dans la barre de navigation
            tabBarButton: () => null,
            // Supprime l'espace occupé par le bouton
            tabBarItemStyle: {
              display: "none",
            },
          }}
        />

        <Tabs.Screen
          name="vet"
          options={{
            title: "Vétérinaires",
            // Masque le bouton dans la barre de navigation
            tabBarButton: () => null,
            // Supprime l'espace occupé par le bouton
            tabBarItemStyle: {
              display: "none",
            },
          }}
        />

        <Tabs.Screen
          name="document"
          options={{
            title: "Documents",
            // Masque le bouton dans la barre de navigation
            tabBarButton: () => null,
            // Supprime l'espace occupé par le bouton
            tabBarItemStyle: {
              display: "none",
            },
          }}
        />

        <Tabs.Screen
          name="account"
          options={{
            title: "Mon compte",
            // Masque le bouton dans la barre de navigation
            tabBarButton: () => null,
            // Supprime l'espace occupé par le bouton
            tabBarItemStyle: {
              display: "none",
            },
          }}
        />
      </Tabs>

      {/* Menu supplémentaire de navigation */}
      <MoreMenu isVisible={isVisible} setIsVisible={setIsVisible} />
    </>
  );
};

export default MainLayout;
