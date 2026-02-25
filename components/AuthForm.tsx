"use client";

import { useState } from "react";
import { signUp, login } from "@/lib/authActions";

export default function AuthForm() {
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [username, setUsername] = useState("");

    const handleSubmit = async () => {
        try {
            if (isLogin) {
                await login(email, password);
            } else {
                await signUp(email, password, username);
            }
        } catch (error: any) {
            alert(error.message);
        }
    };

    return (
        <div className="bg-white p-8 rounded-xl shadow-lg w-80 space-y-4">
            <h2 className="text-xl font-bold text-center">
                {isLogin ? "Login" : "Sign Up"}
            </h2>

            {!isLogin && (
                <input
                    type="text"
                    placeholder="Username"
                    className="w-full border p-2 rounded"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                />
            )}

            <input
                type="email"
                placeholder="Email"
                className="w-full border p-2 rounded"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
            />

            <input
                type="password"
                placeholder="Password"
                className="w-full border p-2 rounded"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
            />

            <button
                onClick={handleSubmit}
                className="w-full bg-black text-white p-2 rounded"
            >
                {isLogin ? "Login" : "Create Account"}
            </button>

            <p
                onClick={() => setIsLogin(!isLogin)}
                className="text-sm text-center cursor-pointer text-blue-600"
            >
                {isLogin
                    ? "Don't have an account? Sign up"
                    : "Already have an account? Login"}
            </p>
        </div>
    );
}