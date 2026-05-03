import React from "react";
import { View, Text, Image, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import Swiper from "react-native-swiper";

export default function About() {
  const router = useRouter();

  return (
      <SafeAreaView className="flex-1 bg-white">
          <View className="bg-blue-600 py-4 px-5 flex-row items-center justify-center">
              <Text className="text-white text-lg font-semibold">About FormBase</Text>
          </View>

          <Swiper
            loop={false}
            showsPagination={true}
            activeDotColor="#2563EB" // blue-600
            dotColor="#CBD5E1" // gray-300
          >
            {/*slide 1 */}
            <View className="flex-1 items-center justify-center px-8 bg-white">
                <Image
                    source={require("../assets/sticky-notes.png")}
                    className="w-32 h-32 mb-5"
                    resizeMode="contain"
                />
                <Text className="text-3xl font-bold text-gray-900 mb-2">
                    FormBase
                </Text>
                <Text className="text-lg text-gray-600 mb-6 text-center">
                    Build, Collect & Explore
                </Text>
                <Text className="text-gray-700 text-center leading-6">
                    FormBase is a modern tool for creating and managing forms on the go.
                    Collect structured data effortlessly and visualize your records
                    easily.
                </Text>
            </View>

            {/* slide 2  */}
            <View className="flex-1 items-center justify-center px-8 bg-white">
                <Text className="text-2xl font-semibold text-gray-900 mb-4">
                    <Ionicons name="sparkles-outline" size={32} />
                </Text>

                <View className="bg-gray-50 rounded-3xl p-6 shadow-sm w-full">
                    <Text className="text-gray-700 mb-1 text-center">
                        Create flexible forms
                    </Text>
                    <Text className="text-gray-700 mb-1 text-center">
                        Collect and manage records offline
                    </Text>
                    <Text className="text-gray-700 mb-1 text-center">
                        Filter and search easily
                    </Text>
                    <Text className="text-gray-700 mb-1 text-center">
                        Map-based record visualization
                    </Text>
                </View>
            </View>

            {/* slide 3 */}
            <View className="flex-1 items-center justify-center px-8 bg-white">
                <Text className="text-2xl font-semibold text-gray-900 mb-4">
                    <Ionicons name="rocket-outline" size={32} />
                </Text>

                <View className="bg-gray-50 rounded-3xl p-6 shadow-sm w-full mb-8">
                    <Text className="text-gray-700 mb-1 text-center">
                        Expo + React Native
                    </Text>
                    <Text className="text-gray-700 mb-1 text-center">
                        PostgREST API backend
                    </Text>
                    <Text className="text-gray-700 mb-1 text-center">
                        React Native Maps
                    </Text>
                    <Text className="text-gray-700 mb-1 text-center">
                        Moti animations
                    </Text>
                </View>

                <TouchableOpacity className="bg-blue-600 py-4 px-6 rounded-xl active:opacity-80"
                    onPress={() => router.push("/(notes)/forms/FormPage")}
                  >
                    <Text className="text-white text-center font-semibold text-base">
                        Get Started
                    </Text>
                </TouchableOpacity>
            </View>
          </Swiper>
    </SafeAreaView>
  );
}
