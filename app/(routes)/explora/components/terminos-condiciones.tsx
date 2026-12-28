import { Apartado, CorreoContacto, SeccionExplora } from "./contenido-explora";

export default function TerminosCondiciones() {
  return (
    <SeccionExplora id="terminos-condiciones" title="Términos y condiciones" intro="Información importante para comprar y utilizar nuestro sitio.">
      <p>Antes de realizar un pedido, revisa la descripción del producto, el precio, las condiciones de entrega y la información que se presenta durante la compra.</p>
      <Apartado title="Nuestros productos"><p>La impresión 3D puede presentar líneas de capa y pequeñas variaciones de color o terminación. Las imágenes son referenciales; estas características no limitan tus derechos si el producto presenta una falla o no corresponde a lo ofrecido.</p></Apartado>
      <Apartado title="Productos personalizados"><p>Las características y condiciones de los proyectos personalizados se acuerdan antes de su fabricación. Si necesitas solicitar una modificación o cancelación, escríbenos para revisar el estado del pedido y las opciones disponibles, sin perjuicio de tus derechos legales.</p></Apartado>
      <Apartado title="Precios y pagos"><p>Los precios se expresan en pesos chilenos (CLP). Antes de confirmar tu compra podrás revisar el monto y los costos aplicables. Los pagos se gestionan a través de proveedores externos, como Flow.</p></Apartado>
      <Apartado title="Producción y entrega"><p>Los plazos pueden variar según el producto, la producción y el destino. Consulta las condiciones informadas durante la compra. Si tienes un problema con la entrega, contáctanos para ayudarte a revisarlo.</p></Apartado>
      <Apartado title="Cambios, devoluciones y garantía"><p>Si recibes un producto con una falla o distinto de lo ofrecido, contáctanos con los detalles de tu pedido. Revisaremos tu solicitud de acuerdo con la normativa de protección al consumidor aplicable. Las condiciones de retracto y las posibles excepciones dependen de la legislación vigente y de las características de la compra.</p></Apartado>
      <Apartado title="Uso y propiedad intelectual"><p>Revisa las indicaciones de uso del producto. Los contenidos, imágenes y diseños del sitio pertenecen a Eden 3D o a sus respectivos titulares y su uso está sujeto a los derechos que correspondan.</p></Apartado>
      <Apartado title="Contacto y cambios"><p>Si tienes dudas sobre tu compra, escríbenos a <CorreoContacto />. Podemos actualizar estos términos; los cambios no afectan los derechos que correspondan a compras anteriores.</p></Apartado>
    </SeccionExplora>
  );
}
