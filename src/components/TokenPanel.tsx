"use client";

import { useState, useSyncExternalStore, useTransition } from "react";
import { Copy, KeyRound, LoaderCircle } from "lucide-react";
import { createToken } from "@/app/actions";

function CopyBox({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div>
      <p className="mb-1.5 ml-1 text-[13px] font-bold">{label}</p>
      <div className="flex items-center gap-2 rounded-[18px] bg-white/80 p-2 pl-3">
        <code className="min-w-0 flex-1 break-all font-mono text-[13px]">{value}</code>
        <button
          type="button"
          onClick={async () => {
            await navigator.clipboard.writeText(value);
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
          }}
          className="inline-flex shrink-0 items-center gap-1 rounded-full bg-ink px-3 py-1.5 text-xs font-bold text-white"
        >
          <Copy className="size-3.5" /> {copied ? "Tersalin" : "Salin"}
        </button>
      </div>
    </div>
  );
}

export default function TokenPanel({ hasToken }: { hasToken: boolean }) {
  const [token, setToken] = useState<string | null>(null);
  const origin = useSyncExternalStore(
    () => () => {},
    () => window.location.origin,
    () => "",
  );
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="space-y-4">
      {origin && <CopyBox label="Alamat (URL) mode otomatis" value={`${origin}/api/scan?auto=1`} />}

      {token ? (
        <>
          <CopyBox label="Token pribadimu" value={token} />
          <p className="text-xs font-semibold text-warn">
            Token ini hanya tampil sekali. Salin sekarang dan jangan dibagikan ke orang lain.
          </p>
        </>
      ) : (
        <button
          type="button"
          disabled={pending}
          onClick={() =>
            startTransition(async () => {
              try {
                setError(null);
                setToken(await createToken());
              } catch {
                setError("Gagal membuat token. Coba lagi.");
              }
            })
          }
          className="btn btn-ink w-full"
        >
          {pending ? <LoaderCircle className="size-5 animate-spin" /> : <KeyRound className="size-5" />}
          {hasToken ? "Buat token baru (token lama tidak berlaku)" : "Buat token pribadi"}
        </button>
      )}
      {error && <p className="text-sm text-warn">{error}</p>}
    </div>
  );
}
