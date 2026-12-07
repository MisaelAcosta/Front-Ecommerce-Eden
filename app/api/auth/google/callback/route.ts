export async function GET() { return Response.json({ok:false,error:"El acceso con Google está temporalmente deshabilitado. Usa correo y contraseña."},{status:503}); }
