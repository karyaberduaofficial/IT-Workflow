"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Fingerprint, ShieldAlert, X } from "lucide-react";

export interface StepUpRequest {
  title: string;
  actionSummary: string;
  blastRadiusWarning: string;
  requiresFourEyes?: boolean;
  onConfirm: (reason: string) => Promise<void> | void;
}

export function StepUpDialog({
  request,
  onClose,
}: {
  request: StepUpRequest | null;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const titleId = useId();
  const [reason, setReason] = useState("Penanganan insiden operasional terverifikasi");
  const [totp, setTotp] = useState("482910");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const el = dialogRef.current;
    if (!el) return;
    if (request && !el.open) {
      el.showModal();
    } else if (!request && el.open) {
      el.close();
    }
  }, [request]);

  const handleConfirm = async () => {
    if (!request || totp.trim().length < 6) return;
    setBusy(true);
    try {
      await request.onConfirm(reason.trim() || "Aksi operasional terverifikasi");
      dialogRef.current?.close();
      onClose();
    } finally {
      setBusy(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={() => {
        if (dialogRef.current) dialogRef.current.returnValue = "";
        onClose();
      }}
    >
      {request ? (
        <div className="p-5">
          <div className="flex items-start justify-between gap-4 border-b border-[var(--border-hairline)] pb-3.5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-300">
                <ShieldAlert className="h-5 w-5" />
              </div>
              <div>
                <h1 id={titleId} className="text-sm font-bold text-[var(--text-primary)]">
                  {request.title}
                </h1>
                <p className="text-xs text-[var(--text-muted)]">
                  Step-Up 2FA / Passkey Wajib • TTL 30 detik • Dicatat di Audit SHA-384
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              aria-label="Tutup dialog"
              className="rounded-md p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-4 space-y-3.5 text-xs">
            <div className="rounded-lg border border-red-500/35 bg-red-500/10 p-3 text-red-700 dark:text-red-300">
              <div className="font-bold">Ringkasan Blast Radius (Dampak Infrastruktur)</div>
              <p className="mt-1 leading-relaxed">{request.blastRadiusWarning}</p>
            </div>

            <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-3">
              <div className="text-[11px] font-semibold text-[var(--text-muted)]">Aksi yang akan dieksekusi:</div>
              <div className="mt-0.5 font-semibold text-[var(--text-primary)]">{request.actionSummary}</div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block space-y-1">
                <span className="font-semibold text-[var(--text-secondary)]">Alasan untuk Audit Log</span>
                <input
                  type="text"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-2 text-xs text-[var(--text-primary)] focus:border-blue-600 focus:outline-none"
                />
              </label>

              <label className="block space-y-1">
                <span className="font-semibold text-[var(--text-secondary)]">Kode 2FA / Passkey (6 Digit)</span>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={totp}
                  onChange={(e) => setTotp(e.target.value.replace(/\D/g, ""))}
                  className="w-full rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-2 font-mono text-xs tracking-widest text-[var(--text-primary)] focus:border-blue-600 focus:outline-none"
                />
              </label>
            </div>

            {request.requiresFourEyes ? (
              <p className="text-[11px] text-amber-700 dark:text-amber-300">
                Mode Four-Eyes aktif: salinan bukti eksekusi dikirim langsung ke IT Manager &amp; Audit Hash-Chain.
              </p>
            ) : null}
          </div>

          <div className="mt-5 flex items-center justify-end gap-2.5 border-t border-[var(--border-hairline)] pt-4">
            <button
              type="button"
              autoFocus
              onClick={() => dialogRef.current?.close()}
              className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
            >
              Batal
            </button>
            <button
              type="button"
              disabled={busy || totp.length < 6}
              onClick={handleConfirm}
              className="inline-flex items-center gap-1.5 rounded-md bg-blue-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-50"
            >
              <Fingerprint className="h-3.5 w-3.5" />
              <span>{busy ? "Memverifikasi..." : "Verifikasi & Jalankan"}</span>
            </button>
          </div>
        </div>
      ) : null}
    </dialog>
  );
}
