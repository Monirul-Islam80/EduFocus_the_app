import React, { useEffect, useState } from "react";
import { View } from "react-native";
import { Button, Menu } from "react-native-paper";

const TaskFilter = ({
  calIcon,
  setcalIcon,
  calFilter,
  setcalFilter,
  filter,
  setFilter,
  filterList,
  setFilterList,
}) => {
  const [visible, setVisible] = useState(false);
  const [calvisible, setcalVisible] = useState(false);

  return (
    <View
      style={{
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 10,
      }}
    >
      <View style={{ flexDirection: "row" }}>
        <Menu
          visible={calvisible}
          onDismiss={() => setcalVisible(false)}
          anchor={
            <Button
              icon={calIcon}
              textColor="black"
              onPress={() => setcalVisible(true)}
            >
              {calFilter}
            </Button>
          }
        >
          <Menu.Item
            onPress={() => {
              setcalFilter("Day");
              setcalIcon("calendar-today");
              setTimeout(() => setcalVisible(false), 0);
            }}
            title="Day"
            leadingIcon="calendar-today"
          />
          <Menu.Item
            onPress={() => {
              setcalFilter("Week");
              setcalIcon("calendar-week");
              setTimeout(() => setcalVisible(false), 0);
            }}
            title="Week"
            leadingIcon="calendar-week"
          />
          <Menu.Item
            onPress={() => {
              setcalFilter("Month");
              setcalIcon("calendar-month");
              setTimeout(() => setcalVisible(false), 0);
            }}
            title="Month"
            leadingIcon="calendar-month"
          />
        </Menu>
      </View>

      <View style={{ flexDirection: "row" }}>
        <Menu
          visible={visible}
          onDismiss={() => setVisible(false)}
          anchor={
            <Button
              icon="filter-variant"
              contentStyle={{ flexDirection: "row-reverse" }}
              onPress={() => setVisible(true)}
              textColor="black"
            >
              {filter}
            </Button>
          }
        >
          {filterList &&
            filterList.map((f, index) => (
              <Menu.Item
                key={index}
                onPress={() => {
                  setFilter(f);
                  setVisible(false);
                }}
                title={f}
              />
            ))}
        </Menu>
      </View>
    </View>
  );
};

export default TaskFilter;
