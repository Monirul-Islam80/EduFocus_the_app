import React, { useEffect, useState } from "react";
import { View, ScrollView, Alert } from "react-native";
import {
  TextInput,
  Button,
  Text,
  Modal,
  Portal,
  IconButton,
} from "react-native-paper";
import WeekGrid from "../../components/WeekGrid";
import { loadJSON, saveJSON } from "../../utils/storage";
import axios from "axios";
import { getIp } from "../../utils/ipaddress";
import { useDispatch } from "react-redux";
import {
  setRoutines,
  updateDayRoutine as updateDayRoutineAction,
} from "../../store/slices/routineSlice";
import { v4 as uuidv4 } from "uuid";

const ROUTINES_KEY = "routines";
const DAYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];

export default function AddRoutineScreen({ navigation, route }) {
  const backendurl = getIp();
  const dispatch = useDispatch();
  const maybeUpdateDayRoutine = updateDayRoutineAction || null;

  const routeRoutineId = route.params?.routineId || "default_routine";

  const [routine, setRoutine] = useState({
    id: routeRoutineId,
    intervals: [],
    days: { 0: [], 1: [], 2: [], 3: [], 4: [], 5: [], 6: [] },
    updatedAt: new Date().toISOString(),
  });

  const [openModal, setOpenModal] = useState(false);
  const [activeDay, setActiveDay] = useState(null);
  const [selectedInterval, setSelectedInterval] = useState(null);

  const [title, setTitle] = useState("");
  const [details, setDetails] = useState([{ label: "", value: "" }]);

  useEffect(() => {
    (async () => {
      try {
        const saved = await loadJSON(ROUTINES_KEY, null);
        if (saved && saved.id === routeRoutineId) {
          setRoutine(saved);
          console.log("====================================");
          console.log("Loaded routine:", saved);
          console.log("====================================");
        } else if (saved && saved[routeRoutineId]) {
          setRoutine(saved[routeRoutineId]);
        } else {
        }
      } catch (e) {
        console.warn("Failed to load routines:", e);
      }
    })();
  }, [routeRoutineId]);

  const onCellPress = (dayIdx, interval, cellData) => {
    setActiveDay(dayIdx);
    setSelectedInterval(interval || null);
    if (cellData) {
      setTitle(cellData.title || "");
      const ed = cellData.extraData
        ? Object.entries(cellData.extraData).map(([label, value]) => ({
            label,
            value,
          }))
        : [{ label: "", value: "" }];
      setDetails(ed.length ? ed : [{ label: "", value: "" }]);
    } else {
      setTitle("");
      setDetails([{ label: "", value: "" }]);
    }
    setOpenModal(true);
  };

  const addDetailField = () =>
    setDetails((d) => [...d, { label: "", value: "" }]);
  const removeDetailField = (i) =>
    setDetails((d) => d.filter((_, idx) => idx !== i));
  const updateDetail = (i, key, val) => {
    setDetails((d) => {
      const copy = [...d];
      copy[i] = { ...copy[i], [key]: val };
      return copy;
    });
  };

  const saveRoutine = async () => {
    if (!title.trim()) {
      return Alert.alert("Title required");
    }
    if (activeDay === null || activeDay === undefined) {
      return Alert.alert("Please pick a day (tap a cell first)");
    }

    const extraDetails = details.filter(
      (x) => x.label.trim() && x.value.trim()
    );
    const extraDataObj = Object.fromEntries(
      extraDetails.map((d) => [d.label.trim(), d.value.trim()])
    );

    const newEntry = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2),

      title: title.trim(),
      time: selectedInterval || null,
      extraData: extraDataObj,
      canceled: false,
      createdAt: new Date().toISOString(),
    };
    console.log("====================================");
    console.log("passed here ");
    console.log("====================================");
    const dayKey = String(activeDay);
    const existingDayEntries = routine.days[dayKey] || [];
    const updatedDayEntries = [...existingDayEntries];

    const existingIndex = updatedDayEntries.findIndex(
      (cls) => cls.time === selectedInterval
    );

    if (existingIndex !== -1) {
      updatedDayEntries[existingIndex] = newEntry;
    } else {
      updatedDayEntries.push(newEntry);
    }

    const updatedDays = {
      ...routine.days,
      [dayKey]: updatedDayEntries,
    };

    let updatedIntervals = [...routine.intervals];
    if (selectedInterval && !updatedIntervals.includes(selectedInterval)) {
      updatedIntervals.push(selectedInterval);
    }

    const updatedRoutine = {
      ...routine,
      id: routine.id || routeRoutineId,
      intervals: updatedIntervals,
      days: updatedDays,
      updatedAt: new Date().toISOString(),
    };

    try {
      await saveJSON(ROUTINES_KEY, updatedRoutine);
      setRoutine(updatedRoutine);
      dispatch(setRoutines(updatedRoutine));
    } catch (e) {
      console.warn("Failed to save routine locally:", e);
      Alert.alert("Local save failed");
      return;
    }

    try {
      if (dispatch && maybeUpdateDayRoutine) {
        const dayName = DAYS[activeDay] || `day${activeDay}`;
        dispatch(
          maybeUpdateDayRoutine({
            routineId: updatedRoutine.id,
            day: dayName,
            entry: newEntry,
          })
        );
      }
    } catch (e) {
      console.warn("Redux dispatch failed (maybe slice not present):", e);
    }

    (async () => {
      try {
        await axios.post(
          `${backendurl}/api/user/save-routines`,
          {
            routine: updatedRoutine,
          },
          {
            headers: {
              // add auth header if you have user token in route or global auth
              // Authorization: `Bearer ${user.token}`
            },
          }
        );
      } catch (err) {
        console.warn("Backend sync failed (kept local):", err?.message || err);
        // optionally mark routine with `needsSync: true` or queue for later
        // For now we do nothing further (local copy remains authoritative)
      }
    })();

    setOpenModal(false);
    setTitle("");
    setSelectedInterval(null);
    setDetails([{ label: "", value: "" }]);
  };

  const routinesForGrid = (() => {
    const map = {};
    for (let i = 0; i < 7; i++) {
      map[i] = routine.days?.[String(i)] || [];
    }
    return map;
  })();

  return (
    <ScrollView style={{ padding: 12 }}>
      <Text style={{ fontSize: 20, fontWeight: "700", marginBottom: 10 }}>
        Weekly Routine
      </Text>

      <WeekGrid routines={routinesForGrid} onCellPress={onCellPress} />

      <Portal>
        <Modal
          visible={openModal}
          onDismiss={() => setOpenModal(false)}
          contentContainerStyle={{
            backgroundColor: "white",
            margin: 20,
            padding: 16,
            borderRadius: 8,
          }}
        >
          <Text style={{ fontWeight: "700", marginBottom: 8 }}>
            Add / Edit Class
          </Text>

          <TextInput
            label="Class Title"
            value={title}
            onChangeText={setTitle}
            mode="outlined"
            style={{ marginBottom: 8 }}
          />

          <Text style={{ fontWeight: "600", marginBottom: 4 }}>
            Interval (from clicked cell)
          </Text>
          <TextInput
            mode="outlined"
            value={selectedInterval || ""}
            onChangeText={setSelectedInterval}
            placeholder="e.g. 10:00AM - 11:00AM"
            style={{ marginBottom: 12 }}
          />

          <Text style={{ fontWeight: "600", marginBottom: 4 }}>
            Extra Details
          </Text>

          {details.map((detail, index) => (
            <View
              key={index}
              style={{
                flexDirection: "row",
                alignItems: "center",
                marginBottom: 8,
              }}
            >
              <TextInput
                placeholder="Label (e.g., Room)"
                value={detail.label}
                onChangeText={(val) => updateDetail(index, "label", val)}
                style={{ flex: 1, marginRight: 4 }}
                mode="outlined"
              />
              <TextInput
                placeholder="Value (e.g., 302)"
                value={detail.value}
                onChangeText={(val) => updateDetail(index, "value", val)}
                style={{ flex: 1, marginRight: 4 }}
                mode="outlined"
              />
              {details.length > 1 && (
                <IconButton
                  icon="delete"
                  size={20}
                  onPress={() => removeDetailField(index)}
                />
              )}
            </View>
          ))}

          <Button
            icon="plus"
            mode="text"
            onPress={addDetailField}
            style={{ marginBottom: 12 }}
          >
            Add Extra Detail
          </Button>

          <Button mode="contained" onPress={saveRoutine}>
            Save
          </Button>
        </Modal>
      </Portal>

      <Button
        mode="outlined"
        onPress={() => navigation.goBack()}
        style={{ marginTop: 12 }}
      >
        Done
      </Button>
    </ScrollView>
  );
}
