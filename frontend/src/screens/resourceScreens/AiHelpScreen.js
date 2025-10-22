import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
} from "react-native";
import axios from "axios";
import Markdown from "react-native-markdown-display";
import { getIp } from "../../utils/ipaddress";
import { Ionicons } from "@expo/vector-icons";
export default function AiHelpScreen() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const backendurl = getIp();
  const sendMessage = async () => {
    console.log("====================================");
    console.log(input);
    console.log("====================================");
    if (!input.trim()) return;

    const userMessage = { role: "user", content: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const res = await axios.post(`${backendurl}/api/aihelp/ask`, {
        question: input,
      });

      const botMessage = {
        role: "assistant",
        content: res.data.answer || "No response received.",
      };
      setMessages((prev) => [...prev, botMessage]);
    } catch (error) {
      console.error(error);
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: " Error: Unable to reach AI server." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const renderItem = ({ item }) => {
    const isUser = item.role === "user";
    return (
      <View
        style={{
          alignSelf: isUser ? "flex-end" : "flex-start",
          backgroundColor: isUser ? "#d400ffc7" : "#E9ECEF",
          marginVertical: 6,
          borderRadius: 12,
          padding: 10,
          maxWidth: "80%",
          position: "relative",
        }}
      >
        {isUser ? (
          <Text style={{ color: "#fff" }}>{item.content}</Text>
        ) : (
          <Markdown
            style={{
              body: { color: "#000" },
              code_inline: {
                backgroundColor: "#F1F3F4",
                padding: 4,
                borderRadius: 4,
                fontFamily: Platform.OS === "ios" ? "Courier" : "monospace",
              },
              code_block: {
                backgroundColor: "#F8F9FA",
                padding: 10,
                borderRadius: 8,
              },
              heading1: { fontSize: 22, fontWeight: "700" },
              heading2: { fontSize: 18, fontWeight: "600" },
            }}
          >
            {item.content}
          </Markdown>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#FFF" }}>
      <View
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 50,
          display: "flex",
          flexDirection: "row",
          backgroundColor: "#bb00ffff",
          justifyContent: "center",
          alignItems: "center",
          zIndex: 1,
        }}
      >
        <Ionicons name="sparkles-outline" size={24} color="#FFF" />
        <Text
          style={{
            color: "#FFF",
            fontSize: 20,
            fontWeight: "600",
            marginLeft: 8,
          }}
        >
          AI Assistant
        </Text>
      </View>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 60 : 40}
        style={{ flex: 1 }}
      >
        {messages.length === 0 && !loading && (
          <View
            style={{
              flex: 1,
              justifyContent: "center",
              alignItems: "center",
              paddingHorizontal: 20,
            }}
          >
            <Text style={{ fontSize: 18, color: "gray", textAlign: "center" }}>
              Welcome to the AI Assistant! I can help you with your study. Do
              you have any questions ?
            </Text>
          </View>
        )}
        <FlatList
          data={messages.slice().reverse()}
          keyExtractor={(_, index) => index.toString()}
          renderItem={renderItem}
          contentContainerStyle={{ padding: 16 }}
          inverted
        />

        {loading && (
          <ActivityIndicator
            size="large"
            color="#0078FF"
            style={{ margin: 10 }}
          />
        )}

        <View
          style={{
            flexDirection: "row",
            padding: 10,
            borderTopWidth: 1,
            borderColor: "#E5E5E5",
            backgroundColor: "#FFF",
          }}
        >
          <TextInput
            placeholder="Ask me anything about CSE..."
            value={input}
            onChangeText={setInput}
            placeholderTextColor="gray"
            style={{
              flex: 1,
              borderWidth: 1,
              borderColor: "#DDD",
              borderRadius: 25,
              paddingHorizontal: 16,
              backgroundColor: "#F9F9F9",
            }}
          />
          <TouchableOpacity
            onPress={sendMessage}
            style={{
              backgroundColor: "#d400ffc7",
              borderRadius: 25,
              paddingHorizontal: 20,
              justifyContent: "center",
              marginLeft: 8,
            }}
          >
            <Ionicons name="send-outline" size={20} color="#FFF" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
