import { Stack } from "expo-router";

export default function RecordsLayout() {

    return (
        <Stack>
            {/* main record list page */}
            <Stack.Screen name="RecordPage" options={{ title: "Records", headerShown: false }}/>

            {/* set to full screen modal */}
            {/* https://reactnavigation.org/docs/params/ */}
            {/* passing the form name in */}
            <Stack.Screen name="RecordModal"
                options={({route}) => ({
                  presentation: "modal",
                  title: route.params?.formName,
                  headerShown: true, 
                  headerBackTitleVisible: false,
                  headerTintColor: "#111827", // optional styling
              })}
            />
        </Stack>
    );
}
