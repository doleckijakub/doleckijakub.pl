"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";

function Login() {
    const [error, setError] = useState<string | null>(null);
    const next = useSearchParams().get("next") ?? "/";

    async function handleSubmit(e: React.SubmitEvent<HTMLFormElement>) {
        e.preventDefault();

        const form = new FormData(e.currentTarget);

        const res = await fetch("/api/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                username: form.get("username"),
                password: form.get("password"),
            }),
            credentials: "include",
        });

        if (res.ok) {
            window.location.href = next;
        } else if (res.status == 401) {
            setError("Invalid cretentials");
        } else {
            setError("Server error");
        }
    }

    return (
        <form onSubmit={handleSubmit}>
            {error && <p>{error}</p>}
            <input name="username" placeholder="Username" />
            <input name="password" type="password" placeholder="Password" />
            <button type="submit">Login</button>
        </form>
    );
}

export default function AdminLogin() {
    return (
        <Suspense>
            <Login />
        </Suspense>
    )
}