import { NextResponse } from "next/server";
import {
  LEGAL_AID_INSTITUTIONS,
  LSK_SENIOR_COUNSEL,
} from "@/data/kenya-legal-data";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") || "").toLowerCase().trim();
  const status = searchParams.get("status") || "All";

  const seniorCounsel = LSK_SENIOR_COUNSEL.filter((sc) => {
    if (status === "Active" && sc.status.toLowerCase() === "deceased") return false;
    if (status === "Deceased" && sc.status.toLowerCase() !== "deceased") return false;
    if (q) {
      const hay = `${sc.name} ${sc.admissionNumber} ${sc.cohort}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  return NextResponse.json({
    seniorCounsel,
    legalAidInstitutions: LEGAL_AID_INSTITUTIONS,
  });
}
