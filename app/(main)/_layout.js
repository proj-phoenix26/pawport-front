import { Tabs } from "expo-router";
import { Feather } from "@react-native-vector-icons/feather";
// Pour gérer le style des boutons du tabs
import { Pressable } from "react-native";
import Header from "../../components/Header";

const MainLayout = () => {
  return (
    <Tabs
      screenOptions={{
        headerShown: true,
        header: () => <Header />,
        tabBarActiveTintColor: "#193e32",
        tabBarInactiveTintColor: "#193e32",
        tabBarActiveBackgroundColor: "#e2eddb",
        tabBarStyle: {
          backgroundColor: "#ffffff",
          height: 85,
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
            // opérateur spread pour transmettre toutes les proprs à pressable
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
            <Feather name="list" size={size} color={color} />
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
        name="reminder"
        options={{
          title: "Rappels",
          tabBarIcon: ({ color, size }) => (
            <Feather name="bell" size={size} color={color} />
          ),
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
  );
};

export default MainLayout;
