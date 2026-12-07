// app/api/auth/logout/route.ts
import { sameOrigin, failure } from "@/lib/security";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try { sameOrigin(req.headers); } catch(error) { return failure(error); }
  const res = NextResponse.json({ ok: true });

  // Borrar cookie jwt
  res.cookies.set("jwt", "", {
    path: "/",
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 0,
  });

  res.cookies.set("eden_checkout", "", {path:"/",httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"lax",maxAge:0});
  return res;
}
