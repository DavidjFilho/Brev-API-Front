import { Link } from "react-router-dom";

function NotFound() {
  const frontendUrl = import.meta.env.VITE_FRONTEND_URL;
  return (
    <div className="min-h-screen bg-[#e4e6ec]">
      <div className="mx-auto flex min-h-screen items-center justify-center px-3">
        <div className="flex w-full max-w-[580px] flex-col items-center gap-6 rounded-lg bg-[#f9f9fb] px-6 py-12 text-center sm:px-12">
          <div className="flex items-center gap-3 text-[56px] font-semibold leading-none text-[#2c46b1] sm:text-[64px]">
            <span>4</span>
            <span className="text-[#b12c4d]">0</span>
            <span>4</span>
          </div>

          <h1 className="text-xl font-semibold text-[#1f2025]">
            Link não encontrado
          </h1>

          <p className="text-sm text-[#4d505b]">
            O link que você está tentando acessar não existe, foi removido ou é
            uma URL inválida. Saiba mais em <a href={`${frontendUrl}`} rel="noopener noreferrer" className="text-[#2c46b1]">brev.ly</a>.
          </p>

          <Link
            to="/"
            className="mt-2 inline-flex h-10 items-center rounded-md bg-[#2c46b1] px-4 text-sm font-medium text-white"
          >
            Voltar para o início
          </Link>
        </div>
      </div>
    </div>
  );
}

export default NotFound;
