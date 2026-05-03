RUNNING APP
=====================================
api
-------
CMD: node index.js  ---- start on port 8000

emulator
-------
Start Android Studio and start up a AVD

client
-------
CMD: npx expo start -c




REFERENCES
======================================
react-native-modal
------------------
--- https://medium.com/@darlingtonkimbi/bottom-sheet-modal-in-react-native-556b66562aeb


react-native-dropdown-picker
----------------------------------
--- https://hossein-zare.github.io/react-native-dropdown-picker-website/docs/usage

react-native-swiper
----------------------------------
--- https://www.waldo.com/blog/react-native-swiper

expo-file-system - saving image
-----------------------------------
-- https://www.farhansayshi.com/post/how-to-save-files-to-a-device-folder-using-expo-and-react-native/

tailwind classes for stylinh
------------------------------------
--- https://tailwindcss.com/docs/display
--- https://flowbite.com/docs/components/forms/


AI QUESTIONS
=======================================


1. How do i trigger the useEffect to load my initial data on every visit of the page
    -- should have useCallback / useEffectFocus

Triggering a **React Native** component to load initial data every time the screen is visited, as opposed to only when it mounts, is a common task. Since a component mounted within a **navigation stack** often doesn't unmount when you navigate away, the standard `useEffect` with an empty dependency array (`[]`) won't re-run.

The best way to handle this is by using the **`useFocusEffect`** hook provided by **React Navigation**.

## Using `useFocusEffect`

The `useFocusEffect` hook runs its callback function every time the screen comes into focus.

```javascript
import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, ActivityIndicator } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';

function DataFetchingScreen({ navigation }) {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Define the data fetching logic inside a useCallback
  const fetchData = useCallback(async () => {
    console.log('Fetching data...');
    setIsLoading(true);
    // Simulate an API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    const newData = `Data loaded at ${new Date().toLocaleTimeString()}`;
    setData(newData);
    setIsLoading(false);
  }, []); // Empty dependency array means this function is created once

  // Use useFocusEffect to trigger the data fetch
  useFocusEffect(
    // The callback must return a cleanup function (optional)
    useCallback(() => {
      // 1. Logic to run when the screen is focused
      fetchData();

      // 2. Optional cleanup function when the screen loses focus
      return () => {
        console.log('Screen is blurring. Perform cleanup if necessary.');
        // e.g., Cancel pending API requests
      };
    }, [fetchData]) // Dependency array ensures the callback re-runs if 'fetchData' changes
  );

  // ... rest of the component
  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" />
        <Text>Loading data...</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, padding: 20 }}>
      <Text style={{ fontSize: 18, marginBottom: 10 }}>
        **Latest Data:**
      </Text>
      <Text style={{ fontSize: 24, fontWeight: 'bold' }}>{data}</Text>
      <Text style={{ marginTop: 20, fontStyle: 'italic' }}>
        *Navigate away and back to see the data reload.*
      </Text>
    </View>
  );
}
```

-----

## Why This Approach Works

