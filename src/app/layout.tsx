import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CrossLine - 时光时间线",
  description: "一条从左到右的时间线，记录四季更迭的美好瞬间。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
