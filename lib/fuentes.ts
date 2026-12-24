import { EB_Garamond } from "next/font/google";

/** Solo para leer la novela: la carga unicamente quien entra a esa seccion. */
export const novela = EB_Garamond({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--fuente-novela",
  display: "swap",
});
