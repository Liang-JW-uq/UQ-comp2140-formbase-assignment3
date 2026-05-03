import './../../global.css'

import { Tabs, useNavigation } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { TouchableOpacity } from "react-native";
import { StatusBar } from "expo-status-bar";


import TabContextProvider from './../../contexts/TabContext'


// this is need when mixing tab and drawers as tabs will not have the main draawer
function DrawerToggle() {
    const navigation = useNavigation();
    return (
        <TouchableOpacity onPress={() => navigation.openDrawer()}>
          <Ionicons
              name="menu"
              size={24}
              color="#fff"
              style={{ marginLeft: 15 }}
          />
        </TouchableOpacity>
    );
}

export default function TabLayout() {
  return (
    <>
        <TabContextProvider>
            <StatusBar style="light" backgroundColor="#1e293b" translucent={false} />

            {/* styling tabs - https://docs.expo.dev/tutorial/add-navigation/ */}
            <Tabs
                screenOptions={{
                    headerLeft: () => <DrawerToggle />,   // must have this line to show drawer icon since this is a tab layout
                    headerTitleAlign: "center",
                    headerTitleStyle: {
                        color: "#a5f3fc", 
                        fontWeight: "700",
                        fontSize: 20,
                    },
                    headerStyle: {
                        backgroundColor: "#1e293b", 
                    },
                    headerTintColor: "#fff",
                    tabBarStyle: {
                        backgroundColor: "#0f172a", 
                    },
                    tabBarActiveTintColor: "#38bdf8",
                    tabBarInactiveTintColor: "#94a3b8"
                }}
            >

              {/* size/color are from the screen options defined above */}
              <Tabs.Screen name="forms"
                  options={{
                      title: "Forms",
                      tabBarLabel: "Forms",
                      tabBarIcon: ({ color, size }) => (
                        <Ionicons name="document-text-outline" size={size} color={color} />
                      )
                  }}
              />

              <Tabs.Screen name="records"
                  options={{
                      title: "Records",
                      tabBarLabel: "Records",
                      tabBarIcon: ({ color, size }) => (
                        <Ionicons name="albums-outline" size={size} color={color} />
                    )
                  }}
              />

              <Tabs.Screen name="maps"
                  options={{
                      title: "Map",
                      tabBarLabel: "Map",
                      tabBarIcon: ({ color, size }) => (
                        <Ionicons name="map-outline" size={size} color={color} />
                      )
                  }}
              />
            </Tabs>
        </TabContextProvider>
    </>
  );
}
