import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  FlatList,
  Image,
  Linking,
  Button,
  Alert,
  Modal,
} from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { useVideoPlayer, VideoView } from "expo-video";

import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import axios from "axios";
import { io } from "socket.io-client";
import { getIp } from "../../utils/ipaddress";
import { useFocusEffect } from "@react-navigation/native";
import { useAudioPlayer } from "expo-audio";
import * as DocumentPicker from "expo-document-picker";
import ChatAudio from "../../components/ChatAudio";
function ChatVideo({ uri }) {
  const player = useVideoPlayer(uri, (player) => {
    player.play();
  });

  return (
    <VideoView
      style={{ width: 180, height: 180, borderRadius: 12 }}
      player={player}
      allowsFullscreen
      allowsPictureInPicture
    />
  );
}

var socket, selectedChatCompare;
export default function ChatScreen({ navigation }) {
  const backendurl = getIp();
  const [selectedFile, setSelectedFile] = useState(null);

  const dispatch = useDispatch();
  const { selectedChat } = useSelector((state) => state.chat);
  const [userInput, setUserInput] = useState("");
  const [messages, setMessages] = useState([]);
  const [socketConnected, setsocketConnected] = useState(false);
  const [typing, setTyping] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [userCount, setuserCount] = useState(0);
  const [menuVisible, setMenuVisible] = useState(false);

  const { user } = useSelector((state) => state.auth);

  const scrollViewRef = useRef();
  let typingTimeout;
  const handleLeave = async () => {
    try {
      const response = await fetch(`${backendurl}/api/chat/group/leave`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${user.token}`,
        },
        body: JSON.stringify({
          chatId: selectedChat.id,
        }),
      });

      const data = await response.json();
      console.log("✅ Member removed:", data);
    } catch (error) {
      console.error("Error removing member:", error);
    }
  };
  const handleGroupInfo = () => {
    navigation.navigate("GroupInfo");
    setMenuVisible(false);
  };
  const handleCommandTemplate = (type) => {
    switch (type) {
      case "#todo":
        setUserInput("#todo#<title>#<description>#<priority>#<time>");
        break;

      case "#resource":
        setUserInput("#resource#<folder/subfolder>#<description>");
        break;

      case "#homework":
        setUserInput("#todo#homework#<topic>#<priority>#<deadline>");
        break;

      case "#schedule":
        setUserInput(
          "#schedule#<class name>#<cancel/confirm>#<today/tomorrow>"
        );
        break;

      default:
        break;
    }
  };

  const handleInput = (value) => {
    setUserInput(value);

    if (!socketConnected) return;

    if (!typing) {
      setTyping(true);
      socket.emit("typing", selectedChat.id);
    }

    if (typingTimeout) clearTimeout(typingTimeout);
    // debounce---now that's some cool stuff
    typingTimeout = setTimeout(() => {
      socket.emit("stop typing", selectedChat.id);
      setTyping(false);
    }, 3000);
  };
  const pattern = /#todo#homework#(.*)/i;
  const sendMessage = async () => {
    socket.emit("stop typing", selectedChat.id);
    if (!userInput) return;
    try {
      const response = await axios.post(
        `${backendurl}/api/message/`,
        {
          content: userInput,
          chatId: selectedChat.id,
        },
        {
          headers: {
            Authorization: `Bearer ${user.token}`,
          },
        }
      );
      console.log(response.data);
      setMessages([...messages, response.data]);
      socket.emit("new message", response.data);
      setUserInput("");
    } catch (error) {
      console.error("Error sending message to db:", error);
    }
  };
  async function sendFile() {
    if (!selectedFile) return;

    // const data = new FormData();
    // data.append("file", {
    //   uri: selectedFile.uri,
    //   name: selectedFile.name,
    //   type: selectedFile.mimeType,
    // });
    // data.append("chatId", selectedChat.id);

    const formData = new FormData();
    formData.append("file", {
      uri: selectedFile.uri,
      type: selectedFile.mimeType || "application/octet-stream",
      name: selectedFile.name,
    });
    formData.append("upload_preset", "edufocus_img");

    // Use the raw endpoint for non-images

    const res = await fetch(
      "https://api.cloudinary.com/v1_1/soumiks/auto/upload",
      {
        method: "POST",
        body: formData,
      }
    );

    const resp = await res.json();
    console.log("====================================");
    console.log(resp);
    console.log("====================================");
    const uploadImageurl = resp.secure_url;
    const data = new FormData();
    data.append("fileUrl", uploadImageurl);
    data.append("fileType", selectedFile.mimeType);
    data.append("fileName", selectedFile.name);
    data.append("fileSize", selectedFile.size);

    data.append("chatId", selectedChat.id);
    data.append("content", userInput);

    const response = await fetch(`${backendurl}/api/message/file`, {
      method: "POST",
      headers: { Authorization: `Bearer ${user.token}` },
      body: data,
    });

    const message = await response.json();
    setMessages([...messages, message]);
    socket.emit("new message", message);
    console.log("====================================");
    console.log(messages);
    console.log("====================================");
    setUserInput("");
    setSelectedFile(null);
  }

  const fetchMessages = async () => {
    try {
      const response = await axios.get(
        `${backendurl}/api/message/${selectedChat.id}`,
        {
          headers: {
            Authorization: `Bearer ${user.token}`,
          },
        }
      );
      setMessages(response.data);
      socket.emit("join chat", selectedChat.id);
    } catch (error) {
      console.error("Error fetching message:", error);
    }
  };

  async function handleSendFile() {
    try {
      const result = await DocumentPicker.getDocumentAsync({ type: "*/*" });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const file = result.assets[0];
        setSelectedFile(file);
      }
    } catch (error) {
      console.error("Error selecting file:", error);
    }
  }

  useEffect(() => {
    socket = io(backendurl);
    socket.emit("setup", user);
    socket.on("connected", () => setsocketConnected(true));
    socket.on("typing", () => setIsTyping(true));
    socket.on("stop typing", () => setIsTyping(false));
    console.log(user);
  }, []);

  useEffect(() => {
    fetchMessages();
    selectedChatCompare = selectedChat;
  }, [selectedChat]);
  useEffect(() => {
    const messageHandler = (newMessageRecived) => {
      setMessages((prev) => [...prev, newMessageRecived]);
    };

    socket.on("message recieved", messageHandler);

    return () => {
      socket.off("message recieved", messageHandler);
    };
  }, []);

  useFocusEffect(
    useCallback(() => {
      console.log(selectedChat);
      socket.on("user joined", ({ userCount }) => {
        console.log(`Total users: ${userCount}`);
        setuserCount(userCount);
      });
      socket.on("joined confirmation", ({ userCount }) => {
        console.log(`You joined. Total users: ${userCount}`);
        setuserCount(userCount);
      });
      return () => {
        socket.emit("leave room", selectedChat.id);
        console.log("leaving chat room", selectedChat.name);
      };
    }, [selectedChat])
  );
  const videoPlayer = useVideoPlayer(selectedFile?.uri, (player) =>
    player.pause()
  );
  const [searchClicked, setsearchClicked] = useState(false);
  const [searchText, setsearchText] = useState("");
  useEffect(() => {
    if (searchText === "") {
      fetchMessages();
    } else {
      const filtered = messages.filter((m) =>
        m.content.toLowerCase().includes(searchText.toLowerCase())
      );
      setMessages(filtered);
    }
  }, [searchText]);
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.navigate("GroupInfo")}>
          <Text style={styles.headerTitle}>
            {selectedChat.isGroupChat
              ? selectedChat.name
              : selectedChat.users.map((u) => {
                  if (u.id !== user.id) return u.name;
                })}
          </Text>
          <Text style={styles.headerSub}>
            {selectedChat.isGroupChat
              ? isTyping
                ? "typing..."
                : ` ${userCount} online `
              : isTyping
              ? "typing..."
              : userCount > 1
              ? "online"
              : "offline"}
          </Text>
        </TouchableOpacity>
        <View style={styles.headerIcons}>
          <TouchableOpacity
            style={styles.actionBtn}
            onPress={() => navigation.navigate("Assignment")}
          >
            <Ionicons
              name={"document-text-outline"}
              size={22}
              color="#007bff"
            />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionBtn}
            onPress={() => {
              setsearchClicked(!searchClicked);
              setsearchText("");
              const copyMessages = [...messages];
              if (searchText === "") {
                const filtered = copyMessages.filter((m) =>
                  m.content.toLowerCase().includes(searchText.toLowerCase())
                );
                setMessages(filtered);
              } else {
                setMessages(messages);
              }
            }}
          >
            <Ionicons name="search-outline" size={22} style={styles.icon} />
          </TouchableOpacity>
          <View style={styles.manueContainer}>
            <TouchableOpacity onPress={() => setMenuVisible(true)}>
              <Ionicons
                name="ellipsis-vertical"
                size={22}
                color="#151515ff"
                style={styles.icon}
              />
            </TouchableOpacity>

            <Modal
              transparent
              animationType="fade"
              visible={menuVisible}
              onRequestClose={() => setMenuVisible(false)}
            >
              <TouchableOpacity
                style={styles.overlay}
                activeOpacity={1}
                onPressOut={() => setMenuVisible(false)}
              >
                <View style={styles.menu}>
                  <TouchableOpacity
                    style={styles.menuItem}
                    onPress={handleGroupInfo}
                  >
                    <Text style={styles.menuText}>Group Info</Text>
                  </TouchableOpacity>
                  <View style={styles.divider} />
                  <TouchableOpacity
                    style={styles.menuItem}
                    onPress={() => {
                      Alert.alert(
                        "Leave Group",
                        "Are you sure you want to leave this group?",
                        [
                          {
                            text: "Cancel",
                            style: "cancel",
                            onPress: () => {
                              return;
                            },
                          },
                          {
                            text: "Leave",
                            style: "destructive",
                            onPress: handleLeave,
                          },
                        ],
                        { cancelable: true }
                      );
                    }}
                  >
                    <Text style={[styles.menuText, styles.leaveText]}>
                      Leave
                    </Text>
                  </TouchableOpacity>
                </View>
              </TouchableOpacity>
            </Modal>
          </View>
        </View>
      </View>
      {searchClicked && (
        <View style={styles.actionsRow}>
          <TextInput
            placeholder="search messages..."
            placeholderTextColor="#999"
            style={{
              borderWidth: 1,
              borderColor: "#DDD",
              borderRadius: 25,
              padding: 10,
              flex: 1,
              outlineWidth: 1,
              marginHorizontal: 36,
              backgroundColor: "#F9F9F9",
            }}
            value={searchText}
            onChangeText={(v) => {
              setsearchText(v);
            }}
          />
        </View>
      )}
      <KeyboardAvoidingView
        style={{ flex: 1, borderTopWidth: 1, borderColor: "#eee" }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 60 : 40}
      >
        {messages && (
          <FlatList
            data={messages.slice().reverse()}
            renderItem={({ item }) => {
              const isCurrentUser = item.sender?.id === user?.id;
              const isCommand = pattern.test(item.content);

              return (
                <View
                  key={item?.id}
                  style={[
                    styles.messageCard,
                    isCurrentUser ? styles.myMessage : styles.otherMessage,
                  ]}
                >
                  {!isCurrentUser && (
                    <Text style={styles.messageSender}>{item.sender.name}</Text>
                  )}
                  {item.fileUrl && (
                    <View style={styles.fileCard}>
                      {item.fileType?.startsWith("image") && (
                        <Image
                          source={{ uri: `${item.fileUrl}` }}
                          style={{ width: 180, height: 180, borderRadius: 12 }}
                        />
                      )}
                      {item.fileType?.startsWith("video") && (
                        <View>
                          <Text> {item?.fileName} </Text>
                          <ChatVideo uri={item.fileUrl} />
                        </View>
                      )}

                      {item.fileType?.startsWith("audio") && (
                        <View>
                          <Text> {item?.fileName} </Text>
                          <ChatAudio fileUrl={item.fileUrl} />
                        </View>
                      )}
                      {item.fileType?.startsWith("application") && (
                        <TouchableOpacity
                          onPress={() => Linking.openURL(item.fileUrl)}
                        >
                          <Text>{item.fileName}</Text>
                          <Text>{Math.round(item.fileSize / 1024)} KB</Text>
                        </TouchableOpacity>
                      )}
                    </View>
                  )}
                  <Text
                    style={{
                      ...styles.messageText,
                      color: isCommand ? "blue" : "black",
                    }}
                  >
                    {item.content}
                  </Text>
                  <Text style={styles.messageTime}>
                    {new Date(item.createdAt).toLocaleTimeString()}
                  </Text>
                </View>
              );
            }}
            keyExtractor={(item) => item?.id}
            inverted={true}
          />
        )}
        {selectedFile && (
          <View style={styles.filePreview}>
            {selectedFile.mimeType.startsWith("image") && (
              <Image
                source={{ uri: selectedFile.uri }}
                style={{ width: 80, height: 80, borderRadius: 8 }}
              />
            )}

            {selectedFile.mimeType.startsWith("video") && (
              <VideoView
                style={{ width: 80, height: 80, borderRadius: 8 }}
                player={videoPlayer}
                allowsFullscreen
                allowsPictureInPicture
                contentFit="cover"
              />
            )}
            {selectedFile.mimeType.startsWith("audio") && (
              <View style={styles.audioPreview}>
                <Ionicons name="musical-notes" size={40} color="#555" />
                <Text numberOfLines={1}>{selectedFile.name}</Text>
              </View>
            )}

            {selectedFile.mimeType.startsWith("application") && (
              <View style={styles.docPreview}>
                <MaterialIcons name="description" size={40} color="#555" />
                <Text numberOfLines={1}>{selectedFile.name}</Text>
                <Text>{Math.round(selectedFile.size / 1024)} KB</Text>
              </View>
            )}

            <TouchableOpacity onPress={() => setSelectedFile(null)}>
              <Ionicons name="close-circle" size={22} color="red" />
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.inputBar}>
          {selectedChat.users.map((u, i) => {
            if (u.id === user.id && u.role === "admin") return true;
          })[0] && (
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.commandRow}>
                <TouchableOpacity
                  style={styles.commandBtn}
                  onPress={() => handleCommandTemplate("#todo")}
                >
                  <Text style={styles.commandText}>#todo</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.commandBtn}
                  onPress={() => handleCommandTemplate("#resource")}
                >
                  <Text style={styles.commandText}>#resource</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.commandBtn}
                  onPress={() => handleCommandTemplate("#homework")}
                >
                  <Text style={styles.commandText}>#homework</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.commandBtn}
                  onPress={() => handleCommandTemplate("#schedule")}
                >
                  <Text style={styles.commandText}>#schedule</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          )}

          <View style={styles.inputRow}>
            <TouchableOpacity onPress={handleSendFile}>
              <Ionicons name="link" size={22} color="#007bff" />
            </TouchableOpacity>

            <TextInput
              placeholder="Type a message or use /commands..."
              style={styles.input}
              value={userInput}
              onChangeText={handleInput}
            />

            <TouchableOpacity
              disabled={
                selectedChat.users.map((u, i) => {
                  if (u.id === user.id && !u.active) return true;
                })[0]
              }
              onPress={selectedFile ? sendFile : sendMessage}
            >
              <Ionicons name="send" size={22} color="#007bff" />
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", paddingTop: 10 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 15,
    paddingBottom: 10,
  },
  manueContainer: {
    position: "relative",
  },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.1)",
    justifyContent: "flex-start",
    alignItems: "flex-end",
  },
  menu: {
    marginTop: 50,
    marginRight: 10,
    backgroundColor: "#fff",
    borderRadius: 8,
    paddingVertical: 6,
    width: 140,
    elevation: 5,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  menuItem: {
    paddingVertical: 10,
    paddingHorizontal: 15,
  },
  menuText: {
    fontSize: 16,
    color: "#333",
  },
  leaveText: {
    color: "red",
    fontWeight: "600",
  },
  divider: {
    height: 1,
    backgroundColor: "#eee",
    marginVertical: 3,
  },

  headerTitle: { fontSize: 18, fontWeight: "bold" },
  headerSub: { fontSize: 12, color: "gray" },
  headerIcons: { flexDirection: "row" },
  icon: { marginRight: 12 },

  actionsRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderColor: "#eee",
  },
  actionBtn: { alignItems: "center", marginHorizontal: 8 },
  actionText: { marginTop: 5, fontSize: 12 },

  messages: { flex: 1, padding: 15 },
  messageCard: {
    backgroundColor: "#f9f9f9",
    padding: 12,
    paddingBottom: 2,
    borderRadius: 10,
    marginBottom: 12,
  },
  announcementCard: { backgroundColor: "#eaf3ff" },
  messageSender: { fontWeight: "bold", marginBottom: 4 },
  senderRole: { fontSize: 12, color: "gray" },
  messageText: { fontSize: 14, marginBottom: 6 },
  messageTime: { fontSize: 11, color: "gray", marginTop: 3 },

  assignmentBox: {
    backgroundColor: "#fff",
    padding: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#ddd",
    marginTop: 6,
  },
  assignmentText: { fontSize: 12 },
  assignmentLink: { color: "#007bff", fontSize: 12, marginTop: 4 },

  inputBar: {
    borderTopWidth: 1,
    borderColor: "#eee",
    padding: 8,
    marginTop: 5,
  },
  commandRow: { flexDirection: "row", marginBottom: 8 },
  commandBtn: {
    backgroundColor: "#f0f0f0",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 15,
    marginRight: 8,
  },
  commandText: { fontSize: 12, color: "gray" },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fafafa",
    borderRadius: 20,
    paddingHorizontal: 12,
  },
  myMessage: {
    alignSelf: "flex-end",
    backgroundColor: "#d1fcd3",
    borderTopRightRadius: 0,
  },

  otherMessage: {
    alignSelf: "flex-start",
    backgroundColor: "#f0f0f0",
  },
  input: { flex: 1, paddingVertical: 6, fontSize: 14 },

  bottomNav: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingVertical: 8,
    borderTopWidth: 1,
    borderColor: "#eee",
  },
  navBtn: { alignItems: "center" },
  navText: { fontSize: 12, marginTop: 4 },
  audioFile: { flexDirection: "row", alignItems: "center", gap: 10 },
});
