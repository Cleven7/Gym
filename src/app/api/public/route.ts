import { NextResponse } from "next/server";
import { getLatestWaiverVersion, readStore } from "@/lib/store";

export async function GET() {
  const store = readStore();
  const branch = store.branches[0];
  const waiver = getLatestWaiverVersion(store);

  return NextResponse.json({
    branch,
    waiver: {
      id: waiver.id,
      templateName: waiver.templateName,
      versionNumber: waiver.versionNumber,
      bodyMarkdown: waiver.bodyMarkdown,
      contentSha256: waiver.contentSha256,
    },
  });
}