1.  **`useFocusEffect`**: This hook is designed to run its side-effect logic whenever the component is **focused** (navigated to) and to run a cleanup function when it is **blurred** (navigated away from).
2.  **`useCallback` (Outer)**: The callback function passed to `useFocusEffect` **must be wrapped in `useCallback`**. If you don't, the function will be recreated on every render, causing the effect to run on *every render* instead of just on focus.
3.  **`useCallback` (Inner/`fetchData`)**: By defining your actual data-fetching logic inside a `useCallback` (like `fetchData`) and passing it to the dependency array of the outer `useCallback`, you ensure the effect only re-runs when the function *itself* changes (which in this case, it won't, due to the empty dependency array `[]` on `fetchData`), keeping the logic clean and optimized.

This pattern effectively replaces the behavior of `componentDidMount` (which `useEffect` mimics) with a hook that tracks the screen's focus state, achieving the desired **"on every visit"** load.


========================
2. How do i save the an image locally using expo-image-picker
    -- should be using expo-file-system to save to a different location

Using **`expo-image-picker`** provides a temporary URI for the selected image, which is sufficient for most use cases, especially for direct API upload. You only need to use **`expo-file-system`** if you need to *permanently* save the image within your app's sandboxed storage or move it to the device's public photo library.

Here is how to handle both scenarios:

-----

## 1\. Uploading the Image File to an API (Most Common)

The most efficient way to get the image to an API is to skip saving it locally and immediately use the temporary local URI provided by `expo-image-picker` to create a `FormData` object for upload.

### Step 1: Pick the Image

```javascript
import * as ImagePicker from 'expo-image-picker';

const pickImage = async () => {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Images,
    allowsEditing: true, // Optional: allow user to crop
    quality: 1, // High quality
  });

  if (!result.canceled && result.assets && result.assets.length > 0) {
    // The URI for the selected image on the device
    const imageUri = result.assets[0].uri;
    await uploadImageToApi(imageUri);
  }
};
```

### Step 2: Upload using `FormData`

To upload a file, you'll use the standard `fetch` API along with the `FormData` interface, which correctly formats the request for a file upload endpoint.

```javascript
const uploadImageToApi = async (uri) => {
  const apiUrl = 'YOUR_API_ENDPOINT_HERE'; // e.g., 'https://api.myserver.com/upload'
  const filename = uri.split('/').pop();
  
  // 1. Create a FormData object
  const formData = new FormData();
  
  // 2. Append the file with the necessary metadata
  // The 'photo' field name must match what your API expects!
  formData.append('photo', {
    uri: uri,
    name: filename,
    type: 'image/jpeg', // Adjust MIME type if necessary (e.g., image/png)
  });

  try {
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        // Do NOT manually set Content-Type header when using FormData, 
        // fetch handles the multipart/form-data boundary for you.
        'Accept': 'application/json',
        // Include authentication headers if required
        // 'Authorization': `Bearer ${token}`, 
      },
      body: formData,
    });

    const result = await response.json();
    console.log('Upload successful:', result);
    // You typically save the API's returned file path/URL to your database here
    return result; 
  } catch (error) {
    console.error('Upload failed:', error);
    throw error;
  }
};
```

-----

## 2\. Saving the Image to a New Local Location

If you need to move the image from the temporary `ImagePicker` location to a more permanent, specific storage location **within your app's sandbox** (like a custom folder), you use **`expo-file-system`**'s `copyAsync` method.

Note that `FileSystem.documentDirectory` is the permanent storage for your app, and its contents are **not** accessible to the user via their photo gallery or file manager.

### Step 1: Define the Destination

```javascript
import * as FileSystem from 'expo-file-system';

// Define a directory path inside the app's permanent document directory
const CUSTOM_IMAGE_DIR = `${FileSystem.documentDirectory}MyCustomAppImages/`;

// Helper to ensure the directory exists
const ensureDirExists = async () => {
  const dirInfo = await FileSystem.getInfoAsync(CUSTOM_IMAGE_DIR);
  if (!dirInfo.exists) {
    console.log("Image directory doesn't exist, creating...");
    await FileSystem.makeDirectoryAsync(CUSTOM_IMAGE_DIR, { intermediates: true });
  }
};
```

### Step 2: Copy the File

After picking the image, use `copyAsync` to move it to the custom folder.

```javascript
const saveImageToCustomFolder = async (tempUri) => {
  await ensureDirExists();

  // Create a unique filename for the new file
  const filename = `${new Date().getTime()}_${tempUri.split('/').pop()}`;
  const newPath = CUSTOM_IMAGE_DIR + filename;

  try {
    await FileSystem.copyAsync({
      from: tempUri, // The temporary URI from ImagePicker
      to: newPath,   // The new permanent location
    });

    console.log('Image successfully saved to:', newPath);
    return newPath; // This is the new local URI you should save to state/AsyncStorage
  } catch (e) {
    console.error('Error saving image:', e);
    throw e;
  }
};

// Example usage combined with ImagePicker
const pickAndSaveImage = async () => {
  const result = await ImagePicker.launchImageLibraryAsync({ /* options */ });
  if (!result.canceled && result.assets && result.assets.length > 0) {
    const newLocalUri = await saveImageToCustomFolder(result.assets[0].uri);
    // You now have a permanent URI: newLocalUri
    // You can then upload this 'newLocalUri' to your API if desired, 
    // or save it to your local database for display later.
  }
};
```

This video will walk you through setting up an app to select and upload an image using Expo's FileSystem and fetch APIs: [React Native Image Upload with Expo and PHP](https://www.youtube.com/watch?v=pBEYprNAs4c).
http://googleusercontent.com/youtube_content/0

========================
3. How to i use/populate a dropdown options using react-native-dropdown-picker

To use and populate dropdown options with `react-native-dropdown-picker`, you primarily use three props: `items`, `setItems`, and `setValue`. The core idea is that the options you display are held in an array state, and the currently selected value is held in a separate state.

Here is a complete example and breakdown:

### Installation

First, ensure you have the library installed:

```bash
npm install react-native-dropdown-picker
# or
yarn add react-native-dropdown-picker
```

-----

## Example Implementation

```javascript
import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import DropDownPicker from 'react-native-dropdown-picker';

const DropdownExample = () => {
  // 1. State for controlling whether the dropdown is open/closed
  const [open, setOpen] = useState(false);

  // 2. State for holding the currently selected value
  const [value, setValue] = useState(null);

  // 3. State for holding the list of options (items)
  const [items, setItems] = useState([
    { label: 'Apple 🍎', value: 'apple' },
    { label: 'Banana 🍌', value: 'banana' },
    { label: 'Cherry 🍒', value: 'cherry' },
    { label: 'Date 🌴', value: 'date' },
  ]);

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Select a Fruit:</Text>
      <DropDownPicker
        // State for opening/closing the dropdown
        open={open}
        setOpen={setOpen}

        // State for the selected value
        value={value}
        setValue={setValue}

        // State for the list of items (options)
        items={items}
        setItems={setItems}

        // Optional props for configuration
        placeholder="Select an item"
        style={styles.dropdown}
        containerStyle={styles.containerStyle}
        zIndex={3000} // Important for making the dropdown appear above other elements
        zIndexInverse={1000}
      />
      
      <Text style={styles.result}>
        Selected Value: {value ? value.toUpperCase() : 'None'}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
    // Add flex: 1 or a specific height to ensure the dropdown has space to expand
    flex: 1, 
  },
  label: {
    fontSize: 16,
    marginBottom: 10,
    fontWeight: 'bold',
  },
  dropdown: {
    backgroundColor: '#fafafa',
    borderColor: '#ccc',
  },
  containerStyle: {
    height: 40,
    marginBottom: 20,
  },
  result: {
    marginTop: 30,
    fontSize: 18,
  },
});

export default DropdownExample;
```

-----

## Key Concepts and Props

| Prop | Type | Description | Purpose |
| :--- | :--- | :--- | :--- |
| **`items`** | `Array<Object>` | The array of objects that defines your dropdown options. | **Populates the Dropdown** |
| **`setItems`** | `Function` | The setter function for the `items` state. | Allows the dropdown to internally filter/sort options. |
| **`value`** | `String` or `Array` | The currently selected value(s). | **Retrieves the Selected Value** |
| **`setValue`** | `Function` | The setter function for the `value` state. | Updates the selected value when an option is tapped. |
| **`open`** | `Boolean` | Controls whether the dropdown is open or closed. | Manages the dropdown's visibility. |
| **`setOpen`** | `Function` | The setter function for the `open` state. | Toggles the dropdown's state. |

### The `items` Array Format

The `items` array is what you use to **populate** the dropdown. Each object **must** have a `label` and a `value` property:

  * **`label`**: The text displayed to the user in the dropdown list.
  * **`value`**: The actual data point you want to retrieve/save when this option is selected.

<!-- end list -->

```javascript
[
  { label: 'Display Text', value: 'data_key' },
  { label: 'Another Choice', value: 'another_key' },
  // ... more options
]
```

### Important Notes

1.  **State Management**: `react-native-dropdown-picker` requires all three pieces of state (`open`, `value`, `items`) and their respective setters (`setOpen`, `setValue`, `setItems`) to function correctly.
2.  **`zIndex`**: If your dropdown options are hidden behind other components on your screen, you likely need to set a high `zIndex` on the `DropDownPicker` component to ensure the list expands above everything else.
3.  **`multiple`**: If you want to allow selecting multiple options, set the `multiple` prop to `true`. In this case, your `value` state should be initialized as an empty array (`[]`).

========================
4. How do I get android emulator to connect to my local rest API?

To get your **Android emulator** to connect to a **local REST API** running on your development machine (e.g., `http://localhost:3000`), you must use the special emulator-specific IP address **`10.0.2.2`**.

This IP address is the alias for your host loopback interface (`127.0.0.1` or `localhost`) within the Android Virtual Device (AVD) networking environment.

-----

## 1\. The Core Solution: Using `10.0.2.2`

When making an API call from your React Native/Expo application running on the Android emulator, replace any instance of `localhost` or `127.0.0.1` with `10.0.2.2`.

### Example API URL Adjustments

| Running on Host Machine | Code Used in Emulator |
| :--- | :--- |
| `http://localhost:3000/users` | `http://10.0.2.2:3000/users` |
| `http://127.0.0.1:8080/data` | `http://10.0.2.2:8080/data` |

### How to Implement in Code

```javascript
// A common mistake: The emulator cannot resolve 'localhost' or '127.0.0.1'
const MISTAKE_URL = 'http://localhost:3000/api/products'; // ❌ Fails on Android Emulator

// The correct way: Use the special alias 10.0.2.2
const CORRECT_URL = 'http://10.0.2.2:3000/api/products'; // ✅ Works on Android Emulator

fetch(CORRECT_URL)
  .then(response => response.json())
  .then(data => console.log(data))
  .catch(error => console.error('API call failed:', error));
```

-----

## 2\. Using the Host Machine's Actual IP

In some advanced or non-standard networking setups, or if you also need to support physical devices on your local network, you might use your computer's actual local IP address (e.g., `192.168.1.5`).

1.  **Find Your IP:** Get your host machine's local IP address (e.g., by running `ipconfig` on Windows or `ifconfig`/`ip addr` on macOS/Linux and looking for the Wi-Fi/Ethernet adapter's IPv4 address).
2.  **Adjust URL:** Use that address in your app: `http://192.168.1.5:3000/`.

**Note:** For the Android emulator, **`10.0.2.2`** is almost always the simpler and most reliable solution.

-----

## 3\. Expo-Specific Considerations

If you are using **Expo Go** on a **physical device** (not the emulator) connected to the same Wi-Fi network, Expo usually handles the connection automatically by using your machine's local IP. However, if that fails, you must manually use your host machine's local IP address, not `10.0.2.2`.

| Running Location | Host Address to Use |
| :--- | :--- |
| **Android Emulator (AVD)** | **`10.0.2.2`** |
| **Physical Android Device (Expo)** | Your actual **Local Network IP** (e.g., `192.168.1.5`) |