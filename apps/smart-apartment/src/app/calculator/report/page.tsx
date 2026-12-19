import type { Metadata } from "next";
import { ReportView } from "@/components/report/ReportView";

export const metadata: Metadata = { title: "הדוח האישי — בוחרים דירה נכון | MAKE SENSE" };

export default function ReportPage() {
  return (
    <div className="theme-public">
      <ReportView />
    </div>
  );
}
