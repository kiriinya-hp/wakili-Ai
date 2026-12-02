import { NextResponse } from "next/server";
import {
  computeForumAndLimitation,
  searchStatutes,
  type ClaimCategory,
} from "@/lib/legal-knowledge";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q") || "";
  const category = searchParams.get("category") || "All";
  const claimCategory = searchParams.get("claimCategory") as ClaimCategory | null;
  const amountRaw = searchParams.get("amountKes");
  const againstGovernment = searchParams.get("againstGovernment") === "true";

  const statutes = searchStatutes({ query: q, category, limit: 20 });

  const advisory = claimCategory
    ? computeForumAndLimitation({
        claimCategory,
        amountKes: amountRaw ? Number(amountRaw) : undefined,
        againstGovernment,
      })
    : null;

  return NextResponse.json({
    statutes,
    advisory,
  });
}
