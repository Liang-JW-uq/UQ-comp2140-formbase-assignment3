import React from "react";
import { Modal, TouchableOpacity, View, Text, ScrollView, Image } from "react-native";

export default function MapModal({ marker, onClose }) {
    return (
        <Modal transparent animationType="fade" visible onRequestClose={onClose}>
            <TouchableOpacity
                activeOpacity={1}
                style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.3)" }}
                onPress={onClose}
            >
                <View className="flex-1 justify-center items-center px-6">
                    <View className="bg-gray-100 rounded-lg p-5 w-full max-w-sm max-h-[500px]">
                        <ScrollView showsVerticalScrollIndicator={false}>
                            {/* wrap non image values */}
                            <View className="flex-row">
                                {/* text fields */}
                                <View className="flex-1 pr-3">
                                    <Text className="text-sm font-semibold text-gray-800 mt-2">Title</Text>
                                    <Text className="text-sm text-gray-600 mb-2">{marker.title}</Text>

                                    {marker.textAnswers?.length > 0 && (
                                        <>
                                            {marker.textAnswers.map((t, i) => (
                                                <View key={i} className="mt-1">
                                                    <Text className="text-gray-500 text-xs">{t.label}</Text>
                                                    <Text className="text-gray-700 font-semibold mb-1">{t.value}</Text>
                                                </View>
                                            ))}
                                        </>
                                    )}
                                </View>

                                {/* image/media */}
                                {marker.imageUri && (
                                    <View className="justify-start">
                                        <Image
                                            source={{ uri: marker.imageUri }}
                                            className="w-24 h-24 rounded-lg"
                                            resizeMode="cover"
                                        />
                                    </View>
                                )}
                            </View>
                        </ScrollView>
                    </View>
                </View>
            </TouchableOpacity>
        </Modal>
    );
}
