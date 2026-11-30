"use client";

import Link from "next/link";
import NextImage from "next/image";
import { useAuth } from "@/context/AuthContext";

export default function Navbar() {
  const { user, signOut } = useAuth();

  return (
    <nav className="flex items-center justify-between bg-white px-6 py-4 shadow-md border-b border-gray-200">
      <Link href="/" className="flex items-center space-x-2">
        <NextImage
          src="/logo-sakuwise.jpg"
          alt="SakuWise logo"
          width={40}
          height={40}
          className="object-contain"
        />
        <span className="text-xl font-semibold text-emerald-800">SakuWise</span>
      </Link>
      {user ? (
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-600">{user.name}</span>
          <button
            onClick={signOut}
            className="px-3 py-1 text-sm text-white bg-emerald-600 rounded hover:bg-emerald-700 transition"
          >
            Sign out
          </button>
        </div>
      ) : (
        <Link
          href="/login"
          className="px-4 py-2 text-sm font-medium text-white bg-emerald-600 rounded hover:bg-emerald-700 transition"
        >
          Sign In
        </Link>
      )}
    </nav>
  );
}
