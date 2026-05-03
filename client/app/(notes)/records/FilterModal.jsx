import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, ScrollView, Alert } from "react-native";
import Modal from "react-native-modal";
import DropDownPicker from 'react-native-dropdown-picker'; 

export default function FilterModal({ onClose, availableFields = [], onSave }) {
    
    const [filter, setFilter] = useState({ field: "", operator: "eq", value: "" });    // a temp for store criterias
    const [openPicker, setOpenPicker] = useState(false); 
    
    // this is from the parent page but only for types Text or Multiline
    const dropdownItems = availableFields.map(field => ({
        label: field.label || field,
        value: field.label || field
    }));

    // function to update filter
    const updateFilter = (key, value) => {
        setFilter(prev => ({ ...prev, [key]: value }));
    };

    const handleSave = () => {
        if (!filter.field || !filter.operator || filter.value.toString().trim() === '') {
             Alert.alert("Cannot Save", "Please define a complete filter condition (Field, Operator, and Value).");
             return;
        }

        const apiFilter = {
            label: filter.field, 
            operator: filter.operator,
            value: filter.value
        };

        onSave({ filters: [apiFilter] });
        onClose();
    };

    // selected field is numeric ?
    const selectedField = availableFields.find(f => f.label === filter.field || f === filter.field);
    const isNumeric = selectedField?.isNum === true;

    // set operation choices based on string or number types
    const operatorOptions = isNumeric
        ? ["eq", "gt", "gte", "lt", "lte"]
        : ["eq", "contains", "startswith"];

    // form modal validation
    const isFiltersValid =
        filter.field.trim() !== "" &&
        filter.operator.trim() !== "" &&
        filter.value.toString().trim() !== "";
    

    return (
        <Modal
            isVisible={true}
            onBackdropPress={onClose}
            style={{ justifyContent: "flex-end", margin: 0 }}
            avoidKeyboard={true}
        >
            <View className="bg-white p-4 rounded-t-2xl max-h-[80%]" style={{ zIndex: 10 }}>
                <Text className="text-lg font-bold mb-2">Add Filter Criteria</Text>

                <Text className="text-sm text-gray-500 mb-4">
                   Select a field, operator and enter a value:
                </Text>
                
                <ScrollView className="mb-4">
                    <View className="border border-gray-300 rounded-lg p-3 mb-3" style={{ zIndex: 20 }}>
                        
                        {/* field selection  */}
                        <Text className="font-semibold text-gray-600 mb-1">Field (Label)</Text>
                        
                        <DropDownPicker
                            open={openPicker}
                            value={filter.field} 
                            items={dropdownItems} 
                            setOpen={setOpenPicker} 

                            setValue={(valueCallback) => {
                                const newValue = valueCallback(filter.field);
                                const newField = availableFields.find(f => f.label === newValue || f === newValue);
                                const isNum = newField?.isNum === true;
                                // reset operatorx when field changes
                                setFilter(prev => ({ 
                                    ...prev, 
                                    field: newValue,
                                    operator: isNum ? "eq" : "eq",
                                    value: ""
                                }));
                            }} 
                            placeholder="Select a field..."
                            style={{ borderColor: '#D1D5DB' }}
                            containerStyle={{ height: openPicker ? 200 : 40, marginBottom: 12 }}
                            zIndex={1000} 
                            listMode="SCROLLVIEW" 
                        />

                        {/* operator selection */}
                        <Text className="font-semibold text-gray-600 mt-2 mb-1">Operator</Text>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-2">
                            {operatorOptions.map((op) => (
                                <TouchableOpacity
                                    key={op}
                                    onPress={() => updateFilter("operator", op)}
                                    className={`px-3 py-1 rounded-full border mr-2 ${
                                        filter.operator === op ? "bg-blue-500" : "bg-gray-100"
                                    }`}
                                >
                                    <Text className={filter.operator === op ? "text-white" : "text-gray-700"}>{op}</Text>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>

                        <Text className="font-semibold text-gray-600 mt-2 mb-1">Value</Text>
                        <TextInput className="border border-gray-300 rounded-lg px-3 py-2"
                            value={filter.value}
                            onChangeText={(text) => updateFilter("value", text)}
                            placeholder="Enter value"
                            keyboardType={isNumeric ? "numeric" : "default"}
                        />
                    </View>
                </ScrollView>
                

                {/* Save/Close Button */}
                <TouchableOpacity className={`py-3 rounded-lg ${isFiltersValid ? 'bg-blue-500' : 'bg-gray-300'}`}
                    onPress={handleSave}
                    disabled={!isFiltersValid}
                >
                    <Text className="text-center text-white font-bold">Save Criteria</Text>
                </TouchableOpacity>
            </View>
        </Modal>
    );
}
