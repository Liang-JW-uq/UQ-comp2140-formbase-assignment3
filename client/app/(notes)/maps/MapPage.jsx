import React, { useState, useEffect, useRef, useCallback } from "react";
import { View, Text, ActivityIndicator } from "react-native";
import MapView, { Marker } from "react-native-maps";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "expo-router";

import recordApi from "../../../apis/record.api";
import { useTabContext } from "../../../contexts/TabContext";

import MapModal from "./MapModal";

export default function MapPage() {
    const mapRef = useRef(null);
    const { selectedForm } = useTabContext();

    const [records, setRecords] = useState([]);
    const [loading, setLoading] = useState(false);
    const [selectedMarker, setSelectedMarker] = useState(null);
    const [mapReady, setMapReady] = useState(false);    // must wait for map to be ready before fitting to markers

    const fetchRecords = async () => {
        try {
            setLoading(true);

            const fetched = await recordApi.getByFormId(selectedForm.id);
            setRecords(fetched || []);
        } 
        catch (err) {
            console.error(err);
            setRecords([]);
        } 
        finally {
            setLoading(false);
        }
    };
    // -- initial load
    useEffect(() => {
        if (!selectedForm) return;
        fetchRecords(selectedForm);
    }, [selectedForm?.id]);
    // -- refetch on every visit
    useFocusEffect(
        useCallback(() => {
            if (!selectedForm) return;
            fetchRecords(selectedForm);
          }, [selectedForm?.id])
    );


    // -- setup map init values - during re-rendering
    // will only get text/multiline/images
    const markers = records
        .map((r) => {
          const loc = r.answers.find((a) => a.fieldType === "Location");
          const img = r.answers.find((a) => a.fieldType === "Media");
          const textFields = r.answers.filter((a) => a.fieldType === "Text" || a.fieldType == "Multiline");

          
          if (!loc?.value?.lat || !loc?.value?.lng) return null;

          return {
              id: r.id,
              coordinate: { latitude: loc.value.lat, longitude: loc.value.lng },
              title: selectedForm.name,
              imageUri: img?.value,

              // to only select fieldType of 'Text'/Multiline to be displayed  as texts
              textAnswers: textFields.map((t) => ({ label: t.label, value: t.value })),
          };
      })
      .filter(Boolean);

    // have to get the first field as a initial location to
    const firstLoc = records
        .map((r) => r.answers.find((a) => a.fieldType === "Location" && a.value?.lat && a.value?.lng))
        .find(Boolean)?.value;


    // emulator gps location will not work and defaults to a certain location
    const initialRegion = firstLoc
        ? { latitude: firstLoc.lat, longitude: firstLoc.lng, latitudeDelta: 0.01, longitudeDelta: 0.01 }
        : { latitude: 37.57, longitude: -121.7, latitudeDelta: 1, longitudeDelta: 1 };

    
    // ??? sometimes it will not zoom in or out ???
    useEffect(() => {
        if (mapRef.current && mapReady && markers.length > 0) {
            // wait for the map to fully render markers, a bit hacky but works ???
            // AI
            const timer = setTimeout(() => {
                mapRef.current.fitToCoordinates(
                  markers.map((m) => m.coordinate),
                  { edgePadding: { top: 100, right: 100, bottom: 100, left: 100 }, animated: true }
              );
            }, 350); // slight delay for wait

            return () => clearTimeout(timer);
        }
    }, 
    [markers, mapReady]);


    // HAVE TO MOVE THESE TWO CHECKS INTO THE RETURN BELOW
    // AS THE SEQUENCE IS NOT CONSISTENT HERE ????
    // -- form may not be selected yet
    // if (!selectedForm)
    //     return (
    //       <View className="flex-1 justify-center items-center">
    //           <Ionicons name="alert-circle-outline" size={40} color="#9CA3AF" />
    //           <Text>No Form Selected</Text>
    //       </View>
    //     );
    // // -- there are possibility record fields may not have location data 
    // if (!markers.length)
    //     return (
    //         <View className="flex-1 justify-center items-center">
    //           <Ionicons name="map-outline" size={40} color="#9CA3AF" />
    //           <Text>No Location Data</Text>
    //         </View>
    //     );


   return (
        <View className="flex-1 justify-center items-center">
            {loading ? (
                <ActivityIndicator size="large" color="#2563EB" />
            ) : !selectedForm ? (
                <>
                    <Ionicons name="alert-circle-outline" size={40} color="#9CA3AF" />
                    <Text>No Form Selected</Text>
                </>
            ) : !markers.length ? (
                <>
                    <Ionicons name="map-outline" size={40} color="#9CA3AF" />
                    <Text>No Location Data</Text>
                </>
            ) : (
                <View className="flex-1 w-full">
                    <MapView
                        ref={mapRef}
                        style={{ flex: 1 }}
                        initialRegion={initialRegion}
                        onMapReady={() => setMapReady(true)}
                    >
                        {markers.map((m) => (
                            <Marker
                                key={m.id}
                                coordinate={m.coordinate}
                                onPress={() => setSelectedMarker(m)}
                            />
                        ))}
                    </MapView>

                    {selectedMarker && (
                        <MapModal marker={selectedMarker} onClose={() => setSelectedMarker(null)} />
                    )}
                </View>
            )}
        </View>
    );
}
