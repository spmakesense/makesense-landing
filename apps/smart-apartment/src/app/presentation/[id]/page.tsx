import type { Metadata } from "next";
import { Presentation } from "@/components/advisor/presentation";

export const metadata: Metadata = { title: "מצגת ייעוץ | MAKE SENSE", robots: { index: false, follow: false } };

export default function Page() {
  return <Presentation />;
}
