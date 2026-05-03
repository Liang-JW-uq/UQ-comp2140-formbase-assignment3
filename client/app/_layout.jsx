import './../global.css';

import { Drawer } from "expo-router/drawer";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { Ionicons } from "@expo/vector-icons";
import { StatusBar } from "expo-status-bar";

export default function RootLayout() {
    return (  
        <GestureHandlerRootView style={{ flex: 1 }}>
            <StatusBar translucent={false} />
            
            <Drawer screenOptions={{ headerShown: true, drawerActiveTintColor: "#3b82f6", drawerInactiveTintColor: "#9ca3af" }}>
                <Drawer.Screen name="index"
                    options={{
                      drawerLabel: "Home", title: "Home",
                      drawerIcon: ({ color, size }) => (
                        <Ionicons name="home-outline" size={size} color={color} />
                      ),
                    }}
                />
                <Drawer.Screen name="about"
                    options={{
                      drawerLabel: "About", title: "About",
                      drawerIcon: ({ color, size }) => (
                        <Ionicons name="information-circle-outline" size={size} color={color} />
                      ),
                    }}
                />
                {/* testing pages -- temporary in examples from lectures  */}
                {/* 
                <Drawer.Screen name="map"
                    options={{
                        drawerLabel: "Maps", title: "Maps",
                        drawerIcon: ({ color, size }) => (
                          <Ionicons name="information-circle-outline" size={size} color={color} />
                        ),
                    }}
                />
                <Drawer.Screen name="image"
                    options={{
                        drawerLabel: "Images", title: "Images",
                        drawerIcon: ({ color, size }) => (
                          <Ionicons name="information-circle-outline" size={size} color={color} />
                        ),
                    }}
                /> 
                */}
                <Drawer.Screen name="(notes)"
                    options={{
                        drawerLabel: "Notes", title: "Notes",
                        headerShown: false,
                        drawerIcon: ({ color, size }) => (
                          <Ionicons name="apps-outline" size={size} color={color} />
                        ),
                    }}
                />

            </Drawer>
      </GestureHandlerRootView>
    );
}
