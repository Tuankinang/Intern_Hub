import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import QueryProvider from "@/providers/QueryProvider";
import ClientLayout from "@/components/layout/ClientLayout";
import { Toaster } from "react-hot-toast";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "InternHub - Quản lý thực tập trực tuyến",
  description: "Hệ thống quản lý task và thực tập sinh chuyên nghiệp",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
      <body className={`${inter.className} antialiased`}>
        <AuthProvider>
          <QueryProvider>
            <Toaster position="top-right" />
            <ClientLayout>{children}</ClientLayout>
          </QueryProvider>
        </AuthProvider>
      </body>
    </html>
  );
}

