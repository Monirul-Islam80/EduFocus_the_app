import React, { useState } from "react";
import { View, TextInput, StyleSheet } from "react-native";
import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { Menu, Text, IconButton, Divider } from "react-native-paper";
export default function GroupMemberInput({
  email,
  idx,
  groupMembers,
  setGroupMembers,
  groupRoles,
  setGroupRoles,
}) {
  const [visibleIndex, setVisibleIndex] = useState(null);

  const handleRoleChange = (role) => {
    const updated = [...groupRoles];
    updated[idx] = role;
    setGroupRoles(updated);
    setVisibleIndex(null);
  };

  const isMenuVisible = visibleIndex === idx;

  return (
    <View
      style={{
        marginBottom: 12,
        borderWidth: 1,
        borderColor: "#ccc",
        borderRadius: 10,
        padding: 2,
      }}
    >
      <TextInput
        style={styles.input}
        placeholder="Enter member email"
        value={email}
        onChangeText={(text) => {
          const updated = [...groupMembers];
          updated[idx] = text;
          setGroupMembers(updated);
        }}
      />

      <View style={styles.dropdownWrapper}>
        <Menu
          visible={isMenuVisible}
          onDismiss={() => setVisibleIndex(null)}
          anchor={
            <View style={styles.dropdown}>
              <Text style={styles.dropdownText}>
                {groupRoles[idx] || "Member"}
              </Text>
              <IconButton
                icon={isMenuVisible ? "chevron-up" : "chevron-down"}
                size={20}
                onPress={() => setVisibleIndex(isMenuVisible ? null : idx)}
              />
            </View>
          }
        >
          <View style={styles.menuItemContainer}>
            <Menu.Item
              onPress={() => handleRoleChange("Member")}
              title={
                <View style={styles.menuItem}>
                  <Ionicons name="person-outline" size={20} color="#111827" />
                  <Text style={styles.menuText}>Member</Text>
                </View>
              }
            />
            <Divider />
            <Menu.Item
              onPress={() => handleRoleChange("Admin")}
              title={
                <View style={styles.menuItem}>
                  <MaterialIcons
                    name="admin-panel-settings"
                    size={20}
                    color="#111827"
                  />
                  <Text style={styles.menuText}>Admin</Text>
                </View>
              }
            />
            <Divider />
            <Menu.Item
              onPress={() => handleRoleChange("Teacher")}
              title={
                <View style={styles.menuItem}>
                  <Ionicons name="school-outline" size={20} color="#111827" />
                  <Text style={styles.menuText}>Teacher</Text>
                </View>
              }
            />
          </View>
        </Menu>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  input: {
    borderBottomWidth: 1,
    borderColor: "#ccc",
    borderRadius: 10,
  },
  dropdownWrapper: {
    position: "relative",
  },
  dropdown: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f9f9f9",
  },
  dropdownText: {
    fontSize: 16,
    color: "#333",
    marginRight: 5,
  },
  menuItemContainer: {
    paddingVertical: 5,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  menuText: {
    fontSize: 16,
    color: "#111827",
  },
});
