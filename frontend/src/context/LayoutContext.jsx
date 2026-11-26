import { createContext, useContext, useState } from "react";

const LayoutContext = createContext();

export function LayoutProvider({ children }) {

    const [collapsed, setCollapsed] = useState(false);

    const toggleSidebar = () => {

        setCollapsed(prev => !prev);

    };

    return (

        <LayoutContext.Provider
            value={{
                collapsed,
                toggleSidebar
            }}
        >
            {children}
        </LayoutContext.Provider>

    );

}

export function useLayout() {

    return useContext(LayoutContext);

}