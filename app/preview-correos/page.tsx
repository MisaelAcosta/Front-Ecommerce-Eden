import { notFound } from "next/navigation";

const header = `
  <tr><td bgcolor="#083d2d" align="center" background="/grid.webp" style="padding:48px 24px 42px;background-color:#083d2d;background-image:url('/grid.webp');background-position:center;background-size:cover;">
    <p style="margin:0;color:#ffffff;font-family:Arial,sans-serif;font-size:38px;font-weight:700;letter-spacing:-2px;">Eden<span style="color:#b7e4a0;">.</span></p>
    <p style="margin:12px 0 0;color:#d8e9d6;font-family:Arial,sans-serif;font-size:11px;letter-spacing:2px;text-transform:uppercase;">El futuro está impreso</p>
  </td></tr>`;

function email(title: string, intro: string, body: string, action?: string) {
  return `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
  <body style="margin:0;background:#f1f2ef;color:#171b18;font-family:Arial,sans-serif;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f1f2ef;"><tr><td align="center" style="padding:28px 12px;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background:#111111;color:#ffffff;border-radius:12px;overflow:hidden;">
  ${header}
  <tr><td style="padding:40px 28px 34px;">
    <h1 style="margin:0;text-align:center;color:#ffffff;font-size:25px;line-height:1.2;letter-spacing:-0.5px;">${title}</h1>
    <p style="margin:16px 0 0;text-align:center;font-size:15px;line-height:1.65;color:#c9c9c9;">${intro}</p>
    ${action ? `<table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td align="center" style="padding-top:28px;"><span style="display:inline-block;background:#333333;color:#fff;padding:15px 28px;border:1px solid #505050;border-radius:5px;box-shadow:0 4px 12px rgba(0,0,0,.45);font-size:14px;font-weight:bold;">${action}</span></td></tr></table>` : ""}
    ${body}
    <p style="margin:32px 0 0;padding-top:24px;border-top:1px solid #3b3b3b;text-align:center;font-size:13px;line-height:1.6;color:#c0c0c0;">¿Necesitas ayuda? Escríbenos a<br><a href="mailto:eden.estudio1@gmail.com" style="color:#ffffff;">eden.estudio1@gmail.com</a></p>
  </td></tr>
  </table>
  <p style="margin:22px 0 0;text-align:center;font-size:12px;color:#67726a;">Eden · Hecho con intención</p>
  </td></tr></table></body></html>`;
}

const receipt = `
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-top:30px;background:#fffefa;border:1px solid #e5e9e3;border-radius:6px;">
    <tr><td style="padding:22px;font-size:14px;line-height:1.6;color:#171b18;">
      <p style="margin:0 0 4px;font-weight:bold;">Resumen de tu compra</p><p style="margin:0 0 18px;color:#67726a;font-size:12px;">Pedido EDEN-EJEMPLO-001 · 20 de diciembre de 2026</p>
      <p style="margin:0;font-weight:bold;">Counter-strike Audifonos</p><p style="margin:2px 0 16px;color:#566159;font-size:13px;">Soporte de Audifonos<br>Opción: Anti-Terrorista<br>Categoría: Soportes<br>Cantidad: 1 · $18.990</p>
      <p style="margin:0;font-weight:bold;">Soporte para audífonos</p><p style="margin:2px 0 18px;color:#566159;font-size:13px;">Opción: Blanco<br>Categoría: Soportes<br>Cantidad: 1 · $14.990</p>
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-top:1px solid #d9dfd8;padding-top:12px;font-size:13px;color:#566159;"><tr><td>Subtotal</td><td align="right">$33.980</td></tr><tr><td>Envío</td><td align="right">$3.600</td></tr><tr><td style="padding-top:12px;font-weight:bold;color:#171b18;">Total pagado</td><td align="right" style="padding-top:12px;font-weight:bold;color:#171b18;">$37.580</td></tr></table>
    </td></tr>
  </table>
  <p style="margin:18px 0 0;text-align:center;color:#bdbdbd;font-size:12px;line-height:1.6;">Ejemplo de comprobante de compra. No es una boleta tributaria.</p>`;

const examples = [
  { name: "Confirmación de cuenta", html: email("Confirma tu correo", "Hola, gracias por crear tu cuenta en Eden. Confirma tu correo para terminar de registrarte.", '<p style="margin:25px 0 0;text-align:center;font-size:12px;line-height:1.6;color:#bdbdbd;">Si no creaste una cuenta, puedes ignorar este mensaje.</p>', "Confirmar mi cuenta") },
  { name: "Recuperación de contraseña", html: email("Recupera tu contraseña", "Recibimos una solicitud para cambiar la contraseña de tu cuenta. Usa el siguiente enlace para crear una nueva.", '<p style="margin:25px 0 0;text-align:center;font-size:12px;line-height:1.6;color:#bdbdbd;">Si no solicitaste este cambio, ignora este correo. Tu contraseña no cambiará.</p>', "Crear nueva contraseña") },
  { name: "Confirmación de compra", html: email("¡Gracias por tu compra!", "Recibimos tu pago. Tu pedido ya es parte de Eden y puedes revisar sus detalles a continuación.", receipt) },
];

export default function PreviewCorreosPage() {
  if (process.env.NODE_ENV !== "development") notFound();
  return (
    <main style={{ minHeight: "100vh", background: "#e9ede8", padding: "32px 16px", fontFamily: "Arial, sans-serif", color: "#17231b" }}>
      <div style={{ maxWidth: 1500, margin: "0 auto" }}>
        <h1 style={{ margin: "0 0 8px", fontSize: 28 }}>Vista previa de correos</h1>
        <p style={{ margin: "0 0 28px", lineHeight: 1.5 }}>Diseños de ejemplo. No envían correos ni contienen enlaces de confirmación activos.</p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 360px), 1fr))", gap: 20, alignItems: "start" }}>
          {examples.map((example) => (
            <section key={example.name}>
              <h2 style={{ fontSize: 16, margin: "0 0 12px" }}>{example.name}</h2>
              <iframe title={example.name} srcDoc={example.html} sandbox="" style={{ width: "100%", height: 1120, border: "1px solid #d6ded5", borderRadius: 8, background: "#f1f2ef" }} />
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}
