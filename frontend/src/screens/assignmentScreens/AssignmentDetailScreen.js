import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Linking,
  Alert,
  ScrollView,
  TextInput,
} from "react-native";
import * as DocumentPicker from "expo-document-picker";
import { Button, ActivityIndicator, Card, Divider } from "react-native-paper";
import { useSelector } from "react-redux";
import { getIp } from "../../utils/ipaddress";

export default function AssignmentDetailScreen({ route }) {
  const { assignment } = route.params;

  const { user } = useSelector((state) => state.auth);
  const backendurl = getIp();

  const [uploading, setUploading] = useState(false);
  const [fileList, setFileList] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDetails();
  }, []);

  const fetchDetails = async () => {
    try {
      const res = await fetch(
        `${backendurl}/api/assignment/${assignment.id}/submissions`,
        {
          headers: { Authorization: `Bearer ${user.token}` },
        }
      );
      const data = await res.json();
      console.log("submi----", JSON.stringify(data, null, 2));
      let redata = data.filter(
        (submission) => submission.assignmentId === assignment.id
      );
      console.log(" -----------=", redata);

      setSubmissions(redata || []);
      setComments(redata.comments || []);
    } catch (err) {
      console.error("Error fetching submissions:", err);
    } finally {
      setLoading(false);
    }
  };

  const pickFiles = async () => {
    try {
      const res = await DocumentPicker.getDocumentAsync({
        type: ["application/pdf", "image/*", "application/msword"],
        multiple: true,
      });
      if (!res.canceled) {
        console.log("====================================");
        console.log(res);
        console.log("====================================");
        setFileList((prev) => [...prev, res]);
      }
    } catch (error) {
      console.log("====================================");
      console.log(error);
      console.log("====================================");
    }
  };

  const handleSubmit = async () => {
    if (!fileList.length) return Alert.alert("Select at least one file");

    setUploading(true);
    let uploadImageurl = null;
    try {
      const formData = new FormData();
      formData.append("file", {
        uri: fileList[0].assets[0].uri,
        type: fileList[0].assets[0].mimeType || "application/octet-stream",
        name: fileList[0].assets[0].name,
      });
      formData.append("upload_preset", "edufocus_img");
      formData.append("folder", "edufocus_assign");

      const res = await fetch(
        "https://api.cloudinary.com/v1_1/soumiks/auto/upload",
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await res.json();
      console.log("Uploaded file URL:", data.secure_url);
      uploadImageurl = data.secure_url;
    } catch (error) {
      console.error("Image upload failed:", error);
    }
    console.log("====================================");
    console.log(assignment.id);
    console.log("====================================");
    try {
      const res = await fetch(`${backendurl}/api/assignment/submit`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${user.token}`,
        },
        body: JSON.stringify({
          assignmentId: assignment.id,
          fileUrl: uploadImageurl,
          fileType: "image",
          text: "",
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");

      Alert.alert("Success", "Assignment submitted successfully!");
      setFileList([]);
      fetchDetails();
    } catch (error) {
      console.error("Backend upload failed:", error);
      Alert.alert("Error", error.message);
    } finally {
      setUploading(false);
    }
  };

  const handleAddComment = async () => {
    if (!newComment.trim()) return;
    try {
      const res = await fetch(
        `${backendurl}/api/assignment/${assignment.id}/comment`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${user.token}`,
          },
          body: JSON.stringify({ content: newComment }),
        }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setComments((prev) => [...prev, data.comment]);
      setNewComment("");
    } catch (err) {
      Alert.alert("Error", err.message);
    }
  };
  useEffect(() => {
    console.log("====================================");
    console.log("assignment", assignment);
    console.log("====================================");
  }, [assignment]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }
  const getTimeLeft = (deadline) => {
    const now = new Date();
    const end = new Date(deadline);
    const diffMs = end - now;

    if (diffMs <= 0) return "⏰ Deadline passed";

    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const diffHours = Math.floor((diffMs / (1000 * 60 * 60)) % 24);
    const diffMinutes = Math.floor((diffMs / (1000 * 60)) % 60);

    if (diffDays > 0)
      return `🕒 ${diffDays} day${
        diffDays > 1 ? "s" : ""
      } and ${diffHours} hour${diffHours > 1 ? "s" : ""} left`;
    else if (diffHours > 0)
      return `🕒 ${diffHours} hour${
        diffHours > 1 ? "s" : ""
      } and ${diffMinutes} min left`;
    else return `🕒 ${diffMinutes} min left`;
  };

  return (
    <ScrollView style={styles.container}>
      <Card style={styles.card}>
        <Card.Title title={assignment.title} titleStyle={styles.title} />
        <Card.Content>
          <Text style={styles.deadline}>
            Deadline: {new Date(assignment.deadline).toLocaleString()}
          </Text>
          <Text>{getTimeLeft(assignment.deadline)}</Text>
          <Text style={styles.description}>{assignment.description}</Text>

          {assignment.attachment && (
            <TouchableOpacity
              onPress={() => Linking.openURL(assignment.attachment)}
            >
              <Text style={styles.link}>📎 View Attachment</Text>
            </TouchableOpacity>
          )}

          {assignment?.resourceLinks?.length !== 0 &&
            assignment.resourceLinks.map((link, idx) => (
              <TouchableOpacity
                onPress={() => Linking.openURL(assignment.resourceLinks)}
              >
                <Text style={styles.link}>🔗 Open Resource Link</Text>
              </TouchableOpacity>
            ))}

          {assignment.marks && (
            <Text style={styles.marked}>
              🏆 You scored: {assignment.marks}/10
            </Text>
          )}
        </Card.Content>
      </Card>

      <Divider style={{ marginVertical: 15 }} />

      <Text style={styles.sectionHeader}>Your Submissions</Text>
      {submissions.length === 0 ? (
        <Text style={styles.noData}>No submissions yet</Text>
      ) : (
        submissions?.map((sub, idx) => (
          <TouchableOpacity
            key={idx}
            onPress={() => Linking.openURL(sub.fileUrl)}
          >
            <Text style={styles.fileItem}>
              📄 {sub?.fileName} ({new Date(sub?.submittedAt).toLocaleString()})
            </Text>
          </TouchableOpacity>
        ))
      )}

      <View style={{ marginTop: 20 }}>
        <Button
          icon="upload"
          mode="outlined"
          onPress={pickFiles}
          style={styles.btn}
        >
          Add Files
        </Button>
        {fileList.map((f, i) => (
          <Text key={i} style={styles.filename}>
            {f.name}
          </Text>
        ))}

        <Button
          mode="contained"
          onPress={handleSubmit}
          loading={uploading}
          disabled={uploading}
          style={styles.submitBtn}
        >
          Submit Assignment
        </Button>
      </View>

      <Divider style={{ marginVertical: 15 }} />

      <Text style={styles.sectionHeader}>Comments & Feedback</Text>
      {comments.length === 0 ? (
        <Text style={styles.noData}>No comments yet</Text>
      ) : (
        comments.map((c, i) => (
          <View key={i} style={styles.commentBox}>
            <Text style={styles.commentAuthor}>{c.authorName}</Text>
            <Text style={styles.commentText}>{c.text}</Text>
          </View>
        ))
      )}

      <TextInput
        style={styles.input}
        placeholder="Add a comment..."
        value={newComment}
        onChangeText={setNewComment}
      />
      <Button mode="outlined" onPress={handleAddComment}>
        Post Comment
      </Button>

      <View style={{ height: 50 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fafafa", padding: 16 },
  card: { borderRadius: 14, marginBottom: 10, backgroundColor: "#fff" },
  title: { fontSize: 20, fontWeight: "700", color: "#111" },
  deadline: { color: "#ff5555", fontWeight: "600", marginTop: 5 },
  description: { marginTop: 8, color: "#333", lineHeight: 20 },
  link: {
    marginTop: 10,
    color: "#007bff",
    fontWeight: "600",
    fontSize: 15,
  },
  marked: {
    marginTop: 15,
    backgroundColor: "#e8f5e9",
    padding: 10,
    borderRadius: 8,
    color: "#2e7d32",
    fontWeight: "600",
  },
  sectionHeader: { fontWeight: "700", fontSize: 17, marginVertical: 8 },
  noData: { color: "gray", fontStyle: "italic" },
  btn: { borderColor: "#007bff", marginBottom: 8 },
  filename: { color: "#555", marginVertical: 2 },
  fileItem: {
    color: "#007bff",
    marginVertical: 4,
    textDecorationLine: "underline",
  },
  submitBtn: { marginTop: 10 },
  commentBox: {
    backgroundColor: "#f1f3f4",
    padding: 8,
    borderRadius: 8,
    marginVertical: 4,
  },
  commentAuthor: { fontWeight: "700", color: "#111" },
  commentText: { color: "#333" },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 10,
    marginVertical: 10,
    backgroundColor: "#fff",
  },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
});
