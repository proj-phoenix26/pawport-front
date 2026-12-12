import { Stack } from "expo-router";
import { useContext } from "react";
import { ActivityIndicator, View } from "react-native";
import { SessionContext } from "../context/SessionContext";

const RootNavigator = () => {
  const { token, userId, isLoading } = useContext(SessionContext);

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: "center" }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  const isAuthenticated = Boolean(token && userId);

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={!isAuthenticated} redirectTo="/(main)/home">
        <Stack.Screen name="(auth)" />
      </Stack.Protected>

      <Stack.Protected guard={isAuthenticated} redirectTo="/(auth)">
        <Stack.Screen name="(main)" />
      </Stack.Protected>
    </Stack>
  );
};

export default RootNavigator;
