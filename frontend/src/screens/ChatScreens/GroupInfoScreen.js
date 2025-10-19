import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Image,
  TextInput,
  Alert,
} from "react-native";
import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { useSelector } from "react-redux";
import * as ImagePicker from "expo-image-picker";
import defaultavatar from "../../../assets/default-avatar.webp";
import defaultGroupAvatar from "../../../assets/default-group-avatar.png";
import { Button } from "react-native-paper";
import { getIp } from "../../utils/ipaddress";

export default function GroupInfoScreen({ navigation }) {
  const { selectedChat } = useSelector((state) => state.chat);
  const { user } = useSelector((state) => state.auth);
  const backendurl = getIp();

  const [groupName, setGroupName] = useState(selectedChat.name);
  const [groupImage, setGroupImage] = useState(null);
  const [editing, setEditing] = useState(false);
  const [uploading, setUploading] = useState(false);

  const isGroup = selectedChat.isGroupChat;
  const currentUser = selectedChat.users.find((u) => u.id === user.id);
  const isAdmin = currentUser?.role === "admin";

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });
    if (!result.canceled) setGroupImage(result.assets[0].uri);
  };

  const handleUpdate = async () => {
    if (!isAdmin || !isGroup) return;

    setUploading(true);
    let uploadImageurl = selectedChat.avatar || "";

    if (groupImage) {
      try {
        const formData = new FormData();
        const filename = groupImage.split("/").pop();
        const match = /\.(\w+)$/.exec(filename);
        const type = match ? `image/${match[1]}` : "image";
        formData.append("file", { uri: groupImage, name: filename, type });
        formData.append("upload_preset", "edufocus_img");

        const response = await fetch(
          "https://api.cloudinary.com/v1_1/soumiks/image/upload",
          { method: "POST", body: formData }
        );
        const data = await response.json();
        uploadImageurl = data.secure_url || selectedChat.avatar;
      } catch (error) {
        console.error("Image upload failed:", error);
      }
    }

    try {
      const response = await fetch(`${backendurl}/api/chat/group/updateinfo`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${user.token}`,
        },
        body: JSON.stringify({
          chatId: selectedChat.id,
          chatName: groupName,
          avatar: uploadImageurl,
        }),
      });
      const data = await response.json();
      console.log("Updated group:", data);
      Alert.alert("Success", "Group info updated successfully!");
      setEditing(false);
      setGroupImage(null);
    } catch (error) {
      console.error("Error updating group info:", error);
      Alert.alert("Error", "Failed to update group info");
    } finally {
      setUploading(false);
    }
  };
  const handleKickUser = async (memberId) => {
    Alert.alert(
      "Remove Member",
      "Are you sure you want to remove this member?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Remove",
          style: "destructive",
          onPress: async () => {
            try {
              const response = await fetch(
                `${backendurl}/api/chat/group/remove`,
                {
                  method: "PUT",
                  headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${user.token}`,
                  },
                  body: JSON.stringify({
                    chatId: selectedChat.id,
                    userId: memberId,
                  }),
                }
              );

              const data = await response.json();
              console.log("✅ Member removed:", data);
            } catch (error) {
              console.error("Error removing member:", error);
            }
          },
        },
      ]
    );
  };

  const renderItem = ({ item }) => (
    <View style={styles.memberRow}>
      <Image
        source={item.avatar ? { uri: item.avatar } : defaultavatar}
        style={{ width: 40, height: 40, borderRadius: 20 }}
      />
      <View style={{ flex: 1, marginLeft: 12 }}>
        <Text style={styles.memberName}>{item.name}</Text>
        <Text style={styles.memberRole}>{item.role}</Text>
      </View>

      {isAdmin && isGroup && item.id !== user.id && (
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <TouchableOpacity
            style={styles.actionBtn}
            onPress={() =>
              Alert.alert("Change Role", `Modify ${item.name}'s role`)
            }
          >
            <MaterialIcons name="edit" size={20} color="#fff" />
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.actionBtn,
              { backgroundColor: "#ff4d4d", marginLeft: 8 },
            ]}
            onPress={() => handleKickUser(item.id)}
          >
            <Ionicons name="exit-outline" size={20} color="#fff" />
          </TouchableOpacity>
        </View>
      )}
    </View>
  );

  return (
    <FlatList
      ListHeaderComponent={
        <>
          <View style={styles.groupInfo}>
            <View style={{ alignItems: "center" }}>
              <TouchableOpacity
                onPress={isAdmin && isGroup ? pickImage : null}
                activeOpacity={isAdmin && isGroup ? 0.7 : 1}
              >
                <Image
                  source={{
                    uri:
                      groupImage ||
                      selectedChat.avatar ||
                      Image.resolveAssetSource(defaultGroupAvatar).uri,
                  }}
                  style={styles.groupImage}
                />
                {editing && (
                  <View style={styles.editOverlay}>
                    <Ionicons name="camera" size={22} color="#fff" />
                  </View>
                )}
              </TouchableOpacity>

              {editing && isAdmin && isGroup ? (
                <TextInput
                  value={groupName}
                  onChangeText={setGroupName}
                  style={styles.groupNameInput}
                />
              ) : (
                <Text style={styles.groupName}>
                  {isGroup
                    ? groupName
                    : selectedChat.users.find((u) => u.id !== user.id)?.name}
                </Text>
              )}

              <Text style={styles.groupDesc}>
                {selectedChat.users.length} members
              </Text>

              {isAdmin && isGroup && (
                <>
                  {!editing ? (
                    <TouchableOpacity
                      style={styles.editButton}
                      onPress={() => setEditing(true)}
                    >
                      <Ionicons name="pencil" size={18} color="#fff" />
                      <Text style={{ color: "#fff", marginLeft: 6 }}>Edit</Text>
                    </TouchableOpacity>
                  ) : (
                    <Button
                      style={{ marginTop: 10 }}
                      loading={uploading}
                      mode="contained"
                      onPress={handleUpdate}
                    >
                      Save Changes
                    </Button>
                  )}
                </>
              )}
            </View>
          </View>

          {isGroup && (
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>
                Members ({selectedChat.users.length})
              </Text>
              {isAdmin && (
                <TouchableOpacity
                  style={styles.addMemberBtn}
                  onPress={() =>
                    Alert.alert("Add Member", "Open add member modal")
                  }
                >
                  <Ionicons name="person-add" size={20} color="#007bff" />
                  <Text style={styles.addMemberText}>Add</Text>
                </TouchableOpacity>
              )}
            </View>
          )}
        </>
      }
      data={selectedChat.users}
      keyExtractor={(item) => item.id.toString()}
      renderItem={renderItem}
      contentContainerStyle={{ paddingBottom: 40 }}
    />
  );
}

