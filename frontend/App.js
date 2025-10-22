import { Provider, useDispatch } from "react-redux";
import { store } from "./src/store";
import AuthNavigator from "./src/navigators/AuthNavigator";
import { SafeAreaView } from "react-native-safe-area-context";
import { PaperProvider } from "react-native-paper";
// import { registerForPushNotificationsAsync } from "./src/utils/NotificationService";
import { getIp } from "./src/utils/ipaddress";
import { useEffect, useState } from "react";
import * as Notifications from "expo-notifications";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { setRoutines } from "./src/store/slices/routineSlice";

export default function App() {
  const backendurl = getIp();
  // useEffect(() => {
  //   Notifications.setNotificationHandler({
  //     handleNotification: async () => ({
  //       shouldPlaySound: true,
  //       shouldSetBadge: true,
  //       shouldShowBanner: true,
  //       shouldShowList: true,
  //     }),
  //   });
  //   const notificationListener = Notifications.addNotificationReceivedListener(
  //     (notification) => {
  //       console.log("Notification received:", notification);
  //     }
  //   );

  //   const responseListener =
  //     Notifications.addNotificationResponseReceivedListener((response) => {
  //       console.log("Notification clicked:", response);
  //     });

  //   return () => {
  //     notificationListener.remove();
  //     responseListener.remove();
  //   };
  // }, []);

  // useEffect(() => {
  //   registerForPushNotificationsAsync().then(async (token) => {
  //     if (!token) return;

  //     const storedToken = await AsyncStorage.getItem("expoPushToken");
  //     if (storedToken !== token) {
  //       await axios.post(`${backendurl}/api/user/save-token`, { token });
  //       await AsyncStorage.setItem("expoPushToken", token);
  //       console.log("New token sent to backend");
  //     } else {
  //       console.log("Token unchanged, no need to resend");
  //     }
  //   });
  // }, []);
  // useEffect(() => {
  //   // Schedule a test notification immediately
  //   Notifications.scheduleNotificationAsync({
  //     content: {
  //       title: "Test notification",
  //       body: "If you see this, listeners are working!",
  //     },
  //     trigger: null, // send immediately
  //   });
  // }, []);
  useEffect(() => {
    // Configure notifications handler for foreground
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: false,
        shouldSetBadge: false,
      }),
    });
    // Request permissions on start
    (async () => {
      const { status } = await Notifications.getPermissionsAsync();
      if (status !== "granted") {
        await Notifications.requestPermissionsAsync();
      }
      if (Platform.OS === "android") {
        Notifications.setNotificationChannelAsync("default", {
          name: "default",
          importance: Notifications.AndroidImportance.DEFAULT,
        });
      }
    })();
  }, []);
  return (
    <Provider store={store}>
      <PaperProvider>
        <SafeAreaView style={{ flex: 1 }}>
          <AuthNavigator />
        </SafeAreaView>
      </PaperProvider>
    </Provider>
  );
}
