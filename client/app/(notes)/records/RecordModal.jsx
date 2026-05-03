import React, { useState } from "react";
import {
    View,
    Text,
    TextInput,
    Button,
    TouchableOpacity,
    Image,
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    ActivityIndicator, // Re-added for loading state
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import * as Location from "expo-location";
import * as ImagePicker from "expo-image-picker";
import * as FileSystem from "expo-file-system/legacy";
import DropDownPicker from "react-native-dropdown-picker"; 

import recordApi from "../../../apis/record.api"; // record api

export default function RecordModal() {
    const { form } = useLocalSearchParams();
    const router = useRouter();

    const parsedForm = form ? JSON.parse(form) : null;  // rmb to parse back into an object first
    const fields = parsedForm?.fields || [];

    const [answers, setAnswers] = useState({});         // for field answers
    const [errors, setErrors] = useState({});           // for managing validation errors
    const [dropdownOpen, setDropdownOpen] = useState({});
    const [isSaving, setIsSaving] = useState(false); 

    const [isLoadingLocation, setIsLoadingLocation] = useState(false); // loading state for location

    // --- handle change ---
    const handleChange = (fieldId, value) => {
        setAnswers((prev) => ({ ...prev, [fieldId]: value }));
        setErrors((prev) => ({ ...prev, [fieldId]: false }));
    };

    // --- handle location capture ---
    const handleCaptureLocation = async (fieldId) => {
        try {
            setIsLoadingLocation(true); // start spinner

            const { status } = await Location.requestForegroundPermissionsAsync();
            // --- to check ???
            // if (status !== "granted") {
            //     Alert.alert("Permission denied", "Cannot access location");
            //     return;
            // }

            const loc = await Location.getCurrentPositionAsync({});
            // will store in firebase as an object { lat, lng }
            handleChange(fieldId, {
                lat: loc.coords.latitude,
                lng: loc.coords.longitude,
            });
        } 
        catch (err) {
            Alert.alert("Error", "Failed to get location");
        } 
        finally {
            setIsLoadingLocation(false); // stop spinner
        }
    };

    // --- handle media pick ---
    const handlePickMedia = async (fieldId) => {
        // imagepickerasset from imagepicker

        try {
            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ImagePicker.MediaTypeOptions.Images,    // WORKS, NOT SURE WHY ????
                quality: 1,
            });

            if (!result.canceled && result.assets?.length > 0) {
                const uri = result.assets[0].uri;       // return as file://.....
                const filename = uri.split("/").pop();  // need only the file name at the end

                // app private storage directory - sanboxed ??? not sure
                const destPath = `${FileSystem.documentDirectory}${filename}`;

                await FileSystem.copyAsync({ from: uri, to: destPath });
                handleChange(fieldId, destPath);
            } 
        }
        catch(err) {
            Alert.alert("Error saving image")
        }
        finally {
        }
    };

    // --- handle submit ---
    const handleSubmit = async () => { // Made async to handle API call
        if (isSaving) return;

        // debugger;
        // loop thru fields an push erorrs into array for checking and display
        const newErrors = {};
        fields.forEach((f) => {
            const val = answers[f.id];

            // isRequired check
            if (f.isRequired && (val === undefined || val === "" || val === null)) {
                newErrors[f.id] = "Required";
            }
            // isnum check
            if (
                (f.fieldType === "Text" || f.fieldType === "Multiline") &&
                f.isNum &&
                val !== undefined &&
                val !== "" &&
                isNaN(val)
            ) {
                newErrors[f.id] = "Must be a number";
            }
        });

        // -- looping over errors array and check for actual field throwing error - optional
        // debugger;
        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            const messages = Object.keys(newErrors).map((fid) => {
                const field = fields.find((f) => f.id === fid);
                return `${field.label}: ${newErrors[fid]}`;
            });

            // maybe a little distracting and unncessary
            // Alert.alert("Validation Error", messages.join("\n"));
            return;
        }


        // -- build record json data for api save
        // debugger;
        const recordData = {
            formId: parsedForm.id,
            // formName: parsedForm.name,
            // formDescription: parsedForm.description,
            answers: fields.map((f) => ({
                id: f.id, // Using field ID
                // recordId: "", 
                label: f.label,
                fieldType: f.fieldType,
                value: answers[f.id],   // 
                isNum: f.isNum,
                isRequired: f.isRequired,
            })),
        };

        // debugger;
        try {
            setIsSaving(true);           

            await recordApi.insert(recordData);             

            // // If refreshForms was passed from FormPage, call it here
            // if (typeof refreshForms === 'function') {
            //     await refreshForms();
            // }
            router.back();
            
        } 
        catch (err) {
            // console.error("Failed to save record:", err);
            Alert.alert("Error", "Failed to save record. Try again.");
        } 
        finally {
            setIsSaving(false);
        }
    };

    if (!parsedForm) return null;


    // --- dynamic render field ---
    // tailwind forms styling
    // https://flowbite.com/docs/components/forms/
    const renderField = ({ item: f }) => {

        // array holding all isRequired/ isNum validation
        const hasError = errors[f.id];

        return (
            <View key={f.id} style={{ marginBottom: 16 }}>
                {/* labes will display read if errors[f.id] */}
                <Text
                    className={`font-medium mb-2 ${
                        hasError ? "text-red-600" : "text-gray-900"
                    }`}
                >
                    {f.label}
                    {f.isRequired && <Text className="text-red-500">*</Text>}
                </Text>

                {/* dynamic text fields */}
                {f.fieldType === "Text" && (
                    <>
                        <TextInput
                            value={answers[f.id] || ""}
                            onChangeText={(text) => handleChange(f.id, text)}
                            placeholder={f.label}
                            keyboardType={f.isNum ? "numeric" : "default"}
                            className={`border rounded-lg px-3 py-2 ${
                                hasError
                                    ? "border-red-500 focus:border-red-500"
                                    : "border-gray-300 focus:border-blue-500"
                            }`}
                        />

                        {/* will show isNum error, to distinguish from the required error */}
                        {errors[f.id] === "Must be a number" && (
                            <Text className="text-red-500 text-sm mt-1">
                                Must be a number
                            </Text>
                        )}
                    </>
                )}

                {f.fieldType === "Multiline" && (
                    <TextInput
                        value={answers[f.id] || ""}
                        onChangeText={(text) => handleChange(f.id, text)}
                        placeholder={f.label}
                        multiline
                        textAlignVertical="top"
                        className={`border rounded-lg p-3 h-24 ${
                            hasError
                                ? "border-red-500 focus:border-red-500"
                                : "border-gray-300 focus:border-blue-500"
                        }`}
                    />
                )}

                {f.fieldType === "Dropdown" && (
                    <View
                        className={`rounded-lg ${
                            hasError ? "border border-red-500 bg-red-50" : "border border-gray-300"
                        }`}
                    >
                        <DropDownPicker
                            open={dropdownOpen[f.id]}
                            value={answers[f.id]}
                            items={f.options.map((o) => ({ label: o, value: o }))}
                            setOpen={(open) =>
                                setDropdownOpen((prev) => ({ ...prev, [f.id]: open }))
                            }
                            setValue={(callback) =>
                                handleChange(f.id, callback(answers[f.id]))
                            }
                            placeholder="Select an option"
                            listMode="MODAL"
                            style={{ borderColor: "transparent", backgroundColor: "transparent" }} // let Tailwind handle styling
                            dropDownContainerStyle={{
                                borderColor: hasError ? "red" : "#ccc",
                            }}
                        />
                    </View>
                )}

                {f.fieldType === "Location" && (
                    <TouchableOpacity
                        onPress={() => handleCaptureLocation(f.id)}
                        disabled={isLoadingLocation}
                        className={`py-2 rounded-lg items-center ${
                            hasError ? "bg-red-600 border border-red-700" : "bg-blue-600"
                        }`}
                    >
                        {isLoadingLocation ? (
                            <ActivityIndicator color="#fff" />
                        ) : (
                            <Text className="text-white font-semibold">
                                {answers[f.id]
                                    ? `Lat: ${answers[f.id].lat}, Lng: ${answers[f.id].lng}`
                                    : "Capture Location"}
                            </Text>
                        )}
                    </TouchableOpacity>
                )}

                {f.fieldType === "Media" && (
                    <View>
                        <TouchableOpacity
                            onPress={() => handlePickMedia(f.id)}
                            className={`py-2 rounded-lg items-center ${
                                hasError ? "bg-red-600 border border-red-700" : "bg-blue-600"
                            }`}
                        >
                            <Text className="text-white font-semibold">Pick an Image</Text>
                        </TouchableOpacity>

                        {answers[f.id] && (
                            <Image
                                source={{ uri: answers[f.id] }}
                                className={`w-[100px] h-[100px] mt-2 rounded-lg ${
                                    hasError ? "border-2 border-red-500" : ""
                                }`}
                            />
                        )}
                    </View>
                )}
            </View>
        );
    };


    return (
        <KeyboardAvoidingView
            className="flex-1 bg-white"
            behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
            <View style={{ flex: 1, padding: 16 }}>
                <ScrollView
                    contentContainerStyle={{ paddingBottom: 80 }}
                    keyboardShouldPersistTaps="handled"
                >
                    {fields.map((f) => renderField({ item: f }))}
                </ScrollView>

                {/* save button */}
                <TouchableOpacity
                    className={`rounded-lg p-4 mb-5 ${
                        isSaving
                            ? "bg-gray-400"
                            : "bg-blue-600 active:bg-blue-700"
                    }`}
                    onPress={handleSubmit}
                    disabled={isSaving}
                >
                    {isSaving ? (
                        <ActivityIndicator color="white" />
                    ) : (
                        <Text className="text-white text-center font-semibold text-base">
                            Save Record
                        </Text>
                    )}
                </TouchableOpacity>
            </View>
        </KeyboardAvoidingView>
    );
}