const styles = StyleSheet.create({
  groupInfo: {
    alignItems: "center",
    paddingVertical: 20,
    backgroundColor: "#fff",
    margin: 10,
    borderRadius: 12,
    elevation: 2,
  },
  groupImage: { width: 90, height: 90, borderRadius: 45 },
  editOverlay: {
    position: "absolute",
    bottom: 0,
    right: 0,
    backgroundColor: "rgba(0,0,0,0.5)",
    borderRadius: 20,
    padding: 6,
  },
  groupName: { fontSize: 20, fontWeight: "bold", marginTop: 10 },
  groupNameInput: {
    fontSize: 20,
    fontWeight: "bold",
    marginTop: 10,
    borderBottomWidth: 1,
    borderColor: "#007bff",
    paddingVertical: 0,
    textAlign: "center",
  },
  groupDesc: { fontSize: 13, color: "gray", marginTop: 5 },
  editButton: {
    flexDirection: "row",
    backgroundColor: "#007bff",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginTop: 10,
    alignItems: "center",
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 15,
    paddingVertical: 8,
    backgroundColor: "#fff",
    marginTop: 10,
    borderRadius: 10,
  },
  sectionTitle: { fontSize: 14, fontWeight: "600", color: "gray" },
  addMemberBtn: { flexDirection: "row", alignItems: "center" },
  addMemberText: { color: "#007bff", fontWeight: "600", marginLeft: 5 },
  memberRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 15,
    backgroundColor: "#fff",
    marginVertical: 4,
    marginHorizontal: 10,
    borderRadius: 10,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  memberName: { fontSize: 16, fontWeight: "500" },
  memberRole: { fontSize: 12, color: "gray", marginTop: 2 },
  actionBtn: {
    backgroundColor: "#007bff",
    padding: 6,
    borderRadius: 6,
  },
});
