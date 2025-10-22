import { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  RefreshControl,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getIp } from "../../utils/ipaddress";
import { useSelector } from "react-redux";
import axios from "axios";
import { FAB, TextInput } from "react-native-paper";

const filters = ["All", "PDF", "Video", "Note", "Image"];

export default function ResourceScreen({ navigation }) {
  const backendurl = getIp();
  const { user } = useSelector((state) => state.auth);
  const [data, setData] = useState({ recent: [], folders: [], allFiles: [] });

  function buildFolderTree(folders, allFiles) {
    const root = { name: "", subfolders: [], allFiles: [] };

    function findOrCreateFolder(node, name) {
      let folder = node.subfolders.find((f) => f.name === name);
      if (!folder) {
        folder = { name, subfolders: [], allFiles: [] };
        node.subfolders.push(folder);
      }
      return folder;
    }
    folders.forEach(({ name }) => {
      const parts = name.split("/");
      let current = root;
      parts.forEach((part) => {
        current = findOrCreateFolder(current, part);
      });
    });

    allFiles.forEach((file) => {
      const parts = file.folder ? file.folder.split("/") : [];
      let current = root;
      parts.forEach((part) => {
        current = findOrCreateFolder(current, part);
      });
      current.allFiles.push(file);
    });

    return root;
  }

  const loadResources = async () => {
    try {
      const cached = await AsyncStorage.getItem("resources_cache");
      if (cached) {
        setData(JSON.parse(cached));
      }
    } catch (e) {
      console.warn("Failed to load cache", e);
    }

    try {
      const fresh = await fetchResources();
      const nestedFolders = buildFolderTree(fresh.folders, fresh.allFiles);
      console.log("nestendfoldfkdjfdkfj====================================");
      console.log(nestedFolders);
      console.log("====================================");
      setData({ ...fresh, nestedFolders });
      await AsyncStorage.setItem(
        "resources_cache",
        JSON.stringify({ ...fresh, nestedFolders })
      );
      await AsyncStorage.setItem("resources_cache_time", Date.now().toString());
    } catch (e) {
      console.warn("Offline or sync failed, using cached data");
    }
  };

  const fetchResources = async () => {
    const res = await axios.get(`${backendurl}/api/resources/all`, {
      headers: { Authorization: `Bearer ${user.token}` },
    });
    console.log("====================================");
    console.log(JSON.stringify(res.data, null, 2));
    console.log("====================================");
    return res.data;
  };

  useEffect(() => {
    loadResources();
  }, []);

  const [activeFilter, setActiveFilter] = useState("All");

  const openFolder = (folder) => {
    navigation.navigate("FolderContents", {
      folder,
      initialFilter: activeFilter,
    });
  };
  const [refreshing, setRefreshing] = useState(false);
  const onRefresh = async () => {
    setRefreshing(true);
    loadResources();
    setRefreshing(false);
  };

  const { recent, folders, allFiles } = data;
  const [fabOpen, setFabOpen] = useState(false);
  const [filtered, setFiltered] = useState("");
  const [searchClicked, setsearchClicked] = useState(false);
  return (
    <View style={{ flex: 1, position: "relative" }}>
      <ScrollView
        style={styles.container}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={["#2196F3"]}
          />
        }
      >
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Course Materials</Text>
          <View style={styles.headerIcons}>
            <TouchableOpacity
              onPress={() => {
                setsearchClicked(!searchClicked);
              }}
            >
              <Ionicons name="search-outline" size={22} style={styles.icon} />
            </TouchableOpacity>
          </View>
        </View>
        {searchClicked && (
          <View style={{ position: "relative" }}>
            <TextInput
              placeholder="Search files..."
              value={filtered}
              onChangeText={(text) => setFiltered(text)}
              style={{
                marginBottom: 20,
                backgroundColor: "#f0f0f0",
                borderRadius: 10,
                borderWidth: 0,
                outlineWidth: 0,
              }}
            />
            <TouchableOpacity
              onPress={() => {
                setFiltered("");
                setsearchClicked(false);
              }}
              style={{ position: "absolute", right: 10, top: 12 }}
            >
              <Ionicons name="close-circle" size={20} color="gray" />
            </TouchableOpacity>
          </View>
        )}
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.filterRow}>
            {filters.map((f, idx) => (
              <TouchableOpacity
                key={idx}
                style={[
                  styles.filterBtn,
                  activeFilter === f ? styles.filterBtnActive : "",
                ]}
                onPress={() => {
                  setActiveFilter(f);
                  setFiltered(f === "All" ? "" : f.toLowerCase());
                }}
              >
                <Text
                  style={[
                    styles.filterText,
                    f === activeFilter && styles.filterTextActive,
                  ]}
                >
                  {f}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
        {filtered &&
          allFiles
            ?.filter((f) =>
              f.title.toLowerCase().includes(filtered.toLowerCase())
            )
            .map((f, idx) => (
              <TouchableOpacity
                key={idx}
                style={styles.fileCard}
                onPress={() => {
                  navigation.navigate(
                    f.type.startsWith("image") ? "ImageViewer" : "PdfViewer",
                    { uri: f.url }
                  );
                }}
              >
                <Ionicons
                  name={
                    f.title.endsWith(".pdf")
                      ? "document-outline"
                      : "image-outline"
                  }
                  size={24}
                  color="#007bff"
                />
                <View style={styles.fileContent}>
                  <Text style={styles.fileTitle}>{f.title}</Text>
                  <Text style={styles.fileMeta}>
                    {f.type} • {f.size} {f.size && "•"} {f.date}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
        {!filtered && (
          <View>
            <Text style={styles.sectionTitle}>Recent</Text>
            {recent.map((f, idx) => (
              <TouchableOpacity
                key={idx}
                style={styles.fileCard}
                onPress={() => {
                  navigation.navigate(
                    f.type.startsWith("image") ? "ImageViewer" : "PdfViewer",
                    { uri: f.url }
                  );
                }}
              >
                <Ionicons
                  name={
                    f.title.endsWith(".pdf")
                      ? "document-outline"
                      : "image-outline"
                  }
                  size={24}
                  color="#007bff"
                />
                <View style={styles.fileContent}>
                  <Text style={styles.fileTitle}>{f.title}</Text>
                  <Text style={styles.fileMeta}>
                    {f.type} • {f.size} {f.size && "•"} {f.date}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}

            <Text style={styles.sectionTitle}>Folders</Text>
            <View style={styles.folderGrid}>
              {data.nestedFolders?.subfolders.map((folder, idx) => (
                <TouchableOpacity
                  key={idx}
                  style={styles.folderCard}
                  onPress={() => openFolder(folder)}
                >
                  <Ionicons name="folder-outline" size={26} color="#f4a300" />
                  <Text style={styles.folderName}>{folder.name}</Text>
                  <Text style={styles.folderMeta}>
                    {folder.allFiles.length} files
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.sectionTitle}>All Materials</Text>
            {allFiles.map((f, idx) => (
              <TouchableOpacity
                key={idx}
                style={styles.fileCard}
                onPress={() => {
                  navigation.navigate(
                    f.type.startsWith("image") ? "ImageViewer" : "PdfViewer",
                    { uri: f.url }
                  );
                }}
              >
                <Ionicons
                  name={
                    f.title.endsWith(".pdf")
                      ? "document-outline"
                      : "image-outline"
                  }
                  size={24}
                  color="#007bff"
                />
                <View style={styles.fileContent}>
                  <Text style={styles.fileTitle}>{f.title}</Text>
                  <Text style={styles.fileMeta}>
                    {f.type} • {f.size} {f.size && "•"} {f.date}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </ScrollView>
      <FAB.Group
        open={fabOpen}
        icon={fabOpen ? "close" : "tools"}
        actions={[
          {
            icon: "scan-helper",
            label: "Scan",
            onPress: () => navigation.navigate("PdfScanner"),
          },
          {
            icon: "assistant",
            label: "AI Help",
            onPress: () => navigation.navigate("AiHelp"),
          },
        ]}
        onStateChange={({ open }) => setFabOpen(open)}
        style={{ position: "absolute", right: 20, bottom: 20 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    padding: 15,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "bold",
  },
  headerIcons: {
    flexDirection: "row",
  },
  icon: {
    marginRight: 12,
  },
  actionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  actionBtn: {
    alignItems: "center",
    width: 70,
  },
  actionText: {
    marginTop: 6,
    fontSize: 12,
  },
  filterRow: {
    flexDirection: "row",
    marginBottom: 20,
  },
  filterBtn: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    marginRight: 10,
  },
  filterBtnActive: {
    backgroundColor: "#de26ffff",
  },
  filterText: {
    fontSize: 13,
    color: "gray",
  },
  filterTextActive: {
    color: "#000000ff",
    fontWeight: "bold",
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "bold",
    marginBottom: 10,
    marginTop: 10,
  },
  fileCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fafafa",
    padding: 12,
    borderRadius: 10,
    marginBottom: 10,
  },
  fileContent: {
    flex: 1,
    marginLeft: 12,
  },
  fileTitle: {
    fontWeight: "600",
  },
  fileMeta: {
    fontSize: 12,
    color: "gray",
    marginTop: 3,
  },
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
  folderName: {
    marginTop: 6,
    fontWeight: "600",
  },
  folderMeta: {
    fontSize: 12,
    color: "gray",
    marginTop: 3,
  },
});
