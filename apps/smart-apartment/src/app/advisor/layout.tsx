import type { Metadata } from "next";
import { AdvisorShell } from "@/components/advisor/shell";

export const metadata: Metadata = {
  title: "סביבת עבודה ליועץ | MAKE SENSE",
  robots: { index: false, follow: false },
};

export default function AdvisorLayout({ children }: { children: React.ReactNode }) {
  return <AdvisorShell>{children}</AdvisorShell>;
}
