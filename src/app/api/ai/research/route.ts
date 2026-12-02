import { NextResponse } from "next/server";
import { runLegalResearch } from "@/lib/ai-legal-engine";
import type { CourtLevel, EacCountry } from "@/types/legal";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      query?: string;
      courtFilter?: CourtLevel | "All";
      country?: EacCountry | "All";
    };

    const query = body.query?.trim() ?? "";
    if (query.length < 3) {
      return NextResponse.json(
        { error: "Please enter a legal question or Article number (at least 3 characters)." },
        { status: 400 }
      );
    }

    const result = await runLegalResearch({
      query,
      courtFilter: body.courtFilter ?? "All",
      country: body.country ?? "Kenya",
    });

    return NextResponse.json(result);
  } catch {
    return NextResponse.json(
      { error: "Unable to process legal research request." },
      { status: 500 }
    );
  }
}
