import React, { useEffect, useState } from "react";
import { View, Text, TextInput, TouchableOpacity, ScrollView, Switch } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Modal from "react-native-modal";

const FIELD_TYPES = ["Text", "Multiline", "Dropdown", "Location", "Media"];


export default function FormFieldEditor({ field, onSave, onClose }) {
    const [currentField, setCurrentField] = useState(field);

    // -- setup firlds
    useEffect(() => {
        if (field) {
            setCurrentField({
                ...field,
                fieldType: "Text",    // default to text for new fields
                isRequired: field.isRequired,
                isNum: field.isNum,
                options: field.options || [],
            });
        }
    }, [field]);


    // -- field change handlers
    const handleChange = (key, value) => {
        setCurrentField((prev) => ({ ...prev, [key]: value }));
    };

    const handleSaveOption = () => {
        // debugger;

        // clear dropdown first
        const saveField = {
          ...currentField,
          options: currentField.fieldType === "Dropdown"
            ? currentField.options.filter((opt) => opt.trim())
            : [],
        };
        onSave(saveField);
    };
    const handleAddOption = () =>
        handleChange("options", [...currentField.options, ""]);

    const handleUpdateOption = (index, value) => {
        const newOptions = [...currentField.options];
        newOptions[index] = value;
        handleChange("options", newOptions);
    };
    const handleRemoveOption = (index) => {
        // debugger;
        const newOptions = currentField.options.filter((_, i) => i !== index);
        handleChange("options", newOptions);
    };


  // -- form / fields validation
  const isFieldsValid = () => {
      // debugger;
      if (!currentField?.label?.trim()) return false;

      // have to make sure options is not empty here for dropdown
      if (currentField?.fieldType === "Dropdown") {
          const hasOptions = currentField?.options?.length > 0;
          // better not be empty
          const allOptionsFilled = currentField?.options?.every(opt => opt.toString().trim() !== "");

          return hasOptions && allOptionsFilled;
      }

      return true;
  };


  return (
      <Modal
          isVisible={true}    // must be set to true to show ???
          onBackdropPress={onClose}
          style={{ justifyContent: "flex-end", margin: 0 }}
      >

          <View
              className="bg-white rounded-t-xl shadow-lg flex-1 p-4"
              style={{ minHeight: 350, maxHeight: "65%" }}
          >
              <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 20 }}>
                {/* label */}
                <View className="mb-4">
                  <Text className="text-gray-700 mb-2 font-medium">Field Label</Text>
                  <TextInput
                      value={currentField?.label || ''} 
                      onChangeText={(text) => handleChange("label", text)}
                      placeholder="Enter field label"
                      className="border border-gray-300 rounded-lg p-3 text-gray-800"
                  />
                </View>

                {/* fieldtype */}
                <View className="mb-6">
                    <Text className="text-gray-700 mb-2 font-medium">Field Type</Text>
                    <View className="flex-row border border-gray-300 rounded-lg overflow-hidden">
                      {FIELD_TYPES.map((type) => (
                          <TouchableOpacity
                              key={type}
                              onPress={() => handleChange("fieldType", type)}
                              className={`flex-1 h-12 px-3 items-center justify-center ${
                                currentField?.fieldType === type ? "bg-blue-600" : "bg-gray-50"
                              }`}
                          >
                            <Text
                                className={`text-sm text-center ${
                                  currentField?.fieldType === type
                                    ? "text-white font-semibold"
                                    : "text-gray-700"
                                }`}
                                numberOfLines={1}
                                adjustsFontSizeToFit
                                minimumFontScale={0.9}
                              >
                                {type}
                            </Text>
                          </TouchableOpacity>
                      ))}

                    </View>
                </View>

                {/* dropdowns */}
                {currentField?.fieldType === "Dropdown" && (
                    <View className="mb-5">
                        <Text className="text-gray-700 mb-2 font-medium">Dropdown Options</Text>
                        {(currentField?.options || []).map((opt, idx) => (
                            <View key={idx} className="flex-row items-center mb-2">
                                <TextInput className="flex-1 border border-gray-300 rounded-lg p-2 text-gray-800" 
                                    value={opt}
                                    onChangeText={(v) => handleUpdateOption(idx, v)}
                                    // placeholder={`Option ${idx + 1}`}
                                />
                                <TouchableOpacity className="ml-2 p-2 bg-red-100 rounded-lg"
                                    onPress={() => handleRemoveOption(idx)}
                                >
                                    <Ionicons name="trash" size={20} color="#dc2626" />
                                </TouchableOpacity>
                            </View>
                        ))}
                        {/* button to add options */}
                        <TouchableOpacity  className="mt-2 bg-blue-100 p-3 rounded-lg items-center"
                            onPress={handleAddOption}
                        >
                          <Text className="text-blue-600 font-semibold">+ Add Option</Text>
                        </TouchableOpacity>
                    </View>
                )}

                {/* isRequired */}
                <View className="flex-row justify-between items-center mb-2">
                    <Text className="text-gray-700 font-medium">Required</Text>
                    <Switch
                        value={currentField?.isRequired}
                        onValueChange={(val) => handleChange("isRequired", val)}
                    />
                </View>

                {/* isNum - only for text / multiline fields only */}
                {(currentField?.fieldType === "Text" || currentField?.fieldType === "Multiline") && (
                    <View className="flex-row justify-between items-center mb-2">
                      <Text className="text-gray-700 font-medium">Numeric Only</Text>
                      <Switch
                          value={currentField?.isNum}
                          onValueChange={(val) => handleChange("isNum", val)}
                      />
                    </View>
                )}
              </ScrollView>

              {/* field buttons */}
              <View className="flex-row justify-end space-x-3 mt-4">
                  <TouchableOpacity className="bg-gray-200 p-3 rounded-lg flex-1 items-center"
                      onPress={onClose}
                  >
                      <Text className="text-gray-700 font-semibold">Cancel</Text>
                  </TouchableOpacity>

                  {/* save button - check for isFieldsvalid first */}
                  <TouchableOpacity
                      onPress={handleSaveOption}
                      disabled={!isFieldsValid()}
                      className={`p-3 rounded-lg flex-1 items-center ${
                          !isFieldsValid() ? "bg-gray-400" : "bg-blue-600"
                      }`}
                  >
                      <Text className="text-white font-semibold">{"Save"}</Text>
                  </TouchableOpacity>
              </View>
          </View>
      </Modal>
  );
}