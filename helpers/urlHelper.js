import { Platform } from "react-native";

export const buildUrl = (baseUrl, route = "", params = {}) => {
  // Vérifie qu'une URL de base a été fournie.
  if (!baseUrl) {
    throw new Error("L'URL de base est requise.");
  }

  if (!baseUrl.startsWith("http://") && !baseUrl.startsWith("https://")) {
    baseUrl =
      process.env.EXPO_PUBLIC_USE_EXTERNAL_API_URL.toLowerCase() === "true"
        ? "https://" + baseUrl
        : "http://" + baseUrl;
  }

  // Crée un objet URL à partir de la base.
  // baseUrl doit inclure le protocole : https:// ou http://.
  const url = new URL(baseUrl);

  // Retire les slashs à la fin du chemin de base.
  // Par exemple, "/api/v1/" devient "/api/v1".
  const basePath = url.pathname.replace(/\/+$/, "");

  // Retire les slashs au début et à la fin de la route.
  // Par exemple, "/user/123/" devient "user/123".
  const routePath = route.replace(/^\/+|\/+$/g, "");

  // Assemble le chemin de base et la route.
  // Les parties vides sont retirées pour éviter un slash en trop.
  const pathParts = [basePath, routePath].filter((part) => part !== "");
  const joinedPath = pathParts.join("/");

  // Un chemin d'URL doit commencer par "/".
  // Si aucun chemin n'a été fourni, on utilise simplement "/".
  url.pathname = joinedPath.startsWith("/") ? joinedPath : `/${joinedPath}`;

  // Ajoute les paramètres de requête, comme ?page=2.
  for (const [key, value] of Object.entries(params)) {
    // Ignore les paramètres sans valeur.
    if (value == null) continue;

    if (Array.isArray(value)) {
      // Ajoute une occurrence du paramètre pour chaque élément du tableau.
      // Exemple : tags=a&tags=b
      for (const item of value) {
        url.searchParams.append(key, String(item));
      }
    } else {
      // Ajoute ou remplace le paramètre.
      url.searchParams.set(key, String(value));
    }
  }

  // Retourne l'URL complète sous forme de chaîne.
  return url.toString();
};

export const getApiBaseUrl = () => {
  if (process.env.EXPO_PUBLIC_USE_EXTERNAL_API_URL.toLowerCase() === "true") {
    return process.env.EXPO_PUBLIC_EXTERNAL_API_URL;
  }
  return Platform.OS === "ios"
    ? process.env.EXPO_PUBLIC_IOS_API_URL
    : process.env.EXPO_PUBLIC_ANDROID_API_URL;
};
