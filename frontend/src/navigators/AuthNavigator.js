import React, { useEffect, useState } from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useDispatch, useSelector } from "react-redux";
import LoginScreen from "../screens/authScreens/LoginScreen";
import SignUpScreen from "../screens/authScreens/SignUpScreen";
import MainNavigator from "./MainNavigator";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { loadJSON } from "../utils/storage";
import { setUser } from "../store/slices/authSlice";
import { setRoutines } from "../store/slices/routineSlice";
import { ActivityIndicator } from "react-native-paper";
import { View } from "react-native";

const Stack = createNativeStackNavigator();

const AuthNavigator = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    setLoading(true);
    (async () => {
      try {
        const storedRoutines = await loadJSON("routines", null);

        console.log("====================================");
        console.log(JSON.stringify(storedRoutines, null, 2));

        console.log("====================================");
        if (storedRoutines) {
          console.log("Loaded routines:", storedRoutines);
          dispatch(setRoutines(storedRoutines));
        }
        console.log("====================================");
        console.log("Loaded routines from storage", storedRoutines);
        console.log("====================================");

        const user = await loadJSON("user");
        const token = await loadJSON("token");
        if (user) {
          console.log("Loaded user:", user);
          dispatch(setUser({ ...user, token }));
        }
      } catch (error) {
        console.error("Error loading user from storage:", error);
      } finally {
        setLoading(false);
      }
    })();
  }, [dispatch]);
  if (loading) {
    return (
      <NavigationContainer>
        <Stack.Navigator>
          <Stack.Screen
            name="Loading"
            component={() => (
              <View
                style={{
                  flex: 1,
                  justifyContent: "center",
                  alignItems: "center",
                  backgroundColor: "rgba(255, 255, 255, 0.15)",
                }}
              >
                <ActivityIndicator size="large" color="#007bff" />
              </View>
            )}
            options={{ headerShown: false }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    );
  }
  return (
    <NavigationContainer>
      <Stack.Navigator>
        {user ? (
          <Stack.Screen
            name="App"
            component={MainNavigator}
            options={{ headerShown: false }}
          />
        ) : (
          <>
            <Stack.Screen
              name="Login"
              component={LoginScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="SignUp"
              component={SignUpScreen}
              options={{ headerShown: false }}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AuthNavigator;
