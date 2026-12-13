import { Link } from "react-router";

export default function NoEncontrada() {
  return (
    <div className="tarjeta mx-auto max-w-md p-8 text-center">
      <p className="text-4xl">🐾</p>
      <h1 className="mt-2 text-xl font-extrabold">Esta página no existe</h1>
      <p className="mt-1 text-sm text-slate-600">Puede que el enlace esté incompleto.</p>
      <Link to="/" className="boton-primario mt-5">
        Volver al inicio
      </Link>
    </div>
  );
}
