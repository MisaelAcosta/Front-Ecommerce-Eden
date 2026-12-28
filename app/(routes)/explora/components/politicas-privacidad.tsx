import { Apartado, CorreoContacto, SeccionExplora } from "./contenido-explora";

export default function PoliticasPrivacidad() {
  return (
    <SeccionExplora id="politicas-privacidad" title="Política de privacidad" intro="Cómo tratamos la información que compartes con Eden.">
      <p>Esta política explica de manera general qué información podemos utilizar al visitar el sitio, crear una cuenta o realizar una compra.</p>
      <Apartado title="Información que recopilamos"><p>Según cómo uses la tienda, podemos recibir datos como tu nombre, correo electrónico, teléfono, dirección de envío, región y comuna, además de información de tu cuenta y pedido. También pueden generarse datos técnicos relacionados con el funcionamiento y la seguridad del sitio.</p></Apartado>
      <Apartado title="Para qué usamos tus datos"><p>Utilizamos la información para gestionar cuentas y pedidos, coordinar entregas, responder consultas, mantener la seguridad del sitio y cumplir obligaciones legales cuando corresponda.</p></Apartado>
      <Apartado title="Pagos y proveedores"><p>Los pagos se gestionan mediante proveedores externos, como Flow. Los datos necesarios para prestar el servicio pueden compartirse con proveedores de pago, tecnología o entrega, según corresponda.</p></Apartado>
      <Apartado title="Almacenamiento en el dispositivo"><p>El sitio puede utilizar cookies o almacenamiento local para mantener funciones como la sesión y el carrito. Tu navegador permite administrar estos datos; al eliminarlos, algunas funciones pueden verse afectadas.</p></Apartado>
      <Apartado title="Tus datos y consultas"><p>Puedes solicitar información, acceso, corrección o eliminación de tus datos cuando corresponda conforme a la normativa aplicable. Para hacer una solicitud o consultar sobre privacidad, escríbenos a <CorreoContacto />.</p></Apartado>
    </SeccionExplora>
  );
}
