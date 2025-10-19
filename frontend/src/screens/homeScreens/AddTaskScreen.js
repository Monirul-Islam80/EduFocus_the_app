import React, { useState, useEffect } from "react";
import {
  View,
  ScrollView,
  Text,
  Switch,
  Platform,
  Pressable,
} from "react-native";
import { TextInput, Button, Menu } from "react-native-paper";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useSelector } from "react-redux";
import axios from "axios";

import { getIp } from "../../utils/ipaddress";
import { saveJSON, loadJSON } from "../../utils/storage";
import { scheduleNotification } from "../../utils/NotificationService";
const TASKS_KEY = "TASKS_V1";

export default function AddTaskScreen({ navigation, route }) {
  const onSaveCallback = route.params?.onSave;
  const backendurl = getIp();
  const { user } = useSelector((state) => state.auth);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [priorityMenuVisible, setPriorityMenuVisible] = useState(false);
  const [repeatMenuVisible, setRepeatMenuVisible] = useState(false);
  const [useDate, setUseDate] = useState(false);
  const [dateTime, setDateTime] = useState(new Date());
  const [showPicker, setShowPicker] = useState(false);
  const [mode, setMode] = useState("date");

  const [reminder, setReminder] = useState(false);
  const [repeat, setRepeat] = useState("none"); // none | daily | weekly
  const [saving, setSaving] = useState(false);
  const [tasks, setTasks] = useState([]);

  useEffect(() => {
    (async () => {
      const stored = await loadJSON(TASKS_KEY, []);
      setTasks(stored || []);
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      tomorrow.setHours(0, 0, 0, 0);
      setDateTime(tomorrow);
    })();
  }, []);

  const onChangePicker = (event, value) => {
    if (Platform.OS === "android") setShowPicker(false);
    if (!value) return;
    const newDt = new Date(dateTime);
    if (mode === "date") {
      newDt.setFullYear(value.getFullYear(), value.getMonth(), value.getDate());
    } else {
      newDt.setHours(value.getHours(), value.getMinutes(), 0, 0);
    }
    setDateTime(newDt);
  };

  const openPicker = (pickMode) => {
    setMode(pickMode);
    setShowPicker(true);
  };

  const saveTask = async () => {
    if (!title.trim()) return;
    setSaving(true);

    let notifId = null;

    if (reminder && useDate) {
      try {
        notifId = await scheduleNotification({
          title: "Reminder: " + title,
          body: description || "Task reminder",
          date: dateTime,
          repeat,
        });
      } catch (e) {
        console.warn("Failed to schedule notification:", e);
      }
    }

    const newTask = {
      title: title.trim(),
      description: description.trim(),
      priority,
      selectedTime: useDate ? dateTime.toISOString() : null,
      reminderId: notifId,
      repeat,
      completed: false,
      createdAt: new Date().toISOString(),
      createdById: user.id,
    };

    try {
      const response = await axios.post(
        `${backendurl}/api/user/todos`,
        newTask,
        {
          headers: { Authorization: `Bearer ${user.token}` },
        }
      );

      if (response.status !== 201) throw new Error("Failed to add todo");

      console.log("Todo added:", response.data);

      const updated = [newTask, ...(tasks || [])];
      await saveJSON(TASKS_KEY, updated);

      if (typeof onSaveCallback === "function") onSaveCallback(newTask);

      navigation.navigate("Tasks", { refresh: true });
    } catch (error) {
      console.error("Error adding todo:", error);
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView
      style={{
        flex: 1,
        backgroundColor: "#f8f9fb",
        paddingHorizontal: 20,
        paddingTop: 25,
      }}
    >
      <Text
        style={{
          fontSize: 22,
          fontWeight: "700",
          marginBottom: 20,
          textAlign: "center",
          color: "#333",
        }}
      >
        Add New Task
      </Text>

      <TextInput
        label="Title"
        value={title}
        onChangeText={setTitle}
        mode="outlined"
        style={{ marginBottom: 15, backgroundColor: "#fff" }}
      />

      <TextInput
        label="Description"
        value={description}
        onChangeText={setDescription}
        mode="outlined"
        multiline
        numberOfLines={3}
        style={{ marginBottom: 15, backgroundColor: "#fff" }}
      />

      <Menu
        visible={priorityMenuVisible}
        onDismiss={() => setPriorityMenuVisible(false)}
        anchor={
          <Button
            mode="outlined"
            onPress={() => setPriorityMenuVisible(true)}
            style={{ marginBottom: 15, backgroundColor: "#fff" }}
          >
            Priority: {priority}
          </Button>
        }
      >
        {["High", "Medium", "Low"].map((lvl) => (
          <Menu.Item
            key={lvl}
            onPress={() => {
              setPriority(lvl);
              setPriorityMenuVisible(false);
            }}
            title={lvl}
          />
        ))}
      </Menu>

      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          marginVertical: 10,
        }}
      >
        <Text>Use Date & Time</Text>
        <Switch value={useDate} onValueChange={setUseDate} />
      </View>

      {useDate && (
        <>
          <Pressable onPress={() => openPicker("date")}>
            <Text style={{ paddingVertical: 10 }}>
              Date: {dateTime.toDateString()}
            </Text>
          </Pressable>
          <Pressable onPress={() => openPicker("time")}>
            <Text style={{ paddingVertical: 10 }}>
              Time:{" "}
              {dateTime.toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </Text>
          </Pressable>
        </>
      )}
      {showPicker && (
        <DateTimePicker
          value={dateTime}
          mode={mode}
          display="default"
          onChange={onChangePicker}
        />
      )}

      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          marginVertical: 10,
        }}
      >
        <Text>Set Reminder</Text>
        <Switch value={reminder} onValueChange={setReminder} />
      </View>

      {reminder && (
        <View style={{ marginBottom: 10 }}>
          <Text style={{ marginBottom: 5 }}>Repeat</Text>
          <Menu
            visible={repeatMenuVisible}
            onDismiss={() => setRepeatMenuVisible(false)}
            anchor={
              <Button
                mode="outlined"
                onPress={() => setRepeatMenuVisible(true)}
              >
                {repeat.charAt(0).toUpperCase() + repeat.slice(1)}
              </Button>
            }
          >
            {["none", "daily", "weekly"].map((r) => (
              <Menu.Item
                key={r}
                onPress={() => {
                  setRepeat(r);
                  setRepeatMenuVisible(false);
                }}
                title={r.charAt(0).toUpperCase() + r.slice(1)}
              />
            ))}
          </Menu>
        </View>
      )}

      <Button
        mode="contained"
        onPress={saveTask}
        loading={saving}
        style={{
          marginTop: 30,
          borderRadius: 10,
          paddingVertical: 8,
          backgroundColor: "#3b82f6",
        }}
        labelStyle={{ fontSize: 16, fontWeight: "600" }}
      >
        Save Task
      </Button>
    </ScrollView>
  );
}
