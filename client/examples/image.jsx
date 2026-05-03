import React, { useState } from "react";
import { View, Image, Button, Alert, StyleSheet, Dimensions } from "react-native";
import * as ImagePicker from "expo-image-picker";
import * as FileSystem from "expo-file-system/legacy"; // legacy API for copyAsync

const { height } = Dimensions.get("window");

// Simulated POCO (Plain Old Class Object) storage
let ImageRecord = null;

export default function App() {
  const [photoUri, setPhotoUri] = useState(null);
  const [savedUri, setSavedUri] = useState(null);

  async function pickImage() {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        quality: 1,
      });

      if (!result.canceled && result.assets?.length > 0) {
        setPhotoUri(result.assets[0].uri);
      } else {
        Alert.alert("No image selected");
      }
    } catch (err) {
      Alert.alert("Pick failed", err.message);
    }
  }
async function saveImage() {
  try {
    if (!photoUri) {
      Alert.alert("No image to save");
      return;
    }

    // Extract file extension from the original URI
    const originalUri = photoUri;
    const match = /\.(\w+)$/.exec(originalUri);
    const ext = match ? match[1] : "jpg"; // default to jpg if unknown

    // Destination path with same extension
    const destUri = FileSystem.documentDirectory + `photo_${Date.now()}.${ext}`;

    // Copy file
    await FileSystem.copyAsync({ from: originalUri, to: destUri });

    // Save into our simulated POCO
    ImageRecord = {
      id: Date.now(),
      filePath: destUri,
      fileType: ext,
      createdAt: new Date().toISOString(),
    };

    Alert.alert("✅ Saved!", `Stored temporarily:\n${destUri}`);
    console.log("Saved to POCO:", ImageRecord);
  } catch (err) {
    Alert.alert("❌ Save failed", err.message);
  }
}
  async function saveImage2() {
    try {
      if (!photoUri) {
        Alert.alert("No image to save");
        return;
      }

      const destUri = FileSystem.documentDirectory + `photo_${Date.now()}.jpg`;
      await FileSystem.copyAsync({ from: photoUri, to: destUri });

      // Save into our POCO
      ImageRecord = {
        id: Date.now(),
        filePath: destUri,
        createdAt: new Date().toISOString(),
      };

      Alert.alert("✅ Saved!", `Stored temporarily:\n${destUri}`);
      console.log("Saved to POCO:", ImageRecord);
    } catch (err) {
      Alert.alert("❌ Save failed", err.message);
    }
  }

  async function loadImage() {
    try {
      if (!ImageRecord || !ImageRecord.filePath) {
        Alert.alert("No saved image in POCO");
        return;
      }

      // Verify if the file still exists
      const fileInfo = await FileSystem.getInfoAsync(ImageRecord.filePath);
      if (!fileInfo.exists) {
        Alert.alert("❌ File not found at path", ImageRecord.filePath);
        return;
      }

      setSavedUri(ImageRecord.filePath);
      Alert.alert("✅ Loaded from POCO", ImageRecord.filePath);
    } catch (err) {
      Alert.alert("Load failed", err.message);
    }
  }

  return (
    <View style={styles.container}>
      {/* Top section: selected photo */}
      {photoUri ? (
        <Image source={{ uri: photoUri }} style={styles.image} />
      ) : (
        <View style={styles.placeholder} />
      )}

      {/* Buttons row */}
      <View style={styles.row}>
        <Button title="Pick Image" onPress={pickImage} />
        <Button title="Save Image" onPress={saveImage} />
        <Button title="Load Saved" onPress={loadImage} />
      </View>

      {/* Bottom section: loaded image from POCO */}
      {savedUri && (
        <View style={{ marginTop: 30 }}>
          <Image source={{ uri: savedUri }} style={styles.savedImage} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#fff", justifyContent: "center" },
  image: {
    width: "100%",
    height: height / 2,
    borderRadius: 10,
    resizeMode: "contain",
    marginBottom: 20,
  },
  savedImage: {
    width: "100%",
    height: height / 4,
    borderRadius: 10,
    resizeMode: "contain",
  },
  placeholder: {
    borderWidth: 3,
    borderRadius: 10,
    borderColor: "#999",
    borderStyle: "dashed",
    width: "100%",
    height: height / 2,
    marginBottom: 20,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
});
