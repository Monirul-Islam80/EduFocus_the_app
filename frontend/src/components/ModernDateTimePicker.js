import React, { useState } from "react";
import { View } from "react-native";
import { Provider as PaperProvider, Button } from "react-native-paper";
import { DatePickerModal, TimePickerModal } from "react-native-paper-dates";

const ModernDateTimePicker = ({
  selectedDate,
  setSelectedDate,
  selectedTime,
  setSelectedTime,
}) => {
  const [dateVisible, setDateVisible] = useState(false);
  const [timeVisible, setTimeVisible] = useState(false);

  const formatTimeWithAMPM = (hours, minutes) => {
    const period = hours >= 12 ? "PM" : "AM";
    const hour12 = hours % 12 === 0 ? 12 : hours % 12;
    const minuteStr = minutes?.toString().padStart(2, "0");
    return `${hour12}:${minuteStr} ${period}`;
  };

  return (
    <PaperProvider>
      <View style={{ padding: 20 }}>
        <Button mode="outlined" onPress={() => setDateVisible(true)}>
          {selectedDate
            ? selectedDate.toLocaleDateString(undefined, {
                weekday: "short",
                month: "short",
                day: "numeric",
              })
            : "Pick Date"}
        </Button>

        <DatePickerModal
          mode="single"
          visible={dateVisible}
          onDismiss={() => setDateVisible(false)}
          date={selectedDate}
          onConfirm={({ date }) => {
            setDateVisible(false);
            setSelectedDate(date);
          }}
        />

        <Button
          mode="outlined"
          style={{ marginTop: 16 }}
          onPress={() => setTimeVisible(true)}
        >
          {selectedTime
            ? formatTimeWithAMPM(selectedTime.hours, selectedTime.minutes)
            : "Pick Time"}
        </Button>

        <TimePickerModal
          visible={timeVisible}
          onDismiss={() => setTimeVisible(false)}
          onConfirm={({ hours, minutes }) => {
            setTimeVisible(false);
            setSelectedTime({ hours, minutes });
          }}
          hours={selectedTime?.hours || 12}
          minutes={selectedTime?.minutes || 0}
          label="Select Time"
        />
      </View>
    </PaperProvider>
  );
};

export default ModernDateTimePicker;
