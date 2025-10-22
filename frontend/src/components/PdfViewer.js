import React from "react";
import { View, StyleSheet } from "react-native";
import Pdf from "react-native-pdf";
import { WebView } from "react-native-webview";

export default function PdfViewer({ route }) {
  const { uri } = route.params;
  console.log("====================================");
  console.log(uri);
  console.log("====================================");
  return (
    <View style={styles.container}>
      <Pdf
        source={{ uri, cache: true }}
        style={{ flex: 1 }}
        trustAllCerts={false}
        onError={(error) => console.log("PDF render error:", error)}
        onLoadComplete={(numberOfPages, filePath) =>
          console.log(`Number of pages: ${numberOfPages}`)
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
});
