import { useEffect, useMemo, useState } from "react";

type LinkItem = {
  shortCode: string;
  shortUrl?: string;
  originalUrl: string;
  accessCount: number;
};

function Home() {
  const backendUrl = useMemo(() => {
    const envUrl =
      import.meta.env.VITE_BACKEND_URL ||
      import.meta.env.VITE_API_URL ||
      "http://localhost:3333";
    return envUrl.replace(/\/+$/, "");
  }, []);
  const frontendUrl = useMemo(
    () =>
      (import.meta.env.VITE_FRONTEND_URL || window.location.origin).replace(/\/+$/, ""),
    []
  );

  const [links, setLinks] = useState<LinkItem[]>([]);
  const [originalUrl, setOriginalUrl] = useState("");
  const [customCode, setCustomCode] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [activeCode, setActiveCode] = useState("");
  const hasLinks = links.length > 0;

  const handleCopy = async (text: string) => {
    if (!text) return;
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        return;
      }
      const fallback = document.createElement("textarea");
      fallback.value = text;
      fallback.setAttribute("readonly", "");
      fallback.style.position = "absolute";
      fallback.style.left = "-9999px";
      document.body.appendChild(fallback);
      fallback.select();
      document.execCommand("copy");
      document.body.removeChild(fallback);
    } catch (error) {
      console.error("Falha ao copiar o link:", error);
    }
  };

  const getShortUrl = (link: LinkItem) =>
    link.shortUrl || `${frontendUrl}/${link.shortCode}`;

  const fetchLinks = async () => {
    try {
      setIsLoading(true);
      setErrorMessage("");
      const response = await fetch(`${backendUrl}/links`);
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || "Falha ao carregar links.");
      }
      const data = await response.json();
      setLinks(data.items ?? []);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Não foi possível carregar os links."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreate = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!originalUrl) return;

    try {
      if (!isValidUrl(originalUrl)) {
        setErrorMessage("Informe uma URL válida.");
        return;
      }
      if (customCode && !isValidCustomCode(customCode)) {
        setErrorMessage(
          "O encurtamento deve ter 4-32 caracteres e usar apenas letras, números, _ ou -."
        );
        return;
      }
      setIsSubmitting(true);
      setErrorMessage("");
      const response = await fetch(`${backendUrl}/links`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          originalUrl,
          customCode: customCode || undefined,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || "Falha ao criar link.");
      }

      setOriginalUrl("");
      setCustomCode("");
      await fetchLinks();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Não foi possível criar o link."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (code: string) => {
    try {
      setActiveCode(code);
      setErrorMessage("");
      const response = await fetch(`${backendUrl}/links/${code}`, {
        method: "DELETE",
      });
      if (!response.ok && response.status !== 204) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || "Falha ao remover link.");
      }
      await fetchLinks();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Não foi possível remover o link."
      );
    } finally {
      setActiveCode("");
    }
  };

  const handleExport = async () => {
    try {
      setIsExporting(true);
      setErrorMessage("");
      const response = await fetch(`${backendUrl}/links/export`);
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || "Falha ao exportar CSV.");
      }
      const data = await response.json();
      if (data?.url) {
        window.open(data.url, "_blank", "noopener,noreferrer");
      }
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Não foi possível exportar o CSV."
      );
    } finally {
      setIsExporting(false);
    }
  };

  const handleOpen = async (code: string) => {
    try {
      setActiveCode(code);
      setErrorMessage("");
      const response = await fetch(`${backendUrl}/links/${code}`);
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || "Falha ao resolver o link.");
      }
      const data = await response.json();
      if (data?.originalUrl) {
        window.open(data.originalUrl, "_blank", "noopener,noreferrer");
      }
      await fetchLinks();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Não foi possível abrir o link."
      );
    } finally {
      setActiveCode("");
    }
  };

  useEffect(() => {
    fetchLinks();
  }, []);

  return (
    <div className="min-h-screen bg-[#e4e6ec]">
      <div className="px-3 container mx-auto lg:px-40">
        <header className="flex items-center justify-center lg:mx-50 xl:justify-start mt-8 xl:mt-14 mb-14 xl:mb-8 gap-2.5 font-semibold text-[#2c46b1]">
          <LogoMark />
          <span>brev.ly</span>
        </header>

        <main className="flex flex-col gap-5 xl:flex-row">
          {errorMessage ? (
            <div className="w-full rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
              {errorMessage}
            </div>
          ) : null}

          <section className="flex flex-col gap-6 rounded-lg bg-[#f9f9fb] p-8 w-full xl:min-w-[380px] xl:max-h-[340px]">
            <h1 className="text-xl font-semibold text-[#1f2025]">Novo link</h1>

            <form className="flex flex-col gap-4" onSubmit={handleCreate}>
              <InputField
                label="Link original"
                placeholder="https://exemplo.com"
                value={originalUrl}
                onChange={(event) => setOriginalUrl(event.target.value)}
                disabled={isSubmitting}
              />
              <InputField
                label="Link encurtado"
                placeholder="brev.ly/slug"
                value={customCode}
                onChange={(event) => setCustomCode(event.target.value)}
                disabled={isSubmitting}
              />

              <button
                className="h-12 rounded-lg bg-[#2c46b1] text-base font-medium text-white disabled:opacity-60"
                type="submit"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Salvando..." : "Salvar link"}
              </button>
            </form>
          </section>

          <section className="flex w-full flex-col gap-5 rounded-lg bg-[#f9f9fb] p-8">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-xl font-semibold text-[#1f2025]">Meus links</h2>
              <button
                className="inline-flex h-8 items-center gap-1.5 rounded bg-[#e4e6ec] px-2.5 text-sm text-[#4d505b] disabled:opacity-60"
                type="button"
                onClick={handleExport}
                disabled={isExporting || isLoading}
              >
                <IconDownload />
                <span>{isExporting ? "Baixando..." : "Baixar CSV"}</span>
              </button>
            </div>

            <div className="flex flex-col gap-4">
              <div className="h-px w-full bg-[#e4e6ec]" />

              {isLoading ? (
                <div className="flex items-center justify-center py-6 text-sm text-[#4d505b]">
                  Carregando links...
                </div>
              ) : hasLinks ? (
                <div className="flex flex-col gap-4">
                  {links.map((link) => (
                    <div
                      key={link.shortCode}
                      className="flex items-center justify-around gap-5 xl:min-h-[75px]"
                    >
                      <div className="flex flex-1 flex-col gap-1">
                        <button
                          type="button"
                          className="text-left text-sm font-medium text-[#2c46b1] w-[160px] xl:w-[350px] truncate disabled:opacity-60"
                          onClick={() => handleOpen(link.shortCode)}
                          disabled={activeCode === link.shortCode}
                        >
                          {getShortUrl(link)}
                        </button>
                        <p className="text-sm text-[#4d505b] flex-1 w-[160px] xl:w-[350px] truncate">
                          {link.originalUrl}
                        </p>
                      </div>

                      <span className="whitespace-nowrap text-sm text-[#4d505b]">
                        {link.accessCount} acessos
                      </span>

                      <div className="flex gap-1">
                        <IconButton
                          label="Copiar link"
                          onClick={() => handleCopy(getShortUrl(link))}
                          disabled={activeCode === link.shortCode}
                        >
                          <IconCopy />
                        </IconButton>
                        <IconButton
                          label="Remover link"
                          onClick={() => handleDelete(link.shortCode)}
                          disabled={activeCode === link.shortCode}
                        >
                          <IconTrash />
                        </IconButton>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center gap-3 py-3 text-[#4d505b]">
                  <IconLink className="text-[#74798b]" />
                  <span className="text-sm">Ainda não existem links cadastrados.</span>
                </div>
              )}
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}

type InputFieldProps = {
  label: string;
  placeholder: string;
  value: string;
  onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  disabled?: boolean;
};

function InputField({ label, placeholder, value, onChange, disabled }: InputFieldProps) {
  return (
    <label className="flex flex-col gap-2 text-sm text-[#4d505b]">
      <span>{label}</span>
      <input
        className="h-12 rounded-lg border border-[#cdcfd5] bg-white px-4 text-base text-[#1f2025] disabled:opacity-60"
        placeholder={placeholder}
        type="text"
        value={value}
        onChange={onChange}
        disabled={disabled}
      />
    </label>
  );
}

type IconButtonProps = {
  label: string;
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
};

function IconButton({ label, children, onClick, disabled }: IconButtonProps) {
  return (
    <button
      className="grid h-8 w-8 place-items-center rounded bg-[#e4e6ec] text-[#1f2025] disabled:opacity-60"
      type="button"
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  );
}

function LogoMark() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="27"
      height="23"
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

function IconDownload() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M8 2.5v6m0 0l2.5-2.5M8 8.5L5.5 6m-1 5h7"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconCopy() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="32"
      height="32"
      fill="none"
      viewBox="0 0 32 32"
    >
      <rect width="32" height="32" fill="#E4E6EC" rx="4"></rect>
      <path
        fill="#1F2025"
        d="M21.5 10h-8a.5.5 0 0 0-.5.5V13h-2.5a.5.5 0 0 0-.5.5v8a.5.5 0 0 0 .5.5h8a.5.5 0 0 0 .5-.5V19h2.5a.5.5 0 0 0 .5-.5v-8a.5.5 0 0 0-.5-.5M18 21h-7v-7h7zm3-3h-2v-4.5a.5.5 0 0 0-.5-.5H14v-2h7z"
      ></path>
    </svg>
  );
}

function IconTrash() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="32"
      height="32"
      fill="none"
      viewBox="0 0 32 32"
    >
      <rect width="32" height="32" fill="#E4E6EC" rx="4"></rect>
      <path
        fill="#1F2025"
        d="M21.5 11H19v-.5A1.5 1.5 0 0 0 17.5 9h-3a1.5 1.5 0 0 0-1.5 1.5v.5h-2.5a.5.5 0 0 0 0 1h.5v9a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1v-9h.5a.5.5 0 0 0 0-1m-7.5-.5a.5.5 0 0 1 .5-.5h3a.5.5 0 0 1 .5.5v.5h-4zM20 21h-8v-9h8zm-5-6.5v4a.5.5 0 0 1-1 0v-4a.5.5 0 0 1 1 0m3 0v4a.5.5 0 0 1-1 0v-4a.5.5 0 0 1 1 0"
      ></path>
    </svg>
  );
}

function IconLink({ className = "" }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="32"
      height="32"
      fill="none"
      viewBox="0 0 32 32"
      className={className}
    >
      <path
        fill="#74798B"
        d="M30 11.029a6.8 6.8 0 0 1-2 4.625L23.656 20a6.78 6.78 0 0 1-4.828 2h-.007A6.826 6.826 0 0 1 12 14.98a1 1 0 1 1 2 .056 4.828 4.828 0 0 0 6.67 4.599 4.8 4.8 0 0 0 1.566-1.049l4.344-4.343a4.829 4.829 0 0 0-6.829-6.83L18.376 8.79a1 1 0 0 1-1.414-1.414L18.338 6a6.83 6.83 0 0 1 11.18 2.309c.344.864.508 1.79.483 2.72M13.625 23.208l-1.375 1.375A4.8 4.8 0 0 1 8.825 26a4.829 4.829 0 0 1-3.411-8.242l4.336-4.344a4.829 4.829 0 0 1 8.25 3.55 1 1 0 1 0 2 .056A6.86 6.86 0 0 0 18 12a6.83 6.83 0 0 0-9.659 0L4 16.344a6.827 6.827 0 0 0 7.435 11.14A6.8 6.8 0 0 0 13.65 26l1.375-1.375a1 1 0 0 0-1.4-1.418"
      ></path>
    </svg>
  );
}

function isValidCustomCode(value: string) {
  return /^[a-zA-Z0-9_-]{4,32}$/.test(value);
}

function isValidUrl(value: string) {
  try {
    new URL(value);
    return true;
  } catch {
    return false;
  }
}

export default Home;
