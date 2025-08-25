import React, { createContext, useContext, useEffect, useState } from "react";
import NetInfo from "@react-native-community/netinfo";
import { ToastAndroid, Platform } from "react-native";

interface NetworkContextProps {
  isConnected: boolean;
}

const NetworkContext = createContext<NetworkContextProps>({
  isConnected: true,
});

export const NetworkProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isConnected, setIsConnected] = useState(true);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      const connected = state.isConnected === true;
      setIsConnected(connected);

      if (!connected) {
        // Toast native Android
        if (Platform.OS === "android") {
          ToastAndroid.show("🔌 Mất kết nối Internet", ToastAndroid.LONG);
        } else {
          console.warn("🔌 Mất kết nối Internet");
          // TODO: Hiển thị Toast iOS nếu cần
        }
      }
    });

    return () => unsubscribe();
  }, []);

  return (
    <NetworkContext.Provider value={{ isConnected }}>
      {children}
    </NetworkContext.Provider>
  );
};

export const useNetwork = () => useContext(NetworkContext);
