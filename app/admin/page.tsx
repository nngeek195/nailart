"use client";

import { useAuth } from "@/providers/AuthProvider";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
    collection,
    getDocs,
    query,
    where,
    updateDoc,
    doc,
} from "firebase/firestore";
import { db } from "@/lib/firebase";


type Template = {
    id: string;
    title: string;
    displayImages: string[];
    focusImage: string;
    tags: string[];
    status: string;
};

export default function AdminPage() {
    const { appUser, loading } = useAuth();
    const router = useRouter();

    const [templates, setTemplates] = useState<Template[]>([]);

    useEffect(() => {
        if (!loading && appUser?.role !== "admin") {
            router.push("/");
        }
    }, [appUser, loading, router]);

    useEffect(() => {
        const fetchPending = async () => {
            const q = query(
                collection(db, "templates"),
                where("status", "==", "pending")
            );

            const snapshot = await getDocs(q);

            const data = snapshot.docs.map((doc) => ({
                id: doc.id,
                ...(doc.data() as Omit<Template, "id">),
            }));

            setTemplates(data);
        };

        fetchPending();
    }, []);
    const [users, setUsers] = useState<any[]>([]);
    useEffect(() => {

        const fetchUsers = async () => {

            const snapshot = await getDocs(collection(db, "users"));

            const data = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));

            setUsers(data);

        };

        fetchUsers();

    }, []);
    const updateUserRole = async (uid: string, role: string) => {

        await updateDoc(doc(db, "users", uid), {
            role,
        });

        setUsers(prev =>
            prev.map(user =>
                user.id === uid ? { ...user, role } : user
            )
        );
    };
    const approveTemplate = async (id: string) => {
        await updateDoc(doc(db, "templates", id), {
            status: "approved",
        });

        setTemplates((prev) =>
            prev.filter((t) => t.id !== id)
        );
    };

    const rejectTemplate = async (id: string) => {
        const comment = prompt("Rejection reason?");

        await updateDoc(doc(db, "templates", id), {
            status: "rejected",
            adminComment: comment || "",
        });

        setTemplates((prev) =>
            prev.filter((t) => t.id !== id)
        );
    };

    if (loading) return <div className="p-10">Loading...</div>;
    if (appUser?.role !== "admin") return null;

    return (
        <div className="p-10">
            <h2 className="text-xl font-bold mt-12 mb-4">
                User Management
            </h2>

            <div className="space-y-4">

                {users.map(user => (

                    <div
                        key={user.id}
                        className="flex justify-between items-center border p-3 rounded"
                    >

                        <div>
                            <p className="font-medium">{user.username}</p>
                            <p className="text-sm text-gray-500">{user.email}</p>
                        </div>

                        <div className="flex gap-2">

                            <span className="px-2 py-1 bg-gray-100 rounded">
                                {user.role}
                            </span>

                            <button
                                onClick={() => updateUserRole(user.id, "editor")}
                                className="bg-gray-100 text-black px-6 py-3 rounded-xl hover:bg-gray-200 transition"
                            >
                                Make Editor
                            </button>

                            <button
                                onClick={() => updateUserRole(user.id, "user")}
                                className="bg-gray-100 text-black px-6 py-3 rounded-xl hover:bg-gray-200 transition"
                            >
                                Remove Editor
                            </button>

                        </div>

                    </div>

                ))}

            </div>
            <h1 className="text-2xl font-bold mb-6">
                Admin Dashboard
            </h1>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                {templates.map((template) => (

                    <div
                        key={template.id}
                        className="border p-4 rounded-xl"
                    >

                        <img
                            src={template.displayImages[0]}
                            className="rounded mb-3"
                        />

                        <h3 className="font-bold mb-2">
                            {template.title}
                        </h3>

                        <p className="text-sm mb-4">
                            Tags: {template.tags.join(", ")}
                        </p>

                        <div className="flex gap-3">

                            <button
                                onClick={() => approveTemplate(template.id)}
                                className="bg-gray-100 text-black px-6 py-3 rounded-xl hover:bg-gray-200 transition"
                            >
                                Approve
                            </button>

                            <button
                                onClick={() => rejectTemplate(template.id)}
                                className="bg-red-600 text-black px-6 py-3 rounded-xl hover:bg-gray-200 transition"
                            >
                                Reject
                            </button>

                        </div>

                    </div>

                ))}

            </div>

        </div>
    );
}