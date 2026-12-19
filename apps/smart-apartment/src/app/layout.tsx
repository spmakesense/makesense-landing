import type { Metadata, Viewport } from "next";
import "@fontsource/rubik/400.css";
import "@fontsource/rubik/500.css";
import "@fontsource/rubik/600.css";
import "@fontsource/rubik/700.css";
import "@fontsource/rubik/800.css";
import "@fontsource/rubik/900.css";
import "@fontsource/heebo/300.css";
import "@fontsource/heebo/400.css";
import "@fontsource/heebo/500.css";
import "@fontsource/heebo/700.css";
import "@fontsource/heebo/800.css";
import "@fontsource/heebo/900.css";
import "@fontsource/karantina/300.css";
import "@fontsource/karantina/400.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "בוחרים דירה נכון | MAKE SENSE — שיראל פרגר",
  description:
    "זכיתם בהגרלה? בדקו כמה תעלה הדירה, כמה הון עצמי תצטרכו, מה יהיה החזר המשכנתה ואיזו דירה מתאימה לכם.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#00377d",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="he" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
