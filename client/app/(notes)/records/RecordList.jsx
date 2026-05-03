// RecordList.js

import React from "react";
import { View, Text, Image, ScrollView, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";

export default function RecordList({ records, onCopyRecord, onDeleteRecord }) {
    if (!records || records.length === 0) {
        return (
            <View style={{ flex: 1, justifyContent: "center", alignItems: "center", marginTop: 20 }}>
                <Text style={{ color: "#9CA3AF" }}>No records found</Text>
            </View>
        );
    }

    return (
        <ScrollView showsVerticalScrollIndicator={false} style={{ paddingVertical: 20 }}>
            {records.map((record) => (
                <View key={record.id}  className="bg-white rounded-2xl p-4 mb-3 shadow-sm">
                    {/* <Text style={{ fontSize: 16, fontWeight: "bold", color: "#111827", marginBottom: 8 }}>
                        Record ID: {record.id}
                    </Text> */}

                    {/* record answers */}
                    {/* have to use two columns to separate media fields to keep layout consistent */}
                    <View key={record.id} className="bg-white rounded-2xl p-4 mb-3 shadow-sm flex-row">
                        {/* filter only for non media fields first */}
                        <View className="flex-1 pr-3">
                            {record.answers.map((ans, index) => {
                                if (ans.fieldType === "Media") return null;

                                
                                return (
                                    <View key={index} className="mb-2.5">
                                    <Text className="text-gray-500 text-xs">{ans.label}</Text>
                                    <Text className="text-gray-700 font-semibold mb-1">
                                        {typeof ans.value === "object"            // object here is to location object {lng.lat}
                                        ? JSON.stringify(ans.value)
                                        : String(ans.value)}
                                    </Text>
                                    </View>
                                );
                            })}
                        </View>

                        {/* filter media/image fields */}
                        <View className="justify-start">
                            {record.answers
                                .filter((ans) => ans.fieldType === "Media" && ans.value)
                                .map((ans, idx) => (
                                    <Image
                                        key={idx}
                                        source={{ uri: ans.value }}
                                        className="w-24 h-24 rounded-lg mr-2"
                                        resizeMode="cover"
                                    />
                                ))
                            }
                        </View>
                    </View>


                    {/* copy & delete buttons aligned right */}
                    <View className="flex-row justify-end items-center mt-2 pt-2 border-t border-gray-100">
                        {/* Copy button */}
                        <TouchableOpacity
                            className="flex-row items-center px-2 py-2 justify-center border border-black rounded-full mr-3 w-20"
                            onPress={() => onCopyRecord(record)}
                        >
                            {/* <Ionicons name="copy" size={13} color="#15803d" /> */}
                            <Text className="text-green-700 ml-1">Copy</Text>
                        </TouchableOpacity>

                        {/* Delete button */}
                        <TouchableOpacity
                            className="flex-row items-center border justify-center border-red-300 px-2 py-2 rounded-full w-20"
                            onPress={() => onDeleteRecord(record.id)}
                        >
                            {/* <Ionicons name="trash" size={13} color="#dc2626" /> */}
                            <Text className="text-red-500 ml-1">Deletes</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            ))}
        </ScrollView>
    );
}
