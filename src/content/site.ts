/**
 * Datos públicos de la marca. Son los facilitados por el titular; no se inventa ninguno.
 * Cambiarlos aquí los actualiza en el pie de página, el contacto y los documentos legales.
 */
export const site = {
  name: "aTwoSaint",
  url: "https://www.atwosaint.com",
  email: "atwosaint2@gmail.com",
  /** Redacta un correo en Gmail (enlace facilitado por el titular). */
  emailCompose: "https://mail.google.com/mail/?view=cm&to=atwosaint2%40gmail.com",
  traktrain: "https://traktrain.com/atwosaint",
  socials: {
    instagram: "https://www.instagram.com/atwosaint/",
    youtube: "https://www.youtube.com/@atwosaint2",
    tiktok: "https://www.tiktok.com/@atwosaint",
  },
} as const;

/**
 * Datos legales del titular. Mientras estén vacíos no se muestran; hay que completarlos antes de
 * vender (la normativa española de servicios de la sociedad de la información exige identificar al titular).
 */
export const legalHolder: { name?: string; taxId?: string; address?: string } = {};
