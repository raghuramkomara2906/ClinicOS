import { Tabs } from "expo-router"
import { Colors } from "@/constants/theme"
import { View, StyleSheet } from "react-native"

function TabIcon({ focused, children }: { focused: boolean; children: React.ReactNode }) {
  return (
    <View style={[styles.iconWrap, focused && styles.iconActive]}>
      {children}
    </View>
  )
}

export default function AppLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.textMuted,
        tabBarStyle: {
          backgroundColor: Colors.card,
          borderTopColor: Colors.border,
          borderTopWidth: 1,
          height: 72,
          paddingBottom: 12,
          paddingTop: 8,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: "600" },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Appointments",
          tabBarIcon: ({ focused }) => (
            <TabIcon focused={focused}>
              <View style={[styles.dot, { backgroundColor: focused ? Colors.primary : Colors.textMuted }]} />
              <View style={[styles.dotRow]}>
                {[0,1,2].map(i => <View key={i} style={[styles.dotSmall, { backgroundColor: focused ? Colors.primary : Colors.textMuted }]} />)}
              </View>
            </TabIcon>
          ),
        }}
      />
      <Tabs.Screen
        name="book"
        options={{
          title: "Book",
          tabBarIcon: ({ focused }) => (
            <TabIcon focused={focused}>
              <View style={[styles.plusV, { backgroundColor: focused ? Colors.primary : Colors.textMuted }]} />
              <View style={[styles.plusH, { backgroundColor: focused ? Colors.primary : Colors.textMuted }]} />
            </TabIcon>
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          tabBarIcon: ({ focused }) => (
            <TabIcon focused={focused}>
              <View style={[styles.avatar, { borderColor: focused ? Colors.primary : Colors.textMuted }]} />
            </TabIcon>
          ),
        }}
      />
    </Tabs>
  )
}

const styles = StyleSheet.create({
  iconWrap:  { width: 32, height: 32, alignItems: "center", justifyContent: "center" },
  iconActive: {},
  dot:       { width: 18, height: 4, borderRadius: 4, marginBottom: 3 },
  dotRow:    { flexDirection: "row", gap: 3 },
  dotSmall:  { width: 4, height: 4, borderRadius: 2 },
  plusV:     { position: "absolute", width: 3, height: 18, borderRadius: 2 },
  plusH:     { position: "absolute", height: 3, width: 18, borderRadius: 2 },
  avatar:    { width: 22, height: 22, borderRadius: 11, borderWidth: 2 },
})
