/** WhatsApp de contacto de AZAVI (+51 922 276 264). */
export const WHATSAPP_NUMERO = "51922276264";
export const WHATSAPP_VISIBLE = "+51 922 276 264";

/** Enlace a WhatsApp con un mensaje ya escrito, distinto según desde dónde escriben. */
export const enlaceWhatsApp = (mensaje: string) =>
  `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(mensaje)}`;
