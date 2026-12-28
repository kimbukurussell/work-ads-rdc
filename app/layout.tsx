import "./globals.css";
import { Inter } from "next/font/google";
const inter = Inter({ subsets: ["latin"] });
export const metadata = { title: "WORK ADS RDC", description: "Votre visibilité, notre priorité." };
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="fr"><body className={inter.className}>{children}</body></html>;
}
