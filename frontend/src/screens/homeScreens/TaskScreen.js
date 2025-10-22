import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  Image,
  TouchableOpacity,
  ScrollView,
  RefreshControl,
} from "react-native";
import IonIcons from "@expo/vector-icons/Ionicons";
import {
  Checkbox,
  Button,
  FAB,
  Icon,
  ActivityIndicator,
} from "react-native-paper";
import logo from "../../../assets/edufocusicon.png";
import TaskFilter from "../../components/TaskFilter";
import {
  ExpandableCalendar,
  AgendaList,
  CalendarProvider,
} from "react-native-calendars";
import { useNavigation } from "@react-navigation/native";
import { useSelector } from "react-redux";
import axios from "axios";
import { getIp } from "../../utils/ipaddress";
import { loadJSON } from "../../utils/storage";
import { Swipeable } from "react-native-gesture-handler";
const TaskScreen = () => {
  const backendurl = getIp();
  const navigation = useNavigation();

  const { user } = useSelector((state) => state.auth);
  const { routines } = useSelector((state) => state.routine);
  const [refreshing, setRefreshing] = useState(false);
  const [taskLoading, setTaskLoading] = useState(true);
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState("All");
  const [calFilter, setcalFilter] = useState("Day");
  const [calIcon, setcalIcon] = useState("calendar-today");
  const [agendaSections, setagendaSections] = useState([]);
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [filterList, setFilterList] = useState([]);
  const [fabOpen, setFabOpen] = useState(false);

  const fetchTasks = async () => {
    setTaskLoading(true);
    try {
      const response = await axios.get(
        `${backendurl}/api/user/todos/${user.id}`,
        {
          headers: { Authorization: `Bearer ${user.token}` },
        }
      );

      const todos = response.data || [];

      const sections = todos.reduce((acc, task) => {
        const dateKey = task.selectedTime
          ? new Date(task.selectedTime).toISOString().split("T")[0]
          : new Date(task.createdAt).toISOString().split("T")[0];

        let section = acc.find((s) => s.title === dateKey);
        if (!section) {
          section = { title: dateKey, data: [] };
          acc.push(section);
        }
        section.data.push(task);

        return acc;
      }, []);

      const listFilter = [...new Set(todos.map((t) => t.type).filter(Boolean))];
      const merged = [
        ...new Set(["All", "Low", "Medium", "High", ...(listFilter || [])]),
      ];
      setFilterList(merged);
      setagendaSections(sections);
      setTasks(todos);
    } catch (error) {
      console.error("Error fetching tasks:", error);
    } finally {
      setTaskLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const markedDates = tasks?.reduce((acc, task) => {
    const dateKey = task.selectedTime
      ? new Date(task.selectedTime).toISOString().split("T")[0]
      : new Date(task.createdAt).toISOString().split("T")[0];

    acc[dateKey] = {
      marked: true,
      dotColor: task.completed ? "blue" : "red",
    };
    return acc;
  }, {});

  const toggleTask = (id) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task
      )
    );
  };

  const filteredTasks = tasks.filter((task) =>
    filter === "All"
      ? true
      : task.priority?.trim() === filter || task.type?.trim() === filter
  );
  const onRefresh = async () => {
    setRefreshing(true);
    fetchTasks();
    setRefreshing(false);
  };
  const renderHeader = () => (
    <View>
      <View style={styles.titleContainer}>
        <Image source={logo} style={styles.logo} />
        <Text style={styles.title}>EduFocus</Text>
      </View>

      <View style={styles.summaryContainer}>
        <View style={styles.summaryBox}>
          <Text style={styles.summaryNumber}>
            {tasks.filter((t) => !t.completed).length}
          </Text>
          <Text>Pending</Text>
        </View>
        <View style={styles.summaryBox}>
          <Text style={styles.summaryNumber}>{tasks.length}</Text>
          <Text>Total</Text>
        </View>
        <View style={styles.summaryBox}>
          <Text style={styles.summaryNumber}>
            {tasks.filter((t) => t.completed).length}
          </Text>
          <Text>Done</Text>
        </View>
      </View>

      <TaskFilter
        calIcon={calIcon}
        setcalIcon={setcalIcon}
        calFilter={calFilter}
        setcalFilter={setcalFilter}
        filter={filter}
        setFilter={setFilter}
        filterList={filterList}
        setFilterList={setFilterList}
      />
    </View>
  );

  const renderFooter = () => {
    const dayIndex = new Date().getDay();
    const dayNames = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
    const today = dayNames[dayIndex];

    const todayClasses = routines?.days?.[dayIndex] || [];

    return (
      <ScrollView>
        <Text style={{ fontWeight: "bold", fontSize: 18, margin: 10 }}>
          Today's Classes ({today.toUpperCase()})
        </Text>
        {todayClasses.length > 0 ? (
          todayClasses.map((cls, i) => (
            <TouchableOpacity
              key={i}
              onPress={() => navigation.navigate("AddRoutine")}
            >
              <View
                key={i}
                style={{
                  backgroundColor: cls.canceled ? "#fdd" : "#e8f4ff",
                  margin: 6,
                  padding: 10,
                  borderRadius: 8,
                }}
              >
                <Text style={{ fontWeight: "bold" }}>{cls.title}</Text>
                <Text>{cls.time}</Text>
                {Object.entries(cls.extraData || {}).map(([k, v]) => (
                  <Text key={k}>
                    {k}: {v}
                  </Text>
                ))}
              </View>
            </TouchableOpacity>
          ))
        ) : (
          <Text style={{ margin: 10 }}>No classes today </Text>
        )}
      </ScrollView>
    );
  };
  const deleteTask = async (id) => {
    try {
      await axios.delete(`${backendurl}/api/user/todos/delete/${id}`, {
        headers: { Authorization: `Bearer ${user.token}` },
      });
    } catch (error) {
      console.error("Error deleting task:", error);
    }
    setTasks((prev) => prev.filter((task) => task.id !== id));
  };

  const renderAgendaItem = ({ item }) => {
    console.log(item);

    const renderRightActions = () => (
      <TouchableOpacity
        style={{
          backgroundColor: "red",
          justifyContent: "center",
          alignItems: "center",
          width: 80,
          borderRadius: 8,
        }}
        onPress={() => deleteTask(item.id)}
      >
        <IonIcons name="trash" size={24} color="#FFF" />
      </TouchableOpacity>
    );

    return (
      <Swipeable renderRightActions={renderRightActions}>
        <View style={styles.taskCard}>
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <Checkbox
              status={item.completed ? "checked" : "unchecked"}
              onPress={() => toggleTask(item.id)}
            />
            <View>
              <Text
                style={[
                  styles.taskTitle,
                  item.completed && { textDecorationLine: "line-through" },
                ]}
              >
                {item.title}
              </Text>
              <Text
                style={[
                  item.completed && { textDecorationLine: "line-through" },
                ]}
              >
                {item.description}
              </Text>
              {item?.selectedDate && (
                <Text style={styles.taskDue}>
                  Due:{" "}
                  {item.selectedTime
                    ? new Date(item.selectedTime).toLocaleString()
                    : new Date(item.createdAt).toLocaleString()}
                </Text>
              )}
              <Text style={styles.taskLabels}>
                {item.priority || "Normal"}{" "}
                {item.repeat ? `| ${item.repeat}` : ""}
              </Text>
            </View>
          </View>
        </View>
      </Swipeable>
    );
  };

  return (
    <View style={{ flex: 1 }}>
      {taskLoading ? (
        <View
          style={{
            flex: 1,
            justifyContent: "center",
            alignItems: "center",
            backgroundColor: "rgba(0,0,0,0.15)",
          }}
        >
          <ActivityIndicator size="large" color="#007bff" />
        </View>
      ) : calFilter === "Day" ? (
        <FlatList
          data={filteredTasks}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => renderAgendaItem({ item })}
          ListHeaderComponent={renderHeader}
          ListFooterComponent={renderFooter}
          contentContainerStyle={{ padding: 15 }}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={["#2196F3"]}
            />
          }
        />
      ) : (
        <FlatList
          data={[""]}
          keyExtractor={(item) => item}
          renderItem={() => (
            <CalendarProvider
              date={selectedDate}
              onDateChanged={(date) => setSelectedDate(date)}
            >
              <ExpandableCalendar
                initialPosition={ExpandableCalendar.positions.OPEN}
                firstDay={0}
                onDayPress={(day) => setSelectedDate(day.dateString)}
                markedDates={markedDates}
                theme={{
                  selectedDayBackgroundColor: "#02aeae",
                  todayTextColor: "#02aeae",
                  arrowColor: "#02aeae",
                }}
              />
              <AgendaList
                sections={agendaSections}
                renderItem={renderAgendaItem}
                sectionStyle={{
                  backgroundColor: "#f9f9f9",
                  fontWeight: "bold",
                  padding: 6,
                }}
              />
            </CalendarProvider>
          )}
          ListHeaderComponent={renderHeader}
          ListFooterComponent={renderFooter}
          contentContainerStyle={{ padding: 15 }}
        />
      )}

      <FAB.Group
        open={fabOpen}
        icon={fabOpen ? "close" : "plus"}
        actions={[
          {
            icon: "playlist-plus",
            label: "Add Task",
            onPress: () => navigation.navigate("AddTask"),
          },
          {
            icon: "calendar-plus",
            label: "Add Class Schedule",
            onPress: () => navigation.navigate("AddRoutine"),
          },
        ]}
        onStateChange={({ open }) => setFabOpen(open)}
        style={{ position: "absolute", right: 20, bottom: 20 }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 15 },
  summaryContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  titleContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  logo: { width: 40, height: 40, marginRight: 10 },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#02aeaeff",
  },
  summaryBox: {
    alignItems: "center",
    flex: 1,
    padding: 10,
    backgroundColor: "#f0f0f0",
    marginHorizontal: 5,
    borderRadius: 8,
  },
  summaryNumber: { fontSize: 18, fontWeight: "bold" },
  taskCard: {
    flexDirection: "row",
    padding: 10,
    marginVertical: 5,
    backgroundColor: "#fff",
    borderRadius: 8,
    elevation: 1,
  },
  taskTitle: { fontSize: 16, fontWeight: "bold" },
  taskDue: { fontSize: 12, color: "gray" },
  taskLabels: { fontSize: 12, color: "#007AFF" },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    marginTop: 20,
    marginBottom: 10,
  },
  calendarContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  calendarDay: { alignItems: "center", padding: 5, flex: 1 },
  classItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 10,
    backgroundColor: "#f9f9f9",
    marginBottom: 5,
    borderRadius: 8,
  },
  fab: {
    position: "absolute",
    right: 20,
    bottom: 20,
    backgroundColor: "#02aeaeff",
  },
  calendarMode: {
    marginTop: 10,
    backgroundColor: "#f9f9f9",
    padding: 10,
    borderRadius: 8,
  },
  calendarGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  calendarDayBox: {
    width: "30%",
    backgroundColor: "#fff",
    marginBottom: 10,
    padding: 10,
    borderRadius: 6,
    alignItems: "center",
    elevation: 1,
  },
});

export default TaskScreen;
