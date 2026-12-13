/**
 * FICHA DEL ANIMAL + DESBLOQUEO ÉTICO PROGRESIVO (anti-impulso).
 * El botón de postular permanece bloqueado hasta que la persona confirma
 * explícitamente los compromisos de ESTE animal (casillas desmarcadas por
 * defecto: un consentimiento pre-marcado no es válido).
 */
import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router";
import { ArrowLeft, CircleCheck, HandHeart, Lock, MessageCircle, Share2, ShieldCheck, Sparkles, Stethoscope, TriangleAlert, Unlock } from "lucide-react";
import { BRAND, CITY_INFO } from "@/config/brand";
import { useApp } from "@/app/AppContext";
import DimensionBars from "@/components/DimensionBars";
import { MatchBadge } from "@/components/PetCard";
import { ageLabel, STATUS_CHIP } from "@/lib/pet-labels";
import { matchPetWithProfile } from "@/lib/matching-engine";
import { formatMobile, normalizeColombianMobile, toWhatsAppNumber } from "@/lib/phone";
import { shareOrDownloadCard } from "@/lib/share-card";
import { fetchPet, submitApplication } from "@/lib/supabase-service";
import type { ApplicationType, Pet } from "@/lib/types";
import { applicantToFoundationLines, buildWhatsAppLink } from "@/lib/whatsapp";
import { FLAG_DEFINITIONS } from "@/lib/matching-engine";

const INTENTS: Array<{ id: ApplicationType; label: string }> = [
  { id: "ADOPCION", label: "🏡 Adoptar" },
  { id: "HOGAR_DE_PASO", label: "🛟 Hogar de paso" },
  { id: "APADRINAMIENTO", label: "💛 Apadrinar" },
];

