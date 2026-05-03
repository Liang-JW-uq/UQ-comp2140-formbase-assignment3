import React, { useState, useRef, useEffect } from "react";
import MapView, { Marker } from "react-native-maps";
import {
  StyleSheet,
  View,
  Image,
  Text,
  TouchableOpacity,
  Modal,
} from "react-native";

export default function App() {
  const [selectedMarker, setSelectedMarker] = useState(null);
  const mapRef = useRef(null);

  // ---- Multiple markers ----
  const markers = [
    {
      id: 1,
      coordinate: { latitude: -27.4975, longitude: 153.0137 },
      title: "UQ Lakes",
      location: "lat: -27.4975, lng: 153.0137",
      imageUri:
        "https://images.unsplash.com/photo-1562774053-701939374585?w=800&q=80",
    },
    {
      id: 2,
      coordinate: { latitude: -27.4977, longitude: 153.015 },
      title: "UQ Great Court",
      location: "lat: -27.4977, lng: 153.015",
      imageUri:
        "https://images.unsplash.com/photo-1535378917042-10a22c95931a?w=800&q=80",
    },
    {
      id: 3,
      coordinate: { latitude: -27.498, longitude: 153.012 },
      title: "UQ Bus Stop",
      location: "lat: -27.498, lng: 153.012",
      imageUri:
        "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80",
    },
  ];

  const initialRegion = {
    latitude: -27.4975,
    longitude: 153.0137,
    latitudeDelta: 0.01,
    longitudeDelta: 0.01,
  };

  // ---- Optional: auto fit to show all markers ----
  useEffect(() => {
    if (mapRef.current && markers.length > 0) {
      mapRef.current.fitToCoordinates(
        markers.map((m) => m.coordinate),
        {
          edgePadding: { top: 100, right: 100, bottom: 100, left: 100 },
          animated: true,
        }
      );
    }
  }, []);

  return (
    <View style={styles.container}>
      <MapView ref={mapRef} style={styles.map} initialRegion={initialRegion}>
        {markers.map((marker) => (
          <Marker
            key={marker.id}
            coordinate={marker.coordinate}
            onPress={() => setSelectedMarker(marker)}
          />
        ))}
      </MapView>

      {/* ---- Modal for selected marker ---- */}
      <Modal
        animationType="fade"
        transparent
        visible={!!selectedMarker}
        onRequestClose={() => setSelectedMarker(null)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setSelectedMarker(null)}
        >
          {selectedMarker && (
            <View style={styles.topSection}>
              <TouchableOpacity style={styles.modalCard} activeOpacity={1}>
                <Text style={styles.label}>Title:</Text>
                <Text style={styles.value}>{selectedMarker.title}</Text>

                <Text style={styles.label}>Location:</Text>
                <Text style={styles.value}>{selectedMarker.location}</Text>

                <Text style={styles.label}>Photo:</Text>
                <Image
                  source={{ uri: selectedMarker.imageUri }}
                  style={styles.image}
                  resizeMode="cover"
                />
              </TouchableOpacity>
            </View>
          )}
          <View style={styles.bottomSection} />
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { width: "100%", height: "100%" },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.3)",
  },
  topSection: {
    flex: 3,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  bottomSection: { flex: 2 },
  modalCard: {
    backgroundColor: "#E8E8E8",
    borderRadius: 8,
    padding: 20,
    width: "100%",
    maxWidth: 350,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
    marginTop: 12,
    marginBottom: 4,
  },
  value: {
    fontSize: 13,
    color: "#666",
    marginBottom: 8,
  },
  image: {
    width: "100%",
    height: 150,
    borderRadius: 4,
    marginTop: 8,
  },
});
