import { NextResponse } from "next/server";
import { runLegalDraftOrReview } from "@/lib/ai-legal-engine";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      action?: "draft" | "review";
      templateId?: string;
      documentType?: string;
      courtStation?: string;
      parties?: string;
      factsOrText?: string;
    };

    const factsOrText = body.factsOrText?.trim() ?? "";
    if (factsOrText.length < 15) {
      return NextResponse.json(
        { error: "Please provide at least 15 characters of facts or document text." },
        { status: 400 }
      );
    }

    const result = await runLegalDraftOrReview({
      action: body.action === "review" ? "review" : "draft",
      templateId: body.templateId,
      documentType: body.documentType?.trim() || "Civil Pleading",
      courtStation: body.courtStation,
      parties: body.parties,
      factsOrText,
    });

    return NextResponse.json(result);
  } catch {
    return NextResponse.json(
      { error: "Unable to generate or review legal document." },
      { status: 500 }
    );
  }
}
