import type { Metadata } from "next";
import { FormularioEncargo } from "@/components/FormularioEncargo";
import { VitrinaEncargos } from "@/components/VitrinaEncargos";
import { obras } from "@/lib/consultas";
import { type Lang } from "@/lib/i18n";
import { dic } from "@/lib/textos";
import { whatsappLink } from "@/lib/whatsapp";
import { numeroWhatsApp } from "@/lib/whatsapp-sitio";

export const revalidate = 3600;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: Lang }>;
}): Promise<Metadata> {
  const d = await dic((await params).lang);
  return { title: d.encargos.titulo, description: d.encargos.intro };
}

/**
 * Encargos en una pantalla: de un lado los tres pasos, del otro obras que ya se
 * hicieron por encargo. El encuadre largo (como se evalua) queda plegado abajo.
 */
export default async function Encargos({ params }: { params: Promise<{ lang: Lang }> }) {
  const { lang } = await params;
  const [d, hechas, numero] = await Promise.all([dic(lang), obras({ encargo: true, limite: 6 }), numeroWhatsApp()]);

  return (
    <main>
      <VitrinaEncargos obras={hechas} epigrafe={d.encargos.hechas}>
        <h1 className="display-col text-balance">{d.encargos.titulo}</h1>
        <p className="mt-5 mb-10 max-w-md leading-relaxed text-tinta/80">{d.encargos.bajada}</p>
        <FormularioEncargo lang={lang} d={d.encargos} directo={whatsappLink(numero, d.contacto.mensajeEncargoDirecto)} />
      </VitrinaEncargos>

      <div className="mx-auto max-w-[1600px] px-5 pt-10 pb-20 md:px-10">
        <details className="group border-y border-linea">
          <summary className="flex cursor-pointer list-none items-center justify-between py-6 text-lg tracking-tight [&::-webkit-details-marker]:hidden">
            {d.encargos.comoTitulo}
            <span className="text-2xl font-light transition-transform group-open:rotate-45" aria-hidden>+</span>
          </summary>
          <div className="grid gap-6 pb-8 leading-relaxed text-tinta-media md:grid-cols-2 md:gap-12">
            <p>{d.encargos.evaluacion}</p>
            <p>{d.encargos.cierre}</p>
          </div>
        </details>
      </div>
    </main>
  );
}
