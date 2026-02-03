import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import NotFound from "./NotFound";

function Redirect() {
  const { code } = useParams();
  const backendUrl = useMemo(() => {
    const envUrl =
      import.meta.env.VITE_BACKEND_URL ||
      import.meta.env.VITE_API_URL ||
      "http://localhost:3333";
    return envUrl.replace(/\/+$/, "");
  }, []);
  const [status, setStatus] = useState<"loading" | "error">("loading");
  const [targetUrl, setTargetUrl] = useState("");

  useEffect(() => {
    if (!code) {
      setStatus("error");
      return;
    }

    const load = async () => {
      try {
        const response = await fetch(`${backendUrl}/links/${code}`);
        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(errorData.message || "Link não encontrado.");
        }
        const data = await response.json();
        if (data?.originalUrl) {
          setTargetUrl(data.originalUrl);
          window.location.href = data.originalUrl;
          return;
        }
        throw new Error("Link inválido.");
      } catch (error) {
        setStatus("error");
      }
    };

    load();
  }, [backendUrl, code]);

  if (status === "error") {
    return <NotFound />;
  }

  return (
    <div className="min-h-screen bg-[#e4e6ec]">
      <div className="mx-auto flex min-h-screen max-w-[620px] items-center justify-center px-3">
        <div className="flex w-full max-w-[580px] flex-col items-center gap-6 rounded-lg bg-[#f9f9fb] px-6 py-12 text-center sm:px-12">
          <LogoIcon />
          <h1 className="text-xl font-semibold text-[#1f2025]">
            Redirecionando...
          </h1>
          <div className="flex flex-col gap-1.5 text-sm text-[#4d505b]">
            <span>
              O link será aberto automaticamente em alguns instantes.
            </span>
            {targetUrl ? (
              <a
                href={targetUrl}
                className="text-[#2c46b1] hover:underline"
                rel="noreferrer"
              >
                Não foi redirecionado? Acesse aqui
              </a>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Redirect;

function LogoIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="48"
      height="48"
      fill="none"
      viewBox="0 0 27 23"
    >
      <path
        fill="#2C46B1"
        fillRule="evenodd"
        d="M23.337 6.164c2.203 1.726 3.289 4.113 3.328 6.861.026 1.82-.293 3.609-1.113 5.18a8.4 8.4 0 0 1-1.576 1.953c-2.078 1.906-4.865 2.581-7.711 2.622s-5.652-.554-7.783-2.4a8.4 8.4 0 0 1-2.128-2.819 4.46 4.46 0 0 1-3.023-.942l-.001-.001C1.127 14.892.041 12.505.001 9.757c-.026-1.82.294-3.609 1.114-5.18a8.4 8.4 0 0 1 1.576-1.953C4.768.718 7.555.043 10.401.002s5.653.554 7.784 2.4a8.4 8.4 0 0 1 2.127 2.819 4.46 4.46 0 0 1 3.023.943zM4.782 9.624c0 1.272.398 2.164 1.292 2.89.4.327.464.922.14 1.327a.93.93 0 0 1-1.314.141c-1.337-1.088-1.987-2.513-1.987-4.359 0-4.474 2.52-6.742 7.492-6.742 4.973 0 7.493 2.268 7.493 6.742 0 1.851-.65 3.277-1.989 4.36a.93.93 0 0 1-1.313-.145.95.95 0 0 1 .144-1.325c.892-.722 1.29-1.614 1.29-2.89 0-2.402-.668-4.857-5.624-4.857S4.782 7.222 4.782 9.623m15.39-.738a.93.93 0 0 1 1.314-.141v-.001c1.336 1.088 1.987 2.514 1.987 4.359 0 4.474-2.52 6.743-7.493 6.743s-7.493-2.27-7.493-6.743c0-1.851.65-3.277 1.988-4.36a.93.93 0 0 1 1.314.145c.324.406.26 1-.144 1.325-.891.722-1.29 1.614-1.29 2.89 0 2.402.669 4.858 5.625 4.858s5.624-2.457 5.624-4.858c0-1.273-.398-2.165-1.292-2.892a.95.95 0 0 1-.14-1.325"
        clipRule="evenodd"
      ></path>
    </svg>
  );
}
