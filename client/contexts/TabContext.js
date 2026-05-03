import React, { createContext, useState, useContext } from "react";

// -- setup context
const TabContext = createContext(null);

// -- provides states
const TabContextProvider = ({ children }) => {
    // -- manage form across tabs navigation
    const [selectedForm, setSelectedForm] = useState(null);
    const [selectedRecords, setSelectedRecords] = useState([]);

    const contextValue = {
        selectedForm, setSelectedForm,
        selectedRecords, setSelectedRecords   // not used yet
    };

    return (
        <TabContext.Provider value={contextValue}>
            {children}
        </TabContext.Provider>
    );
};

export default TabContextProvider;

// 3. Custom hook
export const useTabContext = () => {
    const context = useContext(TabContext);
    return context;
};
