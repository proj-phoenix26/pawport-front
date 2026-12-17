import {
  Modal,
  View,
  Text,
  Pressable,
  StyleSheet,
  PanResponder,
} from "react-native";
import { useState, useEffect } from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@react-native-vector-icons/feather";

// Liste des motifs d'archivage disponibles
// value : valeur envoyée au backend
// label : texte affiché à l'utilisateur
const archiveReasons = [
  { value: "perdu", label: "Perte" },
  { value: "décédé", label: "Décès" },
  { value: "adopté", label: "Adoption" },
];

// Props transmises par le passeport :
// isVisible : indique si la modale est ouverte
// setIsVisible : permet de modifier sa visibilité
// animalName : nom de l'animal à archiver
// onConfirm : fonction appelée lors de la confirmation
// isArchiving : indique si la requête d'archivage est en cours
// errorMessage : message d'erreur transmis par le passeport

const ArchiveAnimalModal = ({
  isVisible,
  setIsVisible,
  animalName,
  onConfirm,
  isArchiving,
  errorMessage,
}) => {
  // Récupération des marges de sécurité de l'écran
  const insets = useSafeAreaInsets();

  // Motif sélectionné par l'utilisateur
  // Une chaîne vide signifie qu'aucun motif n'est sélectionné
  const [selectedReason, setSelectedReason] = useState("");

  // RÉINITIALISATION DU MOTIF
  // Réinitialise la sélection à chaque ouverture de la modale
  // Évite de conserver le motif choisi lors d'une précédente ouverture
  useEffect(() => {
    if (isVisible) {
      setSelectedReason("");
    }
  }, [isVisible]);

  // FERMETURE DE LA MODALE
  // Empêche la fermeture pendant la requête d'archivage
  const closeModal = () => {
    if (!isArchiving) {
      setIsVisible(false);
    }
  };

  // Permet de fermer la modale en glissant vers le bas
  const panResponder = PanResponder.create({
    onStartShouldSetPanResponder: () => !isArchiving,

    onPanResponderRelease: (event, gestureState) => {
      if (gestureState.dy > 50) {
        closeModal();
      }
    },
  });

  // Le bouton de confirmation est désactivé si :
  // - aucun motif n'est sélectionné
  // - une requête d'archivage est déjà en cours
  const isDisabled = !selectedReason || isArchiving;

  // AFFICHAGE DE LA MODALE
  return (
    <Modal
      visible={isVisible}
      transparent={true}
      animationType="slide"
      onRequestClose={closeModal}
    >
      <View style={styles.overlay}>
        {/* Un appui en dehors de la modale permet de la fermer */}
        <Pressable style={styles.backdrop} onPress={closeModal} />

        {/* Ajoute la marge de sécurité en bas de l'écran */}
        <View style={[styles.container, { paddingBottom: 20 + insets.bottom }]}>
          {/* Zone permettant de fermer la modale par glissement */}
          <View style={styles.indicatorZone} {...panResponder.panHandlers}>
            <View style={styles.indicator} />
          </View>
          {/* EN-TÊTE DE LA MODALE */}
          <View style={styles.header}>
            {/* Affiche le nom transmis par le passeport */}
            <Text style={styles.title}>Archiver {animalName}</Text>

            <Pressable
              style={styles.closeButton}
              onPress={closeModal}
              disabled={isArchiving}
            >
              <Feather name="x" size={22} color="#193e32" />
            </Pressable>
          </View>

          {/* INFORMATIONS SUR L'ARCHIVAGE */}
          <View style={styles.information}>
            <Feather name="info" size={20} color="#193e32" />

            <Text style={styles.informationText}>
              La fiche est conservée. Les rappels de cet animal n'apparaîtront
              plus dans les échéances actives.
            </Text>
          </View>

          {/* SÉLECTION DU MOTIF D'ARCHIVAGE */}
          <Text style={styles.label}>Motif de l'archivage</Text>

          {/* Parcourt le tableau pour afficher les trois motifs */}
          {archiveReasons.map((reason) => {
            // Vérifie si ce motif correspond au motif sélectionné
            const isSelected = selectedReason === reason.value;

            return (
              <Pressable
                key={reason.value}
                disabled={isArchiving}
                onPress={() => setSelectedReason(reason.value)}
                style={[styles.reasonItem, isSelected && styles.selectedItem]}
              >
                {/* Affiche le libellé et non la valeur destinée au backend */}
                <Text style={styles.reasonText}>{reason.label}</Text>

                {/* Adapte l'icône selon la sélection */}
                <Feather
                  name={isSelected ? "check-circle" : "circle"}
                  size={22}
                  color="#193e32"
                />
              </Pressable>
            );
          })}

          {/* MESSAGE D'ERREUR */}

          {/* Affiche l'erreur transmise par le passeport si elle existe */}
          {!!errorMessage && (
            <Text style={styles.errorText}>{errorMessage}</Text>
          )}

          {/* CONFIRMATION DE L'ARCHIVAGE */}

          {/* Transmet le motif sélectionné au composant parent.
              Le passeport se charge ensuite de la requête API. */}
          <Pressable
            disabled={isDisabled}
            onPress={() => onConfirm(selectedReason)}
            style={[styles.confirmButton, isDisabled && styles.disabledButton]}
          >
            <Text style={styles.confirmText}>
              {isArchiving ? "Archivage en cours..." : "Confirmer l'archivage"}
            </Text>
          </Pressable>

          {/* ANNULATION */}

          {/* Ferme la modale sans archiver l'animal */}
          <Pressable
            style={styles.cancelButton}
            disabled={isArchiving}
            onPress={closeModal}
          >
            <Text style={styles.cancelText}>Annuler</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
};

export default ArchiveAnimalModal;

const styles = StyleSheet.create({
  // Fond sombre derrière la modale
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.4)",
    justifyContent: "flex-end",
  },

  // Zone permettant de fermer la modale
  backdrop: {
    flex: 1,
  },

  // Conteneur principal affiché en bas de l'écran
  container: {
    backgroundColor: "#ffffff",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    gap: 14,
  },

  // Zone de détection du glissement
  indicatorZone: {
    paddingVertical: 10,
    alignItems: "center",
  },

  // Indicateur visuel en haut de la modale
  indicator: {
    width: 36,
    height: 4,
    backgroundColor: "#d3d9d4",
    borderRadius: 2,
  },

  // En-tête et titre
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    color: "#193e32",
    flex: 1,
  },

  // Bouton de fermeture
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#E2EDDB",
    alignItems: "center",
    justifyContent: "center",
  },

  // Encadré informatif sur les conséquences de l'archivage
  information: {
    backgroundColor: "#EDF2E8",
    padding: 12,
    borderRadius: 12,
    flexDirection: "row",
    gap: 10,
    alignItems: "center",
  },
  informationText: {
    flex: 1,
    fontSize: 13,
    color: "#53665a",
    lineHeight: 19,
  },

  // Titre de la liste des motifs
  label: {
    fontSize: 15,
    fontWeight: "600",
    color: "#193e32",
  },

  // Bouton représentant un motif d'archivage
  reasonItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: "#E5E5E5",
    borderRadius: 10,
    padding: 14,
  },

  // Style supplémentaire appliqué au motif sélectionné
  selectedItem: {
    backgroundColor: "#EDF2E8",
    borderColor: "#193e32",
  },
  reasonText: {
    color: "#193e32",
    fontSize: 15,
  },

  // Bouton de confirmation
  confirmButton: {
    backgroundColor: "#193e32",
    borderRadius: 10,
    alignItems: "center",
    padding: 14,
  },

  // Apparence du bouton lorsqu'il est désactivé
  disabledButton: {
    opacity: 0.45,
  },
  confirmText: {
    color: "#ffffff",
    fontWeight: "600",
  },

  // Bouton d'annulation
  cancelButton: {
    alignItems: "center",
    padding: 6,
  },
  cancelText: {
    color: "#193e32",
    textDecorationLine: "underline",
    fontWeight: "600",
  },

  // Message d'erreur
  errorText: {
    fontSize: 14,
    color: "#b42318",
  },
});
