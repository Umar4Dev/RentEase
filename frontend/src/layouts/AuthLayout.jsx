import { Outlet } from "react-router-dom";
import UserNavbar from "../components/user/UserNavbar";


export default function AuthLayout() {
    return (
        <div className="flex min-h-screen flex-col bg-canvas font-sans text-ink">
            <UserNavbar />
            <main className="mx-auto w-full max-w-[1280px] flex-1 px-4 py-8 md:px-6 md:py-12">
                <Outlet />
            </main>
        </div>
    );
}