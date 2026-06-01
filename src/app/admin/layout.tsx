import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: "Admin | Portfolio",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <main className="min-h-screen bg-[#fafafa] text-black">{children}</main>;
}
