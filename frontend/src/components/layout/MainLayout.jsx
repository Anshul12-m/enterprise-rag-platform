import { Outlet } from "react-router-dom";

import Sidebar from "./Sidebar";
import Navbar from "./Navbar";

const MainLayout = () => {

    return (

        <div className="min-h-screen flex flex-col md:flex-row bg-slate-100">

            <Sidebar />

            <div className="flex-1 min-w-0">

                <Navbar />

                <main className="p-4 md:p-6">

                    <Outlet />

                </main>

            </div>

        </div>

    );

};

export default MainLayout;