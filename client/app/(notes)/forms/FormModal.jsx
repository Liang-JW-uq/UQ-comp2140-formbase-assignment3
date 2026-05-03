import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";


import FormFieldList from "./FormFieldList";
import FormFieldEditor from "./FormFieldEditor"; 
import formApi from "../../../apis/form.api";

export default function FormModal() {
    const router = useRouter();

    const params = useLocalSearchParams();      // this page is navgated from FormPage
    const parsedForm = JSON.parse(params.form);

    const [form, setForm] = useState(parsedForm);
    const [selectedField, setSelectedField] = useState(null);
    const [isSaving, setIsSaving] = useState(false);

    // -- field editor handlers
    const handleOpenFieldEditor = (field = null) => {
        // debugger;

        // initialize a new field object
        // if null means add else edit an existing one
        setSelectedField(
            field ?? {
                id: `${Date.now()}`,            // need a temp id for each add field
                label: "",
                fieldType: "text",
                options: [],
                isRequired: false,
                isNum: false,     
                addDate: null,
            }
        );
    };
    // -- close editor
    const handleCloseFieldEditor = () => setSelectedField(null);

    const handleSaveField = (updatedField) => {
        setForm((prev) => {
            // debugger;

            const index = prev.fields.findIndex((f) => f.id === updatedField.id);
            const updatedFields = [...prev.fields];
            if (index >= 0) {
                updatedFields[index] = updatedField;
            }
            else updatedFields.push(updatedField);          // if a new field
            
            return { ...prev, fields: updatedFields };
        });

        handleCloseFieldEditor();   // 
    };
    const handleDeleteField = (fieldId) => {
        setForm((prev) => ({
            ...prev,
            fields: prev.fields.filter((f) => f.id !== fieldId),
        }));
    };

    // -- form handlers
    const handleSaveForm = async () => {
        // move checking to button for isFormValid
        // if (!form.name?.trim() || !form.description?.trim()) {
        //     alert("Please fill in both Name and Description.");
        //     return;
        // }

        try {
            // debugger;
            setIsSaving(true);

            if (!form.id) await formApi.insert(form);
            else await formApi.update(form);

            router.back();
        } 
        catch (err) {
            // console.error("Failed to save form:", err);
            alert("Error saving form. Try again.");
        } 
        finally {
            setIsSaving(false);
        }
    };

    // ---- form validation  ----
    const isFormValid = form.name?.trim() && form.description?.trim();

    return (
        <View className="flex-1 bg-slate-200 p-6">
            {/* name */}
            <View className="mb-4">
                <Text className="text-gray-600 mb-1 font-medium">Name</Text>
                <TextInput className="border border-gray-300 rounded-lg px-3 py-2 bg-gray-50 text-gray-900"
                    value={form.name}
                    onChangeText={(text) => setForm(prev => ({ ...prev, name: text }))}
                    placeholder="Enter form name"
                />
            </View>

            {/* desc */}
            <View className="mb-6">
                <Text className="text-gray-600 mb-1 font-medium">Description</Text>
                <TextInput className="border border-gray-300 rounded-lg px-3 py-2 bg-gray-50 text-gray-900"
                    value={form.description}
                    onChangeText={(text) => setForm(prev => ({ ...prev, description: text }))}
                    placeholder="Enter form description"
                    multiline
                    numberOfLines={4}
                    textAlignVertical="top"
                />
            </View>

            {/* list of fields header */}
            <View className="flex-row justify-between items-center mb-2">
                <Text className="text-gray-700 font-semibold text-base">Fields</Text>
                {/* button to add fields */}
                <TouchableOpacity className="p-2 bg-blue-600 rounded-full"
                    onPress={() => handleOpenFieldEditor(null)}
                >
                    <Ionicons name="add" size={20} color="white" />
                </TouchableOpacity>
            </View>

            {/* fields list */}
            <View className="flex-1">
                <FormFieldList
                    fields={form.fields}
                    onEdit={(field) => handleOpenFieldEditor(field)}
                    onDelete={handleDeleteField}
                />
            </View>

            {/* field modal */}
            {selectedField && (
                <FormFieldEditor
                    field={selectedField}
                    onSave={handleSaveField}
                    onClose={handleCloseFieldEditor}
                />
            )}

            {/* form Buttons */}
            <View className="flex-row mt-4 space-x-3">
                <TouchableOpacity className="flex-1 bg-gray-200 p-3 rounded-lg items-center"
                    onPress={() => router.back()}
                >
                    <Text className="text-gray-700 font-semibold">Close</Text>
              </TouchableOpacity>
              <TouchableOpacity className={`flex-1 p-3 rounded-lg items-center ${isSaving || !isFormValid ? "bg-gray-400" : "bg-blue-600" }`}
                  onPress={handleSaveForm}
                  disabled={isSaving || !isFormValid}        
              >
                  <Text className="text-white font-semibold">Save Form</Text>
              </TouchableOpacity>
            </View>
        </View>
    );
}
