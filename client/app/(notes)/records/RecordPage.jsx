import React, { useState, useEffect, useCallback } from "react";
import { View, Text, TouchableOpacity, ActivityIndicator, Alert, ScrollView } from "react-native";
import { useRouter, useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import * as Clipboard from "expo-clipboard";
import { SafeAreaView } from "react-native-safe-area-context";

import { useTabContext } from "./../../../contexts/TabContext";
import recordApi from "./../../../apis/record.api";
import FilterModal from "./FilterModal";
import RecordList from "./RecordList";

export default function RecordPage() {
    const router = useRouter();
    const { selectedForm } = useTabContext();

    const [records, setRecords] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [filters, setFilters] = useState(null);
    const [filterVisible, setFilterVisible] = useState(false);

    const fetchRecords = async (currentForm) => {
        if (!currentForm?.id) return; // just in case form has not been selected
        
        try {
          setIsLoading(true);
          const fetchedRecords = await recordApi.getByFormId(currentForm.id);
          setRecords(fetchedRecords || []);
        } 
        catch (err) {
          console.error("Failed to load records:", err);
          setRecords([]);
        } 
        finally {
          setIsLoading(false);
        }
    };

    // on initial load
    useEffect(() => {
      if (selectedForm?.id) {
          setFilters(null);
          fetchRecords(selectedForm);
      }
    }, [selectedForm?.id]);
    // force reload on every visit
    useFocusEffect(
        useCallback(() => {
            fetchRecords(selectedForm);
        }, [selectedForm?.id])
    );
    // manual refres
    const handleRefresh = () => {
        if (isLoading || !selectedForm?.id) return;
        setFilters(null);
        fetchRecords(selectedForm);
    };

    const applyFilterChanges = async (filterData) => {
        if (!selectedForm?.id || !filterData || filterData.filters?.length === 0) {
            await fetchRecords(selectedForm);
            return;
        }
        try {
            setIsLoading(true);
            const fetchedRecords = await recordApi.filter(selectedForm.id, filterData.filters, filterData.logic || "AND");
            setRecords(fetchedRecords || []);
        } 
        catch (err) {
            console.error("Failed to filter records:", err);
            setRecords([]);
        } 
        finally {
          setIsLoading(false);
        }
    };

    const handleCopyRecord = async (record) => {
        const dataToCopy = {
            recordId: record.id,
            answers: record.answers.map((a) => ({ label: a.label, value: a.value })),
        };
        
        try {
            await Clipboard.setStringAsync(JSON.stringify(dataToCopy, null, 2));
            Alert.alert("Copied!", "Record details copied to clipboard");
        } 
        catch (error) {
            //   console.error("Failed to copy to clipboard:", error);
            Alert.alert("Error", "Failed to copy record detail");
        }
    };

    // -- record handles
    const handleDeleteRecord = (recordId) => {
        Alert.alert("Delete Record", "Confirm to delete?", [
            { text: "Cancel", style: "cancel" },
            {
                text: "Delete",
                style: "destructive",
                onPress: async () => {
                  try {
                      setIsLoading(true);
                      await recordApi.remove(recordId);
                      setRecords((prev) => prev.filter((r) => r.id !== recordId));
                  } 
                  catch (err) {
                      console.error("Failed to delete record:", err);
                      Alert.alert("Error", "Failed to delete record.");
                  } 
                  finally {
                      setIsLoading(false);
                  }
              },
            },
        ]);
    };
    const handleNewRecord = () => { 
        if (selectedForm) {
            router.push({
                pathname: "/records/RecordModal",
                params: { 
                    form: JSON.stringify(selectedForm),
                    formName: selectedForm?.name ?? "New Record"
                }
            });
        }
    };


    // -- filter handlers
    const activeFiltersExist = filters && filters.filters?.length > 0;
    const updateLogic = (newLogic) => {
        if (!filters) return;
        setFilters({ ...filters, logic: newLogic });
    };
    const removeSingleFilter = (index) => {
        if (!filters) return;

        const newFilters = [...filters.filters];
        newFilters.splice(index, 1);
        if (newFilters.length === 0) {
            //debugger;
            setFilters(null);
        }
        else setFilters({ ...filters, filters: newFilters });
    };
    const handleSaveFilters = (newCriteria) => {
        setFilterVisible(false);
        const existingCriteriaList = filters?.filters || [];
        const existingLogic = filters?.logic || "AND";

        if (!newCriteria || newCriteria.filters.length === 0) {
            setFilters(null);
            return;
        }

        setFilters({
            logic: existingLogic,
            filters: [...existingCriteriaList, ...newCriteria.filters],
        });
    };
    const handleApplyFilters = () => {
        if (isLoading) return;

        if (activeFiltersExist) {
            //debugger;
            applyFilterChanges(filters);
        }
        else fetchRecords(selectedForm);
    };


    // just in case, a form was still not selected yet
    if (!selectedForm) {
        return (
            <View className="flex-1 justify-center items-center bg-white">
                <Ionicons name="alert-circle-outline" size={40} color="#9CA3AF" />
                <Text className="mt-2 text-gray-600 text-lg font-semibold">No Form Selected</Text>
                <Text className="text-gray-400 mt-1">Please select a form in the "Forms" tab first.</Text>
            </View>
        );
    }

    return (
        <SafeAreaView className="flex-1">
            <View className="flex-1 px-4">
                {/* header with info and action buttons */}
                <View className="mb-1">
                    <View className="flex-row justify-between items-center">
                        <View className="items-center">
                            <Text className="text-5xl font-extrabold text-gray-400">{records.length}</Text>
                            <Text className="text-gray-500 text-sm font-semibold">Records</Text>
                        </View>

                        {/* show form name */}
                        <Text className="text-2xl font-bold text-gray-800 flex-1 -mt-8 ml-3">{selectedForm.name}</Text>

                        {/* floating action buttons */}
                        <View className="flex-row">
                          <TouchableOpacity onPress={handleNewRecord} disabled={isLoading} className="w-12 h-12 rounded-full bg-green-500 justify-center items-center shadow-lg">
                              <Ionicons name="add" size={26} color="white" />
                          </TouchableOpacity>

                          <TouchableOpacity onPress={handleRefresh} disabled={isLoading} className="w-12 h-12 rounded-full bg-orange-500 justify-center items-center shadow-lg">
                              <Ionicons name={isLoading ? "sync" : "refresh"} size={26} color="white" />
                          </TouchableOpacity>

                          <TouchableOpacity onPress={() => setFilterVisible(true)} disabled={isLoading} className={`w-12 h-12 rounded-full justify-center items-center shadow-lg ${activeFiltersExist ? "bg-blue-500" : "bg-gray-400"}`}>
                              <Ionicons name="filter" size={26} color="white" />
                          </TouchableOpacity>
                        </View>
                    </View>

                    {/*part to show filter criterias */}
                    {/* -------------------------------------------------------------------------------------------------------- */}
                    {activeFiltersExist && (
                    <View className="mt-6 mb-3 bg-blue-50 border border-blue-200 rounded-xl p-5">
                        <View className="flex-row justify-between items-center border-b border-blue-200 pb-2 mb-2">
                            <Text className="font-bold text-blue-800 tracking-wide">
                                Filters ({filters.filters.length} condition{filters.filters.length > 1 ? "s" : ""})
                            </Text>

                            {/* logic toggle buttons on the right */}
                            <View className="flex-row">
                                {["AND", "OR"].map((op) => (
                                    <TouchableOpacity className={`px-3 py-1 rounded-lg ml-2 ${filters.logic === op ? "bg-blue-600" : "bg-blue-200"}`}
                                        key={op}            // for unique dom
                                        onPress={() => updateLogic(op)}
                                        disabled={isLoading}
                                    >
                                        <Text className="text-white">{op}</Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </View>


                        {/* filters list */}
                        {filters.filters.map((f, i) => (
                            // again unique key -still dom
                            <View key={i} className="flex-row justify-between items-center py-1 border-b border-blue-100">
                                <Text className="text-blue-900 flex-1">
                                    {f.label} {f.operator} <Text className="font-bold">"{f.value}"</Text>
                                </Text>
                                <TouchableOpacity
                                    onPress={() => removeSingleFilter(i)}
                                    disabled={isLoading}
                                    className="p-1"
                                >
                                    <Ionicons name="close-circle" size={18} color="#DC2626" />
                                </TouchableOpacity>
                            </View>
                        ))}

                        <TouchableOpacity className="mt-3 w-full bg-blue-600 py-2 rounded-lg items-center justify-center"
                            disabled={isLoading}
                            onPress={handleApplyFilters}
                        >
                            <Text className="text-white font-semibold">Apply Filters</Text>
                        </TouchableOpacity>
                    </View>
                    )}
                    {/* -------------------------------------------------------------------------------------------------------- */}
                </View>

                {/* record List */}
                {isLoading ? (
                    <ActivityIndicator size="large" color="#3B82F6" className="mt-10" />
                ) : (
                    <ScrollView className="flex-1">
                        <RecordList records={records} onCopyRecord={handleCopyRecord} onDeleteRecord={handleDeleteRecord} />
                    </ScrollView>
                )}

                {/* filter modal */}
                {filterVisible && (
                    <FilterModal
                        onClose={() => setFilterVisible(false)}
                        availableFields={selectedForm.fields.filter((f) => ["Text", "Multiline", "Dropdown"].includes(f.fieldType)).map((f) => f)}
                        onSave={handleSaveFilters}   // refactored here
                    />
                )}
            </View>
      </SafeAreaView>
    );
}
