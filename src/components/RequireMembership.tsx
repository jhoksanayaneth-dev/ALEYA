/**
 * Puerta de acceso para pantallas de fundaciones. Es solo UX: la protección
 * real la hace la base de datos (RLS) aunque alguien salte esta pantalla.
 */
import type { ReactNode } from "react";
import { Link } from "react-router";
import { Lock } from "lucide-react";
import { useApp } from "@/app/AppContext";
import type { Membership } from "@/lib/types";

interface Props {
  children: (m: Membership) => ReactNode;
  requireVerified?: boolean;
}

export default function RequireMembership({ children, requireVerified = false }: Props) {
  const { membership, membershipLoading } = useApp();
  if (membershipLoading) return <p className="py-10 text-center text-sm text-slate-500">Verificando acceso…</p>;
  if (!membership) {
    return (
      <div className="tarjeta mx-auto max-w-md p-6 text-center">
        <Lock className="mx-auto h-8 w-8 text-slate-400" />
        <h1 className="mt-2 text-xl font-extrabold">Acceso para fundaciones</h1>
        <p className="mt-1 text-sm text-slate-600">Esta sección es para organizaciones invitadas. Ingresa con el código que llega a tu correo.</p>
        <Link to="/ingresar" className="boton-primario mt-5">
          Ingresar
        </Link>
      </div>
    );
  }
  const verified = membership.role !== "ORG_EDITOR" || membership.orgVerified;
  if (requireVerified && !verified) {
    return (
      <div className="tarjeta mx-auto max-w-md p-6 text-center text-sm text-slate-700">
        Tu organización aún está en verificación. Cuando la curaduría la apruebe, tendrás acceso a esta herramienta.
      </div>
    );
  }
  return <>{children(membership)}</>;
}
