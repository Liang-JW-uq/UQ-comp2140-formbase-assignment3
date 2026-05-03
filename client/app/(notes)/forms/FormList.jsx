import React from "react";
import { View, Text, ScrollView, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";

export default function FormList({ forms, onEditForm, onViewRecords, onDeleteForm }) {
  // -- check for empty forms
  if (!forms || forms.length === 0) {
      return (
        <View className="mt-8 items-center">
            <Text className="text-gray-500 text-center">No forms available.</Text>
        </View>
      );
  }

  // -- form handlers
  const handleEdit = (form) => onEditForm?.(form);
  const handleViewRecords = (form) => onViewRecords?.(form);
  const handleDelete = (form) => onDeleteForm?.(form);


  return (
      <ScrollView showsVerticalScrollIndicator={false} className="pb-3 pt-3">
          {forms.map((form) => {

              // -- this is for display icons indicating available image/location type fields
              const hasLocation = form.fields?.some((f) => f.fieldType === "Location");
              const hasMedia = form.fields?.some((f) => f.fieldType === "Media");

              return (
                  <View key={form.id}  className="bg-white rounded-2xl p-5 mb-3 shadow-sm">
                      <TouchableOpacity
                          onPress={() => handleViewRecords(form)}
                      >
                            <View className="flex-row justify-between items-center">
                                {/* form detais */}
                                <View className="flex-1 pr-2">
                                        <Text className="text-xl font-bold text-blue-500">{form.name}</Text>
                                        {form.description ? (
                                            <Text className="text-xs text-gray-600">{form.description}</Text>
                                        ) : null}
                                </View>
                                
                                {/* record count and link to recrords page */}
                                <View className="flex-row items-center space-x-1">
                                        {/* <Text className="text-2xl font-extrabold text-blue-600">
                                            {form.fields?.length || 0}
                                        </Text> */}
                                        <Text className="text-xs text-gray-500 -mt-1">Records</Text>
                                        <Ionicons name="chevron-forward-sharp" size={25} color="#4B5563" />
                                </View>
                            </View>
                      </TouchableOpacity>

                      <View className="flex-row justify-between items-center mt-2 pt-8 border-t border-gray-100">
                          <View className="flex-row space-x-2">
                              {hasLocation && (
                                  <Ionicons name="location-outline" size={22} />
                              )}
                              {hasMedia && (
                                  <Ionicons name="image-outline" size={22} />
                                    )}
                          </View>

                          {/* edit/delete buttons */}
                          <View className="flex-row space-x-3">
                              <TouchableOpacity className="flex-row items-center px-2 py-1 justify-center border border-gray-300 rounded-full mr-3 w-20"
                                  onPress={() => handleEdit(form)}
                              >
                                  {/* <Ionicons name="create" size={13} color="#15803d" /> */}
                                  <Text className="text-green-700 ml-1">Edit</Text>
                              </TouchableOpacity>
                              <TouchableOpacity className="flex-row items-center border justify-center border-gray-300 px-2 py-1 rounded-full w-20"
                                  onPress={() => handleDelete(form)}
                              >
                                  {/* <Ionicons name="trash" size={13} color="#dc2626" /> */}
                                  <Text className="text-red-500 ml-1">Delete</Text>
                              </TouchableOpacity>
                              </View>
                          </View>
                    </View>
                );
          })}
      </ScrollView>
  );
}
