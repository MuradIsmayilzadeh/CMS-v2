import { IBM_Plex_Sans, IBM_Plex_Mono } from "next/font/google";
import Navbar from "./components/navbar";
import "./globals.css";

const inter = IBM_Plex_Sans({ subsets: ["latin"], weight: ["300", "400", "500", "600"] });
const display = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-mono" });

export const metadata = {
  title: "CMS v2 — Contest Management System",
  description: "Host and run programming contests: participants submit C++ solutions, admins manage contests.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={`${inter.className} ${display.variable}`}>
        <Navbar />
        {children}
      </body>
    </html>
  );
}
