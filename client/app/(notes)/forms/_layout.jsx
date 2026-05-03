import { Stack } from "expo-router";

export default function FormsLayout() {
    return (
        <Stack>
            {/* main forms page - with list */}
            <Stack.Screen name="FormPage" options={{headerShown: false}} />
            <Stack.Screen name="FormModal" 
                options={{ 
                    presentation: "modal", 
                    title: "Form Details" 
                }} 
            />        
        </Stack>
    );
}
