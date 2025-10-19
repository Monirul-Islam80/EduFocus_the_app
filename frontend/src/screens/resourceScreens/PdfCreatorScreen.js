import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  Image,
  Dimensions,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import * as DocumentPicker from "expo-document-picker";
import * as FileSystem from "expo-file-system";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import DraggableFlatList, {
  ScaleDecorator,
} from "react-native-draggable-flatlist";
import { Ionicons } from "@expo/vector-icons";
import Pdf from "react-native-pdf";

const { width } = Dimensions.get("window");

export default function PdfCreatorScreen() {
  const [items, setItems] = useState([]);
  const [previewUri, setPreviewUri] = useState(null);
  const [clicked, setClicked] = useState(false);
  const pickImages = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      allowsMultipleSelection: true,
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
    });
    if (!result.canceled) {
      const assets = result.assets.map((a) => ({
        uri: a.uri,
        id: Date.now() + Math.random(),
        type: "image",
      }));
      setItems((prev) => [...prev, ...assets]);
    }
  };
  const pickPDF = async () => {
    const res = await DocumentPicker.getDocumentAsync({
      type: "application/pdf",
    });

    if (!res.canceled) {
      const asset = res.assets[0];
      setItems((prev) => [
        ...prev,
        { id: Date.now() + Math.random(), uri: asset.uri, type: "pdf" },
      ]);
    }
  };
  const takeMultiplePictures = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission denied", "Camera access is required.");
      return;
    }

    let more = true;
    while (more) {
      const result = await ImagePicker.launchCameraAsync({ quality: 1 });
      if (!result.canceled) {
        const asset = result.assets[0];
        setItems((prev) => [
          ...prev,
          { uri: asset.uri, id: Date.now() + Math.random(), type: "image" },
        ]);
        more = await new Promise((resolve) => {
          Alert.alert(
            "Take another?",
            "Do you want to take another picture?",
            [
              { text: "No", onPress: () => resolve(false) },
              { text: "Yes", onPress: () => resolve(true) },
            ],
            { cancelable: false }
          );
        });
      } else {
        more = false;
      }
    }
  };
  const [base64, setBase64] = useState("");
  const generateMergedPdf = async () => {
    if (items.length === 0) {
      Alert.alert("No content selected");
      return;
    }

    try {
      let html = "";

      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        const isLast = i === items.length - 1;
        if (item.type === "image") {
          const base64 = await FileSystem.readAsStringAsync(item.uri, {
            encoding: "base64",
          });
          const ext = item.uri.split(".").pop();

          html += `
      <div style="display: flex; justify-content: center; align-items: center; height: 100vh; overflow:hidden; position:relative ${
        !isLast ? "page-break-after: always;" : ""
      }">
        <img src="data:image/${ext};base64,${base64}" style="max-width: 100%; max-height:95%;" />
      </div>
    `;
        } else if (item.type === "pdf") {
          html += `
      <div style="height: 100vh; ${!isLast ? "page-break-after: always;" : ""}">
        <embed src="${
          item.uri
        }" type="application/pdf" width="100%" height="100%" />
      </div>
    `;
        }
      }

      const { uri } = await Print.printToFileAsync({ html });
      const movedUri = await movePdfToDocDir(uri);
      setPreviewUri(movedUri);
      setClicked(true);
      Alert.alert("Success", "PDF created! Scroll below to preview it.");
    } catch (e) {
      console.error("Error generating PDF:", e);
      Alert.alert("Error", e.message);
    }
  };

  async function movePdfToDocDir(uri) {
    const dest = `${FileSystem.documentDirectory}merged.pdf`;
    await FileSystem.copyAsync({ from: uri, to: dest });
    return dest;
  }

  const saveAndShare = async () => {
    if (!previewUri) {
      Alert.alert("No PDF generated yet");
      return;
    }

    try {
      const dir = `${FileSystem.documentDirectory}MyGeneratedPDFs/`;
      await FileSystem.makeDirectoryAsync(dir, { intermediates: true });
      const dest = dir + `merged_${Date.now()}.pdf`;

      await FileSystem.moveAsync({ from: previewUri, to: dest });
      Alert.alert("Saved!", `PDF saved at:\n${dest}`);

      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(dest);
      }

      setClicked(false);
    } catch (e) {
      console.error("Error saving/sharing PDF:", e);
      Alert.alert("Error", e.message);
    }
  };

  const renderItem = ({ item, drag, isActive }) => (
    <View style={{ marginVertical: 8 }}>
      <ScaleDecorator>
        <TouchableOpacity
          onLongPress={drag}
          activeOpacity={0.9}
          disabled={isActive}
          style={[
            styles.card,
            { backgroundColor: isActive ? "#e0f7fa" : "#fff" },
          ]}
        >
          {item.type === "image" ? (
            <Image
              source={{ uri: item.uri }}
              style={styles.image}
              resizeMode="contain"
            />
          ) : (
            <View style={styles.pdfPlaceholder}>
              <Ionicons name="document-outline" size={60} color="#007AFF" />
              <Text style={{ color: "#007AFF", fontWeight: "600" }}>
                PDF File
              </Text>
            </View>
          )}
        </TouchableOpacity>
      </ScaleDecorator>
    </View>
  );
  const [pdfBase64, setPdfBase64] = useState("");
  const htmlContent = `
  <html>
    <body style="margin:0;padding:0;overflow:hidden;">
      <embed width="100%" height="100%" src="data:application/pdf;base64,${pdfBase64}" type="application/pdf" />
    </body>
  </html>
`;
  useEffect(() => {
    const fetchPdfBase64 = async () => {
      if (previewUri) {
        try {
          const b64 = await FileSystem.readAsStringAsync(previewUri, {
            encoding: FileSystem.EncodingType.Base64,
          });
          setPdfBase64(b64);
        } catch (error) {
          console.error("Error reading PDF as base64:", error);
        }
      }
    };
    fetchPdfBase64();
  }, [previewUri]);

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.header}>📄 PDF Builder</Text>

      <View style={styles.buttonRow}>
        <TouchableOpacity style={styles.btn} onPress={takeMultiplePictures}>
          <Ionicons name="camera-outline" size={22} style={styles.icon} />
          <Text style={styles.btnTxt}>Take Picture</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.btn} onPress={pickImages}>
          <Ionicons name="image-outline" size={22} style={styles.icon} />
          <Text style={styles.btnTxt}>Add Images</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.btn} onPress={pickPDF}>
          <Ionicons
            name="document-attach-outline"
            size={22}
            style={styles.icon}
          />
          <Text style={styles.btnTxt}>Add PDF</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.subHeader}>Preview List:</Text>

      <View style={{ flex: 1 }}>
        <DraggableFlatList
          data={items}
          onDragEnd={({ data }) => setItems(data)}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          activationDistance={7}
          scrollEnabled={true}
        />
      </View>

      <TouchableOpacity style={styles.saveBtn} onPress={generateMergedPdf}>
        <Text style={styles.saveText}>Generate & Preview PDF</Text>
      </TouchableOpacity>

      {previewUri && (
        <>
          <Text style={styles.subHeader}>📖 PDF Preview:</Text>
          <View style={{ flex: 1, height: 400, marginVertical: 10 }}>
            <Pdf
              source={{ uri: previewUri }}
              style={{ flex: 1 }}
              onError={(error) => console.log("PDF render error:", error)}
              onLoadComplete={(numberOfPages, filePath) =>
                console.log(`Number of pages: ${numberOfPages}`)
              }
            />
          </View>

          <TouchableOpacity
            style={styles.shareBtn}
            disabled={!clicked}
            onPress={saveAndShare}
          >
            <Text style={styles.saveText}>Save & Share PDF</Text>
          </TouchableOpacity>
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FAFAFA", padding: 15 },
  header: {
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 5,
    paddingHorizontal: 5,
  },
  subHeader: {
    fontSize: 16,
    marginTop: 10,
    marginBottom: 6,
    fontWeight: "600",
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginVertical: 10,
  },
  btn: {
    color: "#007AFF",
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 8,
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
  },
  icon: { color: "#007AFF", marginBottom: 4 },
  btnTxt: { color: "#007AFF", fontWeight: "600" },
  card: {
    borderRadius: 10,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
    elevation: 2,
  },
  image: {
    width: width - 40,
    height: 200,
    borderRadius: 10,
  },
  pdfPlaceholder: {
    width: width - 40,
    height: 150,
    borderRadius: 10,
    backgroundColor: "#E8F0FE",
    alignItems: "center",
    justifyContent: "center",
  },
  saveBtn: {
    backgroundColor: "#28A745",
    paddingVertical: 14,
    borderRadius: 10,
    marginTop: 20,
    alignItems: "center",
  },
  shareBtn: {
    backgroundColor: "#007AFF",
    paddingVertical: 14,
    borderRadius: 10,
    marginBottom: 30,
    alignItems: "center",
  },
  saveText: { color: "white", fontWeight: "bold", fontSize: 17 },
});