export default function Mascota() {
  const { id } = useParams();
  const { profile, setProfile } = useApp();
  const [pet, setPet] = useState<Pet | null | undefined>(undefined);
  const [intent, setIntent] = useState<ApplicationType>("ADOPCION");
  const [checks, setChecks] = useState({ condicion: false, hogar: false, seguimiento: false });
  const [consent, setConsent] = useState(false);
  const [phone, setPhone] = useState(profile?.whatsapp ?? "");
  const [honeypot, setHoneypot] = useState("");
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null);
  const [shareMsg, setShareMsg] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    if (id)
      fetchPet(id).then((p) => {
        if (!alive) return;
        setPet(p);
        if (p?.status === "URGENTE_HOGAR_PASO") setIntent("HOGAR_DE_PASO");
        else if (p && p.status !== "DISPONIBLE_ADOPCION") setIntent("APADRINAMIENTO");
      });
    return () => {
      alive = false;
    };
  }, [id]);

  const match = useMemo(() => (pet && profile ? matchPetWithProfile(pet, profile) : null), [pet, profile]);

  if (pet === undefined) return <p className="py-10 text-center text-sm text-slate-500">Cargando…</p>;
  if (pet === null)
    return (
      <div className="tarjeta mx-auto max-w-md p-6 text-center">
        <p className="font-bold">No encontramos este animal. Puede que ya tenga familia.</p>
        <Link to="/catalogo" className="boton-primario mt-4">
          Ver catálogo
        </Link>
      </div>
    );

  const normalizedPhone = normalizeColombianMobile(phone);
  const adoptionBlocked = intent === "ADOPCION" && match?.status === "FILTRO_ROJO";
  const needsChecks = intent !== "APADRINAMIENTO";
  const checksOk = !needsChecks || (checks.condicion && checks.hogar && checks.seguimiento);
  const canSubmit = Boolean(profile && match && normalizedPhone && consent && checksOk && !adoptionBlocked && !sending);
  const petUrl = `${window.location.origin}/mascota/${pet.id}`;

  const onSubmit = async () => {
    if (!profile || !match || !normalizedPhone) return;
    setSending(true);
    const withPhone = { ...profile, whatsapp: normalizedPhone };
    setProfile(withPhone);
    const r = await submitApplication({
      pet,
      profile: withPhone,
      type: intent,
      clientScore: match.score,
      clientStatus: match.status,
      consentHabeasData: consent,
      honeypot,
    });
    setResult(r);
    setSending(false);
  };

  const waLink =
    profile && match && normalizedPhone
      ? buildWhatsAppLink(pet.orgWhatsapp ? toWhatsAppNumber(pet.orgWhatsapp.replace(/^57/, "")) : null, applicantToFoundationLines(pet, { ...profile, whatsapp: normalizedPhone }, match, intent))
      : null;

  return (
    <div className="space-y-5 animar-entrada">
      <Link to="/catalogo" className="inline-flex items-center gap-1 text-sm font-semibold text-slate-600">
        <ArrowLeft className="h-4 w-4" /> Catálogo
      </Link>

      <article className="tarjeta overflow-hidden">
        <div className="flex snap-x snap-mandatory overflow-x-auto bg-slate-100">
          {pet.photos.map((src, i) => (
            <img key={src} src={src} alt={`${pet.name}, foto ${i + 1}`} crossOrigin="anonymous" className="aspect-[4/3] w-full shrink-0 snap-center object-cover sm:w-1/2" />
          ))}
        </div>
        <div className="space-y-4 p-5 sm:p-6">
          <div className="flex flex-wrap items-center gap-2">
            {match && <MatchBadge match={match} />}
            <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${STATUS_CHIP[pet.status].cls}`}>{STATUS_CHIP[pet.status].label}</span>
            <span className="rounded-full bg-arena-100 px-2.5 py-1 text-xs font-semibold">{CITY_INFO[pet.city].chip}</span>
          </div>
          <div>
            <h1 className="text-3xl font-extrabold">{pet.name}</h1>
            <p className="text-sm text-slate-600">
              {pet.species === "PERRO" ? "Perro" : "Gato"} · {pet.sex === "HEMBRA" ? "hembra" : "macho"} · {ageLabel(pet.ageMonths)} · tamaño{" "}
              {pet.size === "PEQUENO" ? "pequeño" : pet.size.toLowerCase()}
            </p>
            <p className="mt-1 flex items-center gap-1 text-sm text-slate-600">
              {pet.orgName}
              {pet.orgVerified && <ShieldCheck className="h-4 w-4 text-marca-600" aria-label="Organización verificada" />}
            </p>
          </div>
          <p className="leading-relaxed text-slate-800">{pet.story}</p>
          <div className="flex flex-wrap gap-2 text-xs font-semibold">
            <span className={`rounded-full px-2.5 py-1 ${pet.isSterilized ? "bg-marca-50 text-marca-800" : "bg-amber-50 text-amber-900"}`}>
              {pet.isSterilized ? "Esterilizado(a)" : "Esterilización pendiente (obligatoria)"}
            </span>
            <span className={`rounded-full px-2.5 py-1 ${pet.isVaccinated ? "bg-marca-50 text-marca-800" : "bg-amber-50 text-amber-900"}`}>
              {pet.isVaccinated ? "Vacunas al día" : "Vacunación en curso"}
            </span>
            {pet.requiresEnclosedYard && <span className="rounded-full bg-sky-50 px-2.5 py-1 text-sky-900">Necesita patio cerrado</span>}
          </div>
          {pet.specialCondition && (
            <p className="flex items-start gap-2 rounded-2xl bg-sky-50 p-3 text-sm text-sky-950">
              <Stethoscope className="mt-0.5 h-4 w-4 shrink-0" /> {pet.specialCondition}
            </p>
          )}
          <p className="rounded-2xl bg-arena-100 p-3 text-xs text-slate-700">{CITY_INFO[pet.city].context}</p>

          <button
            type="button"
            onClick={() =>
              shareOrDownloadCard(pet, petUrl)
                .then((r) => setShareMsg(r === "compartida" ? "¡Compartida!" : "Imagen descargada: súbela a tu estado de WhatsApp."))
                .catch(() => setShareMsg("No se pudo generar la tarjeta en este celular."))
            }
            className="boton-secundario w-full sm:w-auto"
          >
            <Share2 className="h-4 w-4" /> Tarjeta para estados de WhatsApp
          </button>
          {shareMsg && <p className="text-xs text-slate-600">{shareMsg}</p>}
        </div>
      </article>

      {!profile ? (
        <Link to="/test" className="flex items-center justify-between rounded-2xl bg-marca-600 p-5 text-white">
          <span className="font-bold">Haz el test de 2 minutos para ver si {pet.name} es compatible con tu hogar</span>
          <Sparkles className="h-5 w-5" />
        </Link>
      ) : (
        match && (
          <section className="tarjeta space-y-4 p-5 sm:p-6">
            <h2 className="text-lg font-extrabold">Compatibilidad con tu hogar</h2>
            <DimensionBars vector={profile.vector} compare={pet.vector} vectorLabel="Tú" compareLabel={pet.name} />
            <ul className="space-y-1.5 text-sm">
              {match.knockouts.map((k) => (
                <li key={k} className="flex gap-2 text-rose-800">
                  <Lock className="mt-0.5 h-4 w-4 shrink-0" /> {k}
                </li>
              ))}
              {match.alerts.map((a) => (
                <li key={a} className="flex gap-2 text-amber-900">
                  <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" /> {a}
                </li>
              ))}
              {match.strengths.map((s) => (
                <li key={s} className="flex gap-2 text-marca-800">
                  <CircleCheck className="mt-0.5 h-4 w-4 shrink-0" /> {s}
                </li>
              ))}
            </ul>
            {profile.flags
              .map((f) => FLAG_DEFINITIONS[f])
              .filter((d) => d && d.severity !== "ALERTA")
              .map((d) => (
                <p key={d!.adopterMessage} className="rounded-2xl bg-sky-50 p-3 text-sm text-sky-950">
                  {d!.adopterMessage}
                </p>
              ))}
          </section>
        )
      )}

      {profile && match && (
        <section className="tarjeta space-y-4 p-5 sm:p-6">
          <h2 className="flex items-center gap-2 text-lg font-extrabold">
            {checksOk ? <Unlock className="h-5 w-5 text-marca-600" /> : <Lock className="h-5 w-5 text-amber-600" />} Postularme con conciencia
          </h2>
          <div className="flex flex-wrap gap-2">
            {INTENTS.map((i) => (
              <button
                key={i.id}
                type="button"
                onClick={() => setIntent(i.id)}
                className={`pildora ${intent === i.id ? "border-marca-600 bg-marca-600 text-white" : "border-slate-300 bg-white text-slate-700"}`}
              >
                {i.label}
              </button>
            ))}
          </div>

          {adoptionBlocked && (
            <p className="rounded-2xl bg-rose-50 p-3 text-sm text-rose-900">
              Hoy la adopción de {pet.name} no es segura para ninguno de los dos. Puedes apadrinarlo o ser hogar de paso de otro rescatado.
            </p>
          )}

          {intent === "APADRINAMIENTO" && (
            <div className="rounded-2xl bg-marca-50 p-4 text-sm text-marca-950">
              <p className="flex items-center gap-2 font-bold">
                <HandHeart className="h-4 w-4" /> Apadrinar a {pet.name}
              </p>
              {pet.orgVerified && pet.donationChannel ? (
                <p className="mt-1">
                  Canal oficial verificado: <strong>{pet.donationChannel}</strong>. {BRAND.name} no recibe dinero: aporta directo y pide el soporte del gasto
                  (factura veterinaria) por WhatsApp.
                </p>
              ) : (
                <p className="mt-1">Esta organización aún no tiene canal de aportes verificado. Escríbeles por WhatsApp; nunca envíes dinero a cuentas personales no verificadas.</p>
              )}
            </div>
          )}

          {needsChecks && (
            <div className="space-y-2">
              {[
                { k: "condicion" as const, t: `Leí la historia de ${pet.name}${pet.specialCondition ? ` y su condición: “${pet.specialCondition}”` : ""} y asumo sus cuidados.` },
                { k: "hogar" as const, t: "Todas las personas de mi hogar están de acuerdo, tengo permiso del propietario si arriendo y las medidas de seguridad que necesita (mallas, cerramiento)." },
                { k: "seguimiento" as const, t: "Acepto la esterilización y el seguimiento de adaptación (días 3, 15, 30 y 90) con la fundación." },
              ].map(({ k, t }) => (
                <label key={k} className="flex cursor-pointer items-start gap-3 rounded-2xl border border-slate-200 p-3 text-sm">
                  <input type="checkbox" checked={checks[k]} onChange={(e) => setChecks((c) => ({ ...c, [k]: e.target.checked }))} className="mt-0.5 h-5 w-5 accent-marca-600" />
                  <span>{t}</span>
                </label>
              ))}
            </div>
          )}

          <label className="block">
            <span className="etiqueta">Tu WhatsApp (solo lo verá la fundación de {pet.name})</span>
            <input className="campo" inputMode="tel" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="300 123 4567" />
            {phone && !normalizedPhone && <span className="mt-1 block text-xs text-rose-700">Debe ser un celular colombiano de 10 dígitos que empiece por 3.</span>}
            {normalizedPhone && <span className="mt-1 block text-xs text-slate-500">Se guardará como {formatMobile(normalizedPhone)}</span>}
          </label>

          {/* Campo trampa anti-bots: invisible para personas. */}
          <input type="text" name="website" tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} className="hidden" aria-hidden />

          <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-slate-200 p-3 text-sm">
            <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 h-5 w-5 accent-marca-600" />
            <span>
              Autorizo de forma previa, expresa e informada el tratamiento de mis datos para gestionar esta solicitud y su seguimiento, según la{" "}
              <Link to="/privacidad" className="font-semibold underline">
                política de tratamiento de datos
              </Link>{" "}
              (Ley 1581 de 2012).
            </span>
          </label>

          {!result?.ok ? (
            <button type="button" disabled={!canSubmit} onClick={() => void onSubmit()} className="boton-primario w-full">
              {sending ? "Enviando…" : checksOk ? "Enviar solicitud pre-validada" : "Confirma los compromisos para desbloquear"}
            </button>
          ) : (
            waLink && (
              <a href={waLink} target="_blank" rel="noopener noreferrer" className="boton-whatsapp w-full">
                <MessageCircle className="h-5 w-5" /> Avisar a la fundación por WhatsApp
              </a>
            )
          )}
          {result && <p className={`text-sm ${result.ok ? "text-marca-800" : "text-rose-800"}`}>{result.message}</p>}
        </section>
      )}
    </div>
  );
}
