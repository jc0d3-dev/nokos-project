
"use client";

import { useSession, signOut } from "next-auth/react";
import Link from "next/link";

export default function Home() {
  const { data: session } = useSession();

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24">
      <h1 className="text-4xl font-bold mb-8">Welcome to Nokos</h1>
      <p className="text-lg mb-8">Rent out your WhatsApp account for automated messaging</p>

      <div className="flex gap-4">
        {session ? (
          <>
            <Link href="/dashboard" className="px-4 py-2 bg-blue-500 text-white rounded-md">
              Go to Dashboard
            </Link>
            <button
              onClick={() => signOut()}
              className="px-4 py-2 bg-red-500 text-white rounded-md"
            >
              Sign Out
            </button>
          </>
        ) : (
          <>
            <Link href="/login" className="px-4 py-2 bg-green-500 text-white rounded-md">
              Login
            </Link>
            <Link href="/register" className="px-4 py-2 bg-gray-500 text-white rounded-md">
              Register
            </Link>
          </>
        )}
      </div>
    </main>
  );
}
