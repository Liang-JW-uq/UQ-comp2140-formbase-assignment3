import React from "react";
import { View, Text, ScrollView, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";

export default function FormFieldList({ fields, onEdit, onDelete, onAdd }) {
    return (
        <View className="bg-white rounded-xl p-4 shadow-md">
          {/* <Text className="text-gray-600 font-semibold mb-2">Fields</Text> */}

          {/* make fields from form exists b4 display */}
          {fields.length === 0 ? (
              <Text className="text-gray-400 text-center py-4">No fields</Text>
          ) : (
            <ScrollView showsVerticalScrollIndicator={false}>
                {fields.map((item, index) => (
                    <TouchableOpacity className="flex-row justify-between items-center p-3 mb-2 border-l-4 border-blue-600 rounded-r-lg bg-gray-50"
                        key={item.id || index}
                        onPress={() => onEdit(item)}
                    >
                    {/* list of all fields for current form */}
                    <View className="flex-1">
                        <Text className="font-medium text-gray-800">{item.label}</Text>

                        <View className="flex-row items-center space-x-2">
                            <Text className="text-gray-500 text-sm">{item.fieldType}</Text>

                            {/* field attributes or criteria */}
                            {item.isRequired && (
                                <Ionicons name="alert-circle" size={14} color="#ef4444" />
                            )}
                            {item.isNum && (
                                <Ionicons name="calculator-outline" size={14} color="#3b82f6" />
                            )}
                        </View>
                    </View>
                    <TouchableOpacity onPress={() => onDelete(item.id)} className="p-2">
                        <Ionicons name="trash-outline" size={20} color="#dc2626" />
                    </TouchableOpacity>
                  </TouchableOpacity>
                ))}
            </ScrollView>
          )}


          {/* 
          <TouchableOpacity
              onPress={onAdd}
              className="mt-3 bg-blue-600 rounded-lg py-2 flex-row justify-center items-center"
          >
              <Ionicons name="add-circle" size={18} color="white" />
              <Text className="text-white font-semibold ml-2">Add Field</Text>
          </TouchableOpacity> */}

        </View>
    );
}
