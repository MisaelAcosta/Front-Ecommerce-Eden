export async function POST() { return Response.json({ok:false,error:"El estado de pago solo se confirma desde el servidor."},{status:410}); }
