import { NextResponse } from "next/server";
export async function POST() { const site=process.env.SITE_URL; if(!site)return new Response("Unavailable",{status:503}); return NextResponse.redirect(new URL("/cart/return",site),303); }
