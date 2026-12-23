import type { Metadata, Viewport } from "next";
import { Tajawal } from "next/font/google";
import { AccountLink } from "@/components/site/AccountLink";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import "./globals.css";

const tajawal = Tajawal({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "700", "800", "900"],
  variable: "--font-tajawal",
});

export const metadata: Metadata = {
  title: { template: "%s | أثر وطن", default: "تراث المدن الفلسطينية | أثر وطن" },
  description: "موقع يوثّق مدن فلسطين ومعالمها وأكلاتها وتراثها وقصصها الشعبية.",
};

export const viewport: Viewport = {
  themeColor: "#fefcf8",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ar" dir="rtl" className={tajawal.variable}>
      <body>
        <Header account={<AccountLink />} />
        <main id="main">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
