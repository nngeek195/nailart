import Sidebar from "./Sidebar";

export default function AppLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="flex">

            <Sidebar />

            <main className="flex-1 min-h-screen bg-gray-50">
                {children}
            </main>

        </div>
    );
}