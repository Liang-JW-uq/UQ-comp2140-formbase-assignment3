import React from "react";
import { View, Text, Image, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";

export default function IndexScreen() {
    const router = useRouter();

    return (
        <SafeAreaView className="flex-1 bg-white">
            {/* 
              <View className="bg-blue-600 py-4 px-5 flex-row items-center justify-center">
                <Text className="text-white text-lg font-semibold">FormBase</Text>
              </View> */
            }

            <View className="flex-1 items-center justify-center px-6">
                <Text className="text-2xl font-bold mb-6 text-center text-black">
                    Welcome to FormBase!
                </Text>

                <Image className="w-40 h-40 mb-8"
                    source={require("../assets/sticky-notes.png")}
                    resizeMode="contain"
                />

                {/* about with swipers */}
                <TouchableOpacity className="border border-blue-600 py-2 px-6 rounded-xl active:opacity-80 w-64 mb-40"
                    onPress={() => router.push("/about")}
                >
                    <Text className="text-blue-600 text-center font-semibold text-base">
                        Learn More
                    </Text>
                </TouchableOpacity>

                {/* forms */}
                <TouchableOpacity className="bg-blue-600 py-4 px-6 rounded-xl active:opacity-80 w-64"
                    onPress={() => router.push("/(notes)/forms/FormPage")}
                >
                    <Text className="text-white text-center font-semibold text-base">
                        Start Building Forms
                    </Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}
