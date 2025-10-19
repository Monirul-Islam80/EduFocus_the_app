import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { useSelector } from "react-redux";
import { getIp } from "../../utils/ipaddress";
import { Ionicons } from "@expo/vector-icons";

export default function AssignmentsListScreen({ navigation }) {
  const { selectedChat } = useSelector((state) => state.chat);
  const { user } = useSelector((state) => state.auth);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const backendurl = getIp();

  useEffect(() => {
    const fetchAssignments = async () => {
      try {
        const res = await fetch(
          `${backendurl}/api/assignment/${selectedChat.id}`,
          {
            headers: {
              Authorization: `Bearer ${user.token}`,
            },
          }
        );
        const data = await res.json();
        setAssignments(data);
      } catch (err) {
        console.error("Error fetching assignments:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchAssignments();
  }, [selectedChat]);

  const renderAssignment = ({ item }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() =>
        navigation.navigate("AssignmentDetail", { assignment: item })
      }
    >
      <View style={styles.header}>
        <Text style={styles.title}>{item.title}</Text>
        <Ionicons name="chevron-forward" size={20} color="#999" />
      </View>
      <Text style={styles.deadline}>
        Due: {new Date(item.deadline).toLocaleDateString()}
      </Text>
      {item.marks && (
        <View style={styles.marksBox}>
          <Text style={styles.marksText}>Marked: {item.marks}/100</Text>
        </View>
      )}
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#007bff" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Assignments</Text>
      {assignments.length === 0 ? (
        <Text style={styles.emptyText}>No assignments found.</Text>
      ) : (
        <FlatList
          data={assignments}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderAssignment}
          contentContainerStyle={{ paddingBottom: 30 }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f7f9fc", padding: 16 },
  heading: { fontSize: 22, fontWeight: "700", color: "#333", marginBottom: 12 },
  card: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 12,
    marginBottom: 10,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  title: { fontSize: 16, fontWeight: "600", color: "#222" },
  deadline: { marginTop: 4, color: "gray", fontSize: 13 },
  marksBox: {
    marginTop: 6,
    backgroundColor: "#e8f5e9",
    padding: 6,
    borderRadius: 6,
    alignSelf: "flex-start",
  },
  marksText: { color: "#2e7d32", fontWeight: "600" },
  loader: { flex: 1, justifyContent: "center", alignItems: "center" },
  emptyText: { textAlign: "center", color: "gray", marginTop: 20 },
});
