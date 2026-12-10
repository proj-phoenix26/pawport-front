import { Stack } from "expo-router";
import { useContext } from "react";
import { SessionContext } from "../context/SessionContext";

const RootNavigator = () => {
  const { token, userId } = useContext(SessionContext);
  const isAuthenticated = Boolean(token && userId);
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={!isAuthenticated} redirectTo="/(main)/home">
        <Stack.Screen name="(auth)"></Stack.Screen>
      </Stack.Protected>
      <Stack.Protected guard={isAuthenticated} redirectTo="/(auth)">
        <Stack.Screen name="(main)"></Stack.Screen>
      </Stack.Protected>
    </Stack>
  );
};

export default RootNavigator;
