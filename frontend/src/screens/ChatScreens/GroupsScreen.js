import React, { useEffect, useState } from "react";
import axios from "axios";
import { io } from "socket.io-client";
import { useDispatch, useSelector } from "react-redux";
import {
  View,
  Text,
  FlatList,
  TextInput,
  StyleSheet,
  Image,
  TouchableOpacity,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import default_group_avatar from "../../../assets/default-group-avatar.png";
import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import {
  Menu,
  Provider,
  Divider,
  Modal,
  Portal,
  Button,
  Switch,
  IconButton,
} from "react-native-paper";
import { setSelectedChat } from "../../store/slices/chatSlice";
import { getIp } from "../../utils/ipaddress";
import GroupMemberInput from "../../components/GroupMemberInput";
import * as ImagePicker from "expo-image-picker";
// todo: first complete the course screen and then come back to this
// fix eas problem
// make the website

const API_URL = getIp();
var socket;
export default function GroupsScreen({ navigation }) {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const [groups, setGroups] = useState([]);
  const [visible, setVisible] = useState(false);
  const [contactModal, setContactModal] = useState(false);
  const [groupModal, setGroupModal] = useState(false);
  const [contactEmail, setContactEmail] = useState("");
  const [groupName, setGroupName] = useState("");
  const [searchText, SetsearchText] = useState("");
  const [newMessage, setNewMessage] = useState(null);
  const openMenu = () => setVisible(true);
  const closeMenu = () => setVisible(false);
  const [groupMembers, setGroupMembers] = useState([""]);
  const [groupRoles, setGroupRoles] = useState(["Member"]);
  const [groupImage, setGroupImage] = useState(null);
  const [uploading, setUploading] = useState(false);
  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images", "videos"],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });

    console.log(result);

    if (!result.canceled) {
      setGroupImage(result.assets[0].uri);
    }
  };
  const postAvatar = async () => {
    if (
      groupImage.endsWith(".jpg") &&
      groupImage.endsWith(".jpeg") &&
      groupImage.endsWith(".png") &&
      groupImage.startsWith("data:image/jpeg") &&
      groupImage.startsWith("data:image/png")
    ) {
      Alert.alert(
        "Error",
        "Invalid image format. Please upload a JPEG or PNG image."
      );
      console.log("====================================");
      console.log("Invalid image format:", groupImage);
      console.log("====================================");
      return null;
    }

    const formData = new FormData();
    const filename = groupImage.split("/").pop();
    const match = /\.(\w+)$/.exec(filename);
    const type = match ? `image/${match[1]}` : `image`;

    formData.append("file", { uri: groupImage, name: filename, type });
    formData.append("upload_preset", "edufocus_img");
    console.log("====================================");
    console.log(formData);
    console.log("====================================");
    try {
      const response = await fetch(
        "https://api.cloudinary.com/v1_1/soumiks/image/upload",
        { method: "POST", body: formData }
      );
      const data = await response.json();
      console.log("========================cloudinary============");
      console.log(data);
      console.log("====================================");
      return data.secure_url || null;
    } catch (error) {
      console.error("Error uploading image:", error);
      return null;
    }
  };
  const fetchGroups = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/chat/chatList`, {
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      });
      console.log("Fetched groups:", JSON.stringify(response.data, null, 2));

      setGroups(response.data);
    } catch (error) {
      console.error("Error fetching groups:", error);
    }
  };

  const handleAddContact = async () => {
    if (!contactEmail.trim()) return;

    console.log("Adding contact:", contactEmail);
    try {
      const newUser = await axios.get(
        `${API_URL}/api/chat?search=${contactEmail}`,
        {
          headers: {
            Authorization: `Bearer ${user.token}`,
          },
        }
      );

      if (!newUser || newUser.data.length === 0) {
        Alert.alert("Wrong Email", "No user exist with that email");
        return;
      }
      const response = await axios.post(
        `${API_URL}/api/chat/`,
        { userId: newUser.data[0].id },
        {
          headers: {
            Authorization: `Bearer ${user.token}`,
          },
        }
      );
      console.log("Contact added:", response.data);
      fetchGroups();
      setContactEmail("");
      setContactModal(false);
    } catch (error) {
      console.error("Error adding contact:", error);
    }
    setContactEmail("");
    setContactModal(false);
  };

  const handleCreateGroup = async () => {
    if (!groupName.trim()) return;
    console.log("Creating group:", groupName, "Members:", groupMembers);

    const validUsersIds = [];
    const envalidEmails = [];
    try {
      var groupAvatarUrl = "";
      if (groupImage) {
        groupAvatarUrl = await postAvatar();
        console.log("Avatar upload response:", groupAvatarUrl);
      }

      for (let i = 0; i < groupMembers.length; i++) {
        const email = groupMembers[i];

        if (email.trim()) {
          const newUser = await axios.get(
            `${API_URL}/api/chat?search=${email.trim()}`,
            {
              headers: {
                Authorization: `Bearer ${user.token}`,
              },
            }
          );
          if (newUser && newUser.data.length > 0) {
            validUsersIds.push({
              id: newUser.data[0].id,
              role: groupRoles[i] || "Member",
            });
          } else {
            envalidEmails.push(email.trim());
          }
        }
      }

      const response = await axios.post(
        `${API_URL}/api/chat/group`,
        { name: groupName, users: validUsersIds, avatar: groupAvatarUrl },

        {
          headers: {
            Authorization: `Bearer ${user.token}`,
          },
        }
      );
      console.log("Contact added:", response.data);
      fetchGroups();
      if (response.status === 201) {
        Alert.alert(
          "Group Created",
          envalidEmails.length > 0
            ? `These emails are invalid: ${envalidEmails.join("\n")}`
            : "Group created successfully"
        );
      }
    } catch (error) {
      console.error("Error adding Group:", error);
    }
    setGroupName("");
    setGroupMembers([""]);
    setGroupModal(false);
  };
  useEffect(() => {
    socket = io(API_URL);
    socket.emit("setup", user);

    socket.on("connected", () => console.log("Socket connected"));

    socket.on("message recieved", (newMessage) => {
      console.log("New message received:", newMessage);
      fetchGroups();
    });

    socket.on("new message notification", (newMessage) => {
      console.log("New message notification:", newMessage);
      fetchGroups();
    });

    return () => {
      socket.off("message recieved");
      socket.off("new message notification");
    };
  }, [user]);

  useEffect(() => {
    socket.on("new message notification", (message) => {
      // setNewMessage(message);
    });

    return () => {
      socket.off("new message notification");
    };
  }, [setSelectedChat]);
  useEffect(() => {
    fetchGroups();
  }, []);
  const renderChatItem = ({ item }) => (
    <TouchableOpacity
      style={styles.chatItem}
      onPress={() => {
        dispatch(setSelectedChat(item));
        navigation.navigate("ChatScreen");
      }}
    >
      {(item.isGroupChat && item.avatar) ||
      (!item.isGroupChat && item.users.find((u) => u.id !== user.id).avatar) ? (
        <Image
          source={{
            uri: item.isGroupChat
              ? item.avatar
              : item.users.find((u) => u.id !== user.id).avatar,
          }}
          style={styles.avatar}
        />
      ) : (
        <View style={styles.groupAvatar}>
          <Text style={styles.groupInitial}>
            {item.isGroupChat
              ? item.name[0]
              : item.users.map((u) => {
                  if (u.id !== user.id) return u.name[0];
                })}
          </Text>
        </View>
      )}
      <View style={styles.chatContent}>
        <View style={styles.chatHeader}>
          {item.isGroupChat ? (
            <Text style={styles.name}>{item.name}</Text>
          ) : (
            <Text style={styles.name}>
              {item?.users?.find((u) => u.id !== user.id).name}
            </Text>
          )}
          <Text style={styles.time}>
            {item.time ? new Date(item.time).toLocaleString() : ""}
          </Text>
        </View>

        <Text style={styles.message} numberOfLines={1}>
          {typeof item.message === "string"
            ? item.message
            : item.message?.content || "No messages yet"}
        </Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <Provider>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Chat</Text>
          <Text>{newMessage} </Text>
          <Menu
            visible={visible}
            onDismiss={closeMenu}
            anchor={
              <MaterialIcons
                name="add"
                size={26}
                color="black"
                onPress={openMenu}
                style={{ padding: 5 }}
              />
            }
          >
            <Menu.Item
              onPress={() => {
                closeMenu();
                setContactModal(true);
              }}
              title="Add Contact"
            />
            <Divider />
            <Menu.Item
              onPress={() => {
                closeMenu();
                setGroupModal(true);
              }}
              title="Create Group"
            />
          </Menu>
        </View>
        <Portal>
          <Modal
            visible={contactModal}
            onDismiss={() => setContactModal(false)}
            contentContainerStyle={styles.modal}
          >
            <Text style={styles.modalTitle}>Add Contact</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter email"
              value={contactEmail}
              onChangeText={setContactEmail}
              numberOfLines={1}
              autoCorrect={false}
              keyboardType="email-address"
            />
            <Button mode="contained" onPress={handleAddContact}>
              Add
            </Button>
          </Modal>
        </Portal>
        <Portal>
          <Modal
            visible={groupModal}
            onDismiss={() => setGroupModal(false)}
            contentContainerStyle={styles.modal}
          >
            <ScrollView
              style={{ maxHeight: 500 }}
              showsVerticalScrollIndicator={false}
            >
              <Text style={styles.modalTitle}>Create Group</Text>
              <View style={{ marginVertical: 10, alignItems: "center" }}>
                <Image
                  source={
                    groupImage ? { uri: groupImage } : default_group_avatar
                  }
                  style={styles.pickAvatar}
                />
                <View style={styles.avatarOptions}>
                  <TouchableOpacity
                    style={styles.optionBtn}
                    onPress={pickImage}
                  >
                    <Text style={styles.optionText}>Pick from Gallery</Text>
                  </TouchableOpacity>
                </View>
              </View>

              <TextInput
                style={styles.input}
                placeholder="Group name"
                value={groupName}
                onChangeText={setGroupName}
              />
              <Text style={{ fontWeight: "bold", marginTop: 10 }}>
                Add Members
              </Text>
              {groupMembers.map((email, idx) => (
                <GroupMemberInput
                  key={idx}
                  idx={idx}
                  email={email}
                  groupMembers={groupMembers}
                  setGroupMembers={setGroupMembers}
                  groupRoles={groupRoles}
                  setGroupRoles={setGroupRoles}
                />
              ))}
              <Button onPress={() => setGroupMembers([...groupMembers, ""])}>
                + Add More
              </Button>
              <Button mode="contained" onPress={handleCreateGroup}>
                Create
              </Button>
            </ScrollView>
          </Modal>
        </Portal>
        <View style={styles.searchContainer}>
          <Ionicons
            name="search"
            size={18}
            color="gray"
            style={{ marginRight: 8 }}
          />
          <TextInput
            placeholder="Search chat..."
            style={styles.searchInput}
            value={searchText}
            onChangeText={SetsearchText}
          />
        </View>
        <FlatList
          data={groups}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderChatItem}
          ListHeaderComponent={
            <Text style={styles.sectionTitle}>ALL CHATS</Text>
          }
        />
      </View>
    </Provider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    paddingHorizontal: 15,
    paddingTop: 5,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  headerTitle: { fontSize: 22, fontWeight: "bold" },
  searchContainer: {
    flexDirection: "row",
    backgroundColor: "#f0f0f0",
    padding: 10,
    borderRadius: 12,
    alignItems: "center",
    marginBottom: 15,
  },
  searchInput: { flex: 1, fontSize: 14 },
  sectionTitle: {
    fontSize: 13,
    fontWeight: "bold",
    color: "gray",
    marginVertical: 10,
  },
  chatItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 0.5,
    borderBottomColor: "#ddd",
  },
  avatar: { width: 46, height: 46, borderRadius: 23, marginRight: 12 },
  pickAvatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignSelf: "center",
    marginBottom: 15,
    borderWidth: 2,
    borderColor: "#7bbdbdff",
  },

  avatarOptions: {
    flexDirection: "row",
    justifyContent: "center",
    marginBottom: 20,
    gap: 10,
  },

  optionBtn: {
    backgroundColor: "#f0f0f0",
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 8,
    marginHorizontal: 5,
  },
  optionText: { fontSize: 14, color: "#333" },

  groupAvatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    marginRight: 12,
    backgroundColor: "#d9f2e6",
    justifyContent: "center",
    alignItems: "center",
  },
  groupInitial: { fontSize: 18, fontWeight: "bold", color: "#0a8f6d" },
  chatContent: { flex: 1 },
  chatHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 3,
  },
  name: { fontWeight: "bold", fontSize: 15 },
  time: { fontSize: 12, color: "gray" },
  message: { fontSize: 13, color: "gray" },
  modal: {
    backgroundColor: "white",
    padding: 20,
    margin: 20,
    borderRadius: 10,
  },
  modalTitle: { fontSize: 18, fontWeight: "bold", marginBottom: 10 },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 10,
  },
});
