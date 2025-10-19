import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Modal,
  TextInput,
} from "react-native";
import { Picker } from "@react-native-picker/picker";

const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const formatTime = (date) => {
  let h = date.getHours() % 12 || 12;
  let m = date.getMinutes().toString().padStart(2, "0");
  let ampm = date.getHours() >= 12 ? "PM" : "AM";
  return `${h}:${m}${ampm}`;
};

const generateIntervalLabels = (
  startHour,
  startMin,
  endHour,
  endMin,
  repeatCount
) => {
  const labels = [];
  let start = new Date(0, 0, 0, startHour, startMin);
  let end = new Date(0, 0, 0, endHour, endMin);
  let stepMins = (end - start) / 60000;
  for (let i = 0; i < repeatCount; i++) {
    labels.push(`${formatTime(start)} - ${formatTime(end)}`);
    start = new Date(end);
    end = new Date(end);
    end.setMinutes(end.getMinutes() + stepMins);
  }
  return labels;
};

export default function WeekGrid({ routines = {}, onCellPress }) {
  const [intervals, setIntervals] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [editIndex, setEditIndex] = useState(null);

  const [fromHour, setFromHour] = useState("10");
  const [fromMin, setFromMin] = useState("00");
  const [fromAmPm, setFromAmPm] = useState("AM");
  const [toHour, setToHour] = useState("11");
  const [toMin, setToMin] = useState("00");
  const [toAmPm, setToAmPm] = useState("AM");
  const [repeatCols, setRepeatCols] = useState("6");

  const openModal = (index = null) => {
    setEditIndex(index);
    setModalVisible(true);
  };

  const saveInterval = () => {
    let startH = parseInt(fromHour);
    let startM = parseInt(fromMin);
    if (fromAmPm === "PM" && startH < 12) startH += 12;
    let endH = parseInt(toHour);
    let endM = parseInt(toMin);
    if (toAmPm === "PM" && endH < 12) endH += 12;
    let count = parseInt(repeatCols) || 1;

    const newLabels = generateIntervalLabels(startH, startM, endH, endM, count);

    setIntervals((prev) => {
      if (editIndex !== null) {
        const updated = [...prev];
        updated.splice(editIndex, 1, ...newLabels);
        console.log(updated);

        return updated;
      } else {
        return [...prev, ...newLabels];
      }
    });
    console.log("kdfjkf", intervals);

    setModalVisible(false);
  };

  const deleteColumn = (colIdx) => {
    setIntervals((prev) => prev.filter((_, i) => i !== colIdx));
  };
  useEffect(() => {
    if (routines) {
      saveInterval();
    }
  }, []);
  return (
    <View>
      <ScrollView horizontal>
        <View>
          <View style={[styles.row, styles.headerRow]}>
            <TouchableOpacity
              style={[styles.timeCell, { backgroundColor: "#f0f0f0" }]}
              onPress={() => openModal(null)}
            >
              <Text style={styles.headerText}>Time/Day</Text>
            </TouchableOpacity>

            {intervals.map((interval, idx) => (
              <TouchableOpacity
                key={idx}
                style={[styles.intervalHeader]}
                onPress={() => openModal(idx)}
                onLongPress={() => deleteColumn(idx)}
              >
                <Text style={styles.headerText}>{interval}</Text>
              </TouchableOpacity>
            ))}

            <TouchableOpacity
              style={styles.addCell}
              onPress={() => openModal(null)}
            >
              <Text style={{ color: "white", fontWeight: "bold" }}>+ Add</Text>
            </TouchableOpacity>
          </View>

          {days.map((day, dayIdx) => (
            <View key={day} style={styles.row}>
              <View style={[styles.timeCell]}>
                <Text style={styles.dayText}>{day}</Text>
              </View>

              {intervals.map((interval, colIdx) => {
                const cellData = routines?.[dayIdx]?.find(
                  (cls) => cls.time === interval
                );

                return (
                  <TouchableOpacity
                    key={colIdx}
                    style={[
                      styles.cell,
                      cellData && { backgroundColor: "#e8f4ff" },
                    ]}
                    onPress={() => onCellPress(dayIdx, interval, cellData)}
                  >
                    {cellData ? (
                      <>
                        <Text style={styles.subjectText}>{cellData.title}</Text>
                        <Text style={styles.roomText}>{cellData.room}</Text>
                      </>
                    ) : (
                      <Text style={styles.addText}>+</Text>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          ))}
        </View>
      </ScrollView>

      <Modal visible={modalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Set Interval</Text>

            <View style={styles.timeRow}>
              <Text>From:</Text>
              <TextInput
                style={styles.input}
                value={fromHour}
                onChangeText={setFromHour}
                keyboardType="numeric"
              />
              <Text>:</Text>
              <TextInput
                style={styles.input}
                value={fromMin}
                onChangeText={setFromMin}
                keyboardType="numeric"
              />
              <Picker
                selectedValue={fromAmPm}
                style={styles.picker}
                onValueChange={setFromAmPm}
              >
                <Picker.Item label="AM" value="AM" />
                <Picker.Item label="PM" value="PM" />
              </Picker>
            </View>

            <View style={styles.timeRow}>
              <Text>To:</Text>
              <TextInput
                style={styles.input}
                value={toHour}
                onChangeText={setToHour}
                keyboardType="numeric"
              />
              <Text>:</Text>
              <TextInput
                style={styles.input}
                value={toMin}
                onChangeText={setToMin}
                keyboardType="numeric"
              />
              <Picker
                selectedValue={toAmPm}
                style={styles.picker}
                onValueChange={setToAmPm}
              >
                <Picker.Item label="AM" value="AM" />
                <Picker.Item label="PM" value="PM" />
              </Picker>
            </View>

            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <Text>Columns:</Text>
              <TextInput
                style={[styles.input, { width: 60 }]}
                value={repeatCols}
                onChangeText={setRepeatCols}
                keyboardType="numeric"
              />
            </View>

            <View style={styles.modalBtns}>
              <TouchableOpacity
                style={[styles.modalBtn, { backgroundColor: "#007bff" }]}
                onPress={saveInterval}
              >
                <Text style={{ color: "white", fontWeight: "600" }}>Save</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalBtn, { backgroundColor: "#ccc" }]}
                onPress={() => setModalVisible(false)}
              >
                <Text>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row" },
  headerRow: { backgroundColor: "#007bff33" },
  timeCell: {
    width: 80,
    justifyContent: "center",
    alignItems: "center",
    padding: 8,
    borderRightWidth: 1,
    borderColor: "#ccc",
  },
  intervalHeader: {
    width: 130,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 6,
    borderRightWidth: 1,
    borderColor: "#ddd",
    backgroundColor: "#007bff22",
  },
  addCell: {
    width: 100,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#007bff",
  },
  headerText: { fontWeight: "700", fontSize: 12 },
  dayText: { fontWeight: "600", fontSize: 13 },
  cell: {
    width: 130,
    height: 70,
    borderWidth: 1,
    borderColor: "#ddd",
    justifyContent: "center",
    alignItems: "center",
  },
  addText: { fontSize: 18, color: "#aaa" },
  subjectText: { fontWeight: "600", fontSize: 13 },
  roomText: { fontSize: 11, color: "#555" },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.3)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalBox: {
    backgroundColor: "#fff",
    width: "85%",
    borderRadius: 10,
    padding: 16,
  },
  modalTitle: { fontWeight: "700", fontSize: 16, marginBottom: 12 },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 6,
    padding: 6,
    marginHorizontal: 4,
  },
  timeRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  picker: { height: 40, width: 80 },
  modalBtns: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 10,
  },
  modalBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    marginLeft: 8,
  },
});
