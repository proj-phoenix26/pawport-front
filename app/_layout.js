import { SessionContextProvider } from "../context/SessionContext";
import RootNavigator from "../navigator/RootNavigator";

const RootLayout = () => {
  return (
    <SessionContextProvider>
      <RootNavigator></RootNavigator>
    </SessionContextProvider>
  );
};
export default RootLayout;
