"use client";

import React, { useState } from "react";
import { Lock, LogIn, AlertCircle, Loader2 } from "lucide-react";

interface LoginFormProps {
  onSuccess?: () => void;
  nextPath?: string;
}

export default function LoginForm({ onSuccess, nextPath = "/" }: LoginFormProps) {
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        setError(data.error || "Gagal masuk. Periksa kata sandi admin.");
        return;
      }

      setPassword("");
      if (onSuccess) {
        onSuccess();
      } else {
        window.location.href = nextPath;
      }
    } catch {
      setError("Gagal menghubungi server login.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-humaira-cream flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl p-7 border border-humaira-gold/30 shadow-soft space-y-5">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-humaira-goldLight/60 border border-humaira-gold/30 flex items-center justify-center text-humaira-goldDark">
            <Lock className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold font-serif text-humaira-plum">
            Login Admin Cahaya Humaira
          </h1>
          <p className="text-xs text-humaira-plumMuted">
            Masukkan kata sandi admin (<code>ADMIN_PASSWORD</code>) untuk mengakses dashboard, upload, dan otorisasi YouTube.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="admin-password"
              className="block text-xs font-semibold text-humaira-plum mb-1.5"
            >
              Kata Sandi Admin
            </label>
            <input
              id="admin-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoFocus
              placeholder="Masukkan ADMIN_PASSWORD..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-humaira-gold/30 text-sm bg-humaira-cream/30 text-humaira-plum focus:outline-none focus:ring-2 focus:ring-humaira-gold/40"
            />
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading || !password}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-humaira-plum text-white text-sm font-bold shadow hover:bg-humaira-plum/90 transition-all disabled:opacity-50 cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Memverifikasi...</span>
              </>
            ) : (
              <>
                <LogIn className="w-4 h-4" />
                <span>Masuk ke Dashboard</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
