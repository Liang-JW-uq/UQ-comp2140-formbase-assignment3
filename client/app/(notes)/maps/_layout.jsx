import { Stack } from "expo-router";

export default function FormsLayout() {
  return (
    <Stack>
      <Stack.Screen
        name="MapPage"
        options={{ headerShown: false }}
      />
      {/* <Stack.Screen
        name="FormModal"
        options={{
          presentation: "modal", // or "card"
          title: "Form Details",
        }}
      />         */}
    </Stack>
  );
}
