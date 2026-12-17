# Pawport Front

Application mobile Pawport développée avec React Native et Expo.

Pawport permet de gérer les profils d'utilisateurs et les informations santé de leurs animaux : animaux, passeports, poids, soins, rappels, documents et vétérinaires.

## Stack technique

- React Native 0.88
- React 19
- Expo SDK 58
- Expo Router
- Axios
- AsyncStorage
- Expo Location
- Expo Notifications
- Expo Document Picker
- Expo Image Picker
- React Native Maps
- Expo Linear Gradient

## Prérequis

- Node.js 20 ou supérieur
- npm
- Expo Go ou un simulateur/emulateur iOS ou Android
- Une instance de l'API Pawport en fonctionnement
- Une clé Geoapify pour les fonctionnalités liées aux vétérinaires

## Installation

```bash
cd pawport-front
npm install
```

## Configuration

Créez un fichier `.env` à la racine de `pawport-front` :

```env
EXPO_PUBLIC_USE_EXTERNAL_API_URL=false

EXPO_PUBLIC_IOS_API_URL=http://localhost:3000
EXPO_PUBLIC_ANDROID_API_URL=http://10.0.2.2:3000
EXPO_PUBLIC_EXTERNAL_API_URL=https://api.example.com
```

Variables disponibles :

| Variable | Description |
| --- | --- |
| `EXPO_PUBLIC_USE_EXTERNAL_API_URL` | Utilise l'URL externe lorsque sa valeur est `true` |
| `EXPO_PUBLIC_IOS_API_URL` | URL de l'API sur iOS |
| `EXPO_PUBLIC_ANDROID_API_URL` | URL de l'API sur Android |
| `EXPO_PUBLIC_EXTERNAL_API_URL` | URL de l'API en environnement externe |

Si vous utilisez un appareil physique, remplacez `localhost` ou `10.0.2.2` par l'adresse IP locale de votre ordinateur.

Le frontend doit pouvoir joindre l'API depuis le réseau de l'émulateur ou de l'appareil.

## Lancement

```bash
npm start
```

Lancement direct :

```bash
npm run android
npm run ios
npm run web
```

## Architecture

```text
pawport-front/
├── app/                 écrans et routes Expo Router
│   ├── (auth)/          inscription et connexion
│   └── (main)/          sections principales de l'application
├── assets/              images et ressources
├── components/          composants réutilisables
├── context/             contexte de session
├── helpers/             fonctions communes
└── navigator/           gestion des écrans protégés
```

## Navigation

Expo Router organise les écrans à partir du dossier `app`.

Les écrans de connexion et d'inscription sont placés dans `app/(auth)`.

Les écrans applicatifs sont placés dans `app/(main)` :

- accueil
- animaux
- passeports
- soins
- rappels
- vétérinaires
- documents
- compte utilisateur

`navigator/RootNavigator.js` empêche les utilisateurs non authentifiés d'accéder aux écrans principaux.

## Gestion de la session

La session est gérée par `context/SessionContext.js`.

Après connexion ou inscription, le frontend enregistre avec AsyncStorage :

- le token Bearer
- l'identifiant utilisateur

Au démarrage, ces données sont restaurées automatiquement.

Les routes API protégées utilisent l'en-tête suivant :

```http
Authorization: Bearer <token>
```

Lorsque le backend répond avec `401`, le contexte supprime les données de session locales.

## Fonctionnalités principales

- inscription, connexion et déconnexion
- consultation et modification du profil
- modification du mot de passe et suppression du compte
- ajout et consultation des animaux
- gestion du passeport animal
- archivage et restauration d'un animal
- suivi du poids
- ajout et consultation des soins
- ajout et suppression des rappels
- ajout et suppression des documents
- recherche de vétérinaires par ville ou géolocalisation
- association d'un vétérinaire à un animal

## Configuration des URL API

`helpers/urlHelper.js` construit les URL utilisées par les écrans.

Les autres écrans utilisent `getApiBaseUrl()` puis `buildUrl()` pour éviter de dupliquer les chemins API.

Exemple :

```js
const API_URL = getApiBaseUrl();
const url = buildUrl(API_URL, "animals");
```

Dans `EXPO_PUBLIC_USE_EXTERNAL_API_URL=true`, `EXPO_PUBLIC_EXTERNAL_API_URL` remplace les URL iOS et Android.

## Scripts disponibles

```bash
npm start       # démarre Expo
npm run android # démarre l'application Android
npm run ios     # démarre l'application iOS
npm run web     # démarre la version web
```

## Dépannage

### Écran Impossible de joindre l'API

Vérifiez :

- que l'API est démarrée
- que `PORT` correspond à l'URL configurée
- que l'émulateur ou l'appareil est sur le même réseau
- que vous utilisez `10.0.2.2:3000` sur l'émulateur Android
- que vous utilisez l'adresse IP locale sur un appareil physique

### Erreur 401

Reconnectez-vous. Le token stocké peut être expiré ou invalide côté backend.

### Les variables d'environnement ne sont pas prises en compte

Redémarrez complètement Expo après toute modification du fichier `.env`, notamment avec :

```bash
npx expo start --clear
```
