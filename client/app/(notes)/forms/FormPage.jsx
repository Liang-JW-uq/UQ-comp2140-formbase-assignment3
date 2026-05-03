import React, { useState, useEffect, useCallback } from "react";
import { View, Text, TouchableOpacity, ActivityIndicator, Alert, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import FormList from "./FormList";
import formApi from "./../../../apis/form.api";

import { useTabContext } from "./../../../contexts/TabContext";

export default function FormPage() {
    const router = useRouter();
    const { selectedForm, setSelectedForm } = useTabContext();

    const [forms, setForms] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    const fetchForms = async () => {
        try {
            setIsLoading(true);
            const data = await formApi.get();
            setForms(data);

            if (data.length > 0 && !selectedForm) {
                // console.log("selected:", data[0].name);
                setSelectedForm(data[0]);
            }
        } 
        catch (err) {
            console.error("Failed to fetch forms:", err);
            setForms([]);
        } 
        finally {
            setIsLoading(false);
        }
    };

    // on initial load
    useEffect(() => {
        fetchForms();
    }, []);
    // ensure load on every visit
    useFocusEffect(
        useCallback(() => {
            fetchForms();
        }, [])
    );
    // manual refres
    const handleRefresh = () => {
        if (!isLoading) {
            fetchForms();
        }
    };


    const handleEditForm = (form) => {
        router.push({
            pathname: "/(notes)/forms/FormModal",
            params: { form: JSON.stringify(form) },
        });
    };
    const handleAddForm = () => {
        router.push({
            pathname: "/(notes)/forms/FormModal",
            params: { form: JSON.stringify({ name: "", title: "", description: "", fields: [] }) },
        });
    };
    const handleDeleteForm = (form) => {
        Alert.alert(
        "Delete Form",
        `Confirm to delete?`,
        [
            { text: "Cancel", style: "cancel" },
            {
                text: "Delete",
                style: "destructive",
                onPress: async () => {
                    try {
                        setIsLoading(true);
                        await formApi.remove(form.id);

                        await fetchForms();
                    } 
                    catch (err) {
                        Alert.alert("Error", "Failed to delete form");
                    } 
                    finally {
                        setIsLoading(false);
                    }
                }
            }
        ]
        );
    };


    const handleViewRecords = (form) => {
        // rmb to set the selected form in context
        setSelectedForm(form);
        router.push({
            pathname: "/(notes)/records/RecordPage",
        });
    };

    return (
        <SafeAreaView className="flex-1">
            <View className="flex-1 px-4">
                {/* header with info and action buttons */}
                <View className="mb-1">
                    <View className="flex-row justify-between items-center">
                        {/* Form Count */}
                        <View className="items-center">
                            <Text className="text-5xl font-extrabold text-gray-400">{forms.length}</Text>
                            <Text className="text-gray-500 text-sm font-semibold">Forms</Text>
                        </View>

                        {/* floating action buttons */}
                        <View className="flex-row">
                            <TouchableOpacity className="w-12 h-12 rounded-full bg-green-500 justify-center items-center shadow-lg"
                                onPress={handleAddForm}
                                disabled={isLoading}
                            >
                                <Ionicons name="add" size={26} color="white" />
                            </TouchableOpacity>
                            <TouchableOpacity className="w-12 h-12 rounded-full bg-orange-500 justify-center items-center shadow-lg"
                                onPress={handleRefresh}
                                disabled={isLoading}
                            >
                                <Ionicons name={isLoading ? "sync" : "refresh"} size={26} color="white" />
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>

                {/* form List */}
                {isLoading ? (
                    <ActivityIndicator size="large" color="#3B82F6" className="mt-10" />
                ) : (
                    <ScrollView className="flex-1">
                        <FormList
                            forms={forms}
                            onEditForm={handleEditForm}
                            onDeleteForm={handleDeleteForm}
                            onViewRecords={handleViewRecords}
                        />
                    </ScrollView>
                )}
            </View>
        </SafeAreaView>
    );
}
