import { Outlet } from "react-router-dom";

import Header from "./Header";
import Sidebar from "./Sidebar";

import "../styles/layout.css";

function MainLayout() {
    return (
        <div className="app-layout">
            <Sidebar />

            <div className="main-wrapper">
                <Header />

                <main className="content">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}

export default MainLayout;
