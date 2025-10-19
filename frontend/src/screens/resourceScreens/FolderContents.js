import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

const filters = ["All", "PDFs", "Videos", "Notes", "Images"];

export default function FolderContents({ route, navigation }) {
  const { folder, initialFilter = "All" } = route.params;
  const [selectedFilter, setSelectedFilter] = useState(initialFilter);

  const filteredFiles = folder.allFiles.filter((file) => {
    if (selectedFilter === "All") return true;
    return file.type.toLowerCase() === selectedFilter.toLowerCase();
  });
  console.log("filteredFiles", filteredFiles);

  const openSubfolder = (subfolder) => {
    navigation.push("FolderContents", {
      folder: subfolder,
      initialFilter: selectedFilter,
    });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.folderTitle}>{folder.name}</Text>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterScroll}
      >
        <View style={styles.filterRow}>
          {filters.map((f, idx) => (
            <TouchableOpacity
              key={idx}
              style={[
                styles.filterBtn,
                selectedFilter === f && styles.filterBtnActive,
              ]}
              onPress={() => setSelectedFilter(f)}
            >
              <Text
                style={[
                  styles.filterText,
                  selectedFilter === f && styles.filterTextActive,
                ]}
              >
                {f}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      <Text style={styles.sectionTitle}>Folders</Text>
      <View style={styles.folderGrid}>
        {folder.subfolders.map((sub, idx) => (
          <TouchableOpacity
            key={idx}
            style={styles.folderCard}
            onPress={() => openSubfolder(sub)}
          >
            <Ionicons name="folder-outline" size={26} color="#f4a300" />
            <Text style={styles.folderName}>{sub.name}</Text>
            <Text style={styles.folderMeta}>{sub.files} files</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.sectionTitle}>Files</Text>
      <ScrollView>
        {filteredFiles.map((file, idx) => (
          <View key={idx} style={styles.fileCard}>
            <Ionicons
              name={
                file.title.endsWith(".pdf")
                  ? "document-outline"
                  : "image-outline"
              }
              size={24}
              color="#007bff"
            />
            <TouchableOpacity
              onPress={() => {
                console.log(file.url);

                navigation.navigate(
                  file.type === "application/pdf" ? "PdfViewer" : "ImageViewer",
                  { uri: file.url }
                );
              }}
            >
              <View style={styles.fileContent}>
                <Text style={styles.fileTitle}>{file.title}</Text>
                <Text style={styles.fileMeta}>
                  {file.type} • {file.size} {file.size && "•"} {file.date}
                </Text>
              </View>
            </TouchableOpacity>

            <Ionicons name="ellipsis-vertical" size={18} color="gray" />
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 15, backgroundColor: "#fff" },
  folderTitle: { fontSize: 20, fontWeight: "bold", marginBottom: 12 },
  filterScroll: { maxHeight: 40, marginBottom: 15 },
  filterRow: { flexDirection: "row" },
  filterBtn: {
    backgroundColor: "#f0f0f0",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginRight: 10,
    height: 30,
  },
  filterBtnActive: { backgroundColor: "#007bff" },
  filterText: { fontSize: 13, color: "gray" },
  filterTextActive: { color: "#fff", fontWeight: "bold" },
  sectionTitle: { fontSize: 15, fontWeight: "bold", marginVertical: 10 },
  folderGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  folderCard: {
    width: "48%",
    backgroundColor: "#fafafa",
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
  },
  folderName: { marginTop: 6, fontWeight: "600" },
  folderMeta: { fontSize: 12, color: "gray", marginTop: 3 },
  fileCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fafafa",
    padding: 12,
    borderRadius: 10,
    marginBottom: 10,
  },
  fileContent: { flex: 1, marginLeft: 12 },
  fileTitle: { fontWeight: "600" },
  fileMeta: { fontSize: 12, color: "gray", marginTop: 3 },
});
