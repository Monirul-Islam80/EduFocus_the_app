import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import Slider from "@react-native-community/slider";
import { useAudioPlayer, useAudioPlayerStatus } from "expo-audio";
import { Ionicons } from "@expo/vector-icons";

export default function ChatAudio({ fileUrl }) {
  const player = useAudioPlayer(fileUrl);
  const status = useAudioPlayerStatus(player);

  const togglePlayPause = () => {
    if (status.playing) player.pause();
    else player.play();
  };

  const formatTime = (time) => {
    if (!time && time !== 0) return "0:00";
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60)
      .toString()
      .padStart(2, "0");
    return `${minutes}:${seconds}`;
  };
  const [currentTime, setCurrentTime] = React.useState(0);

  React.useEffect(() => {
    const interval = setInterval(() => {
      if (player && player.status) {
        setCurrentTime(player.status.currentTime || 0);
      }
    }, 500); // update every 500ms
    return () => clearInterval(interval);
  }, [player]);

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={togglePlayPause} style={styles.playButton}>
        <Ionicons
          name={status.playing ? "pause" : "play"}
          size={22}
          color="#fff"
        />
      </TouchableOpacity>

      <Slider
        minimumValue={0}
        maximumValue={status.duration || 0}
        value={currentTime}
        onValueChange={(value) => player.seekTo(value)}
        minimumTrackTintColor="#007bff"
        maximumTrackTintColor="#ccc"
        thumbTintColor="#007bff"
        style={{ width: 200, height: 40 }}
      />
      <Text style={styles.time}>{formatTime(status.currentTime)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f3f3f3",
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginVertical: 4,
  },

  playButton: {
    backgroundColor: "#007bff",
    borderRadius: 50,
    padding: 10,
  },
  slider: {
    flex: 1,
    width: 50,
  },
  time: {
    fontSize: 12,
    color: "#555",

    textAlign: "right",
  },
});
