import { guard, failure, HttpError, identifier, jsonBody, signReceipt } from "@/lib/security";
import { getCurrentUser } from "@/lib/auth";
import { NextResponse } from "next/server";
import { cloudSlicerFetch, getCloudSlicerConfig } from "@/lib/cloudslicer";

type UploadIdResponse = {
  upload_id?: string;
};

export async function GET(request: Request) {
  try {
    await guard(request, "slicer-upload-id", 6, false);
    const customer = await getCurrentUser();
    if (!customer) throw new HttpError(401, "Inicia sesión para cotizar.");
    // El upload_id se genera en backend para no exponer el token en el navegador.
    const config = getCloudSlicerConfig();
    const data = await cloudSlicerFetch<UploadIdResponse>(
      "/file/upload-id",
      config,
      { method: "GET" }
    );

    if (!data?.upload_id) {
      return NextResponse.json(
        { ok: false, error: "CloudSlicer no devolvió upload_id." },
        { status: 502 }
      );
    }

    return NextResponse.json({ ok: true, uploadId: data.upload_id });
  } catch (error: unknown) { return failure(error); }
}
