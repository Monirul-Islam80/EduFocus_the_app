import { createStackNavigator } from "@react-navigation/stack";
import PdfCreatorScreen from "../screens/resourceScreens/PdfCreatorScreen";
import AiHelpScreen from "../screens/resourceScreens/AiHelpScreen";
import FolderContents from "../screens/resourceScreens/FolderContents";
import PdfViewer from "../components/PdfViewer";
import ImageViewer from "../components/ImageViewer";
import ResourceScreen from "../screens/resourceScreens/ResourceScreen";

const Stack = createStackNavigator();

export default function ResourceNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="CourseScreen" component={ResourceScreen} />
      <Stack.Screen
        screenOptions={{ headerShown: true }}
        name="PdfScanner"
        component={PdfCreatorScreen}
      />
      <Stack.Screen
        screenOptions={{ headerShown: true }}
        name="AiHelp"
        component={AiHelpScreen}
        options={{ title: "Ai Assistant" }}
      />
      <Stack.Screen name="FolderContents" component={FolderContents} />
      <Stack.Screen name="PdfViewer" component={PdfViewer} />
      <Stack.Screen name="ImageViewer" component={ImageViewer} />
    </Stack.Navigator>
  );
}
