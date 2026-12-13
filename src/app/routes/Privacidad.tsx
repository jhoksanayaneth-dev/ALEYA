/**
 * POLÍTICA DE TRATAMIENTO DE DATOS (Ley 1581 de 2012) + borrado local.
 * Texto base para el piloto: debe completarse con los datos reales del
 * responsable (nombre, NIT/cédula, correo) antes del lanzamiento.
 */
import { useState } from "react";
import { Trash2 } from "lucide-react";
import { BRAND, CITY_INFO, CONSENT_VERSION } from "@/config/brand";
import { useApp } from "@/app/AppContext";
import { wipeVault } from "@/lib/offline-vault";
import { removeAllAppKeys } from "@/lib/safe-storage";

export default function Privacidad() {
  const { setProfile } = useApp();
  const [done, setDone] = useState(false);

  const wipe = async () => {
    removeAllAppKeys();
    await wipeVault().catch(() => undefined);
    setProfile(null);
    setDone(true);
  };

  return (
    <article className="tarjeta mx-auto max-w-3xl space-y-4 p-6 text-sm leading-relaxed sm:p-8">
      <h1 className="text-2xl font-extrabold">Política de tratamiento de datos personales</h1>
      <p className="text-xs text-slate-500">Versión {CONSENT_VERSION} · Ley 1581 de 2012 y Decreto 1074 de 2015</p>

      <h2 className="font-extrabold">1. Responsable</h2>
      <p>
        {BRAND.name}, iniciativa social que opera exclusivamente en {CITY_INFO.Riohacha.chip} y {CITY_INFO.Armenia.chip}. Cada organización aliada es
        responsable de los datos de las solicitudes que recibe; {BRAND.name} actúa como encargado de la plataforma.
      </p>

      <h2 className="font-extrabold">2. Qué datos tratamos y para qué</h2>
      <ul className="list-disc space-y-1 pl-5">
        <li>
          <strong>Test de compatibilidad:</strong> tus respuestas se guardan solo en tu celular. No pedimos teléfono para hacerlo.
        </li>
        <li>
          <strong>Al postularte:</strong> nombre, WhatsApp, ciudad, tipo de vivienda y respuestas del test, con la única finalidad de que la organización
          evalúe tu solicitud y haga el seguimiento post-adopción.
        </li>
        <li>
          <strong>Acta de adopción:</strong> la cédula y la dirección quedan en el PDF que conservan las partes. La plataforma guarda solo una huella
          SHA-256 del documento.
        </li>
        <li>
          <strong>Escudo comunitario:</strong> si una organización verificada documenta abandono, maltrato o intento de reproducción, se guarda una huella
          HMAC irreversible del número (nunca el número, ni nombres, ni descripciones). Caduca a los 5 años.
        </li>
      </ul>

      <h2 className="font-extrabold">3. Tus derechos</h2>
      <p>
        Puedes conocer, actualizar, rectificar y suprimir tus datos, y revocar la autorización, escribiendo a la organización a la que te postulaste o al
        canal de contacto de {BRAND.name}. Las solicitudes descartadas se eliminan automáticamente a los 180 días.
      </p>

      <h2 className="font-extrabold">4. Seguridad</h2>
      <p>
        Los datos de solicitudes solo los puede leer la organización que custodia al animal (seguridad a nivel de fila en la base de datos). Ninguna
        lista de personas es pública.
      </p>

      <div className="rounded-2xl bg-rose-50 p-4">
        <h2 className="font-extrabold text-rose-900">Borrar mis datos de este celular</h2>
        <p className="mt-1 text-rose-900">Elimina tu perfil del test, borradores y la bandeja de salida guardados en este navegador.</p>
        <button type="button" onClick={() => void wipe()} className="boton mt-3 bg-rose-600 text-white hover:bg-rose-700">
          <Trash2 className="h-4 w-4" /> Borrar todo de este celular
        </button>
        {done && <p className="mt-2 font-semibold text-rose-900">Listo: no queda ningún dato tuyo en este celular.</p>}
      </div>
    </article>
  );
}
