
"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, X } from "lucide-react";
import "../Styling/Login.Modal.css";

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function LoginModal({ isOpen, onClose }: LoginModalProps) {
  const router = useRouter();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [notice, setNotice] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleClose = useCallback(() => {
    setIdentifier("");
    setPassword("");
    setNotice("");
    setShowPassword(false);
    onClose();
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") handleClose();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleClose, isOpen]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setNotice("");
    setIsLoading(true);

    try {

      const result = await signIn("credentials", {
        identifier,
        password,
        redirect: false,
      });

      if (!result || result.error) {
        setNotice("Gebruikersnaam, e-mailadres of wachtwoord is onjuist.");
        return;
      }

      handleClose();
      router.replace("/admin/pinpoints");
router.refresh();
    } catch {
      setNotice("Er is iets misgegaan. Probeer het opnieuw.");
    } finally {
      console.log("Login attempt finished");
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="Login_Modal_Overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) handleClose();
      }}
    >
      <section
        className="Login_Modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="Login_Modal_Title"
      >
        <button
          className="Login_Modal_Close"
          type="button"
          onClick={handleClose}
          aria-label="Sluit het inlogvenster"
        >
          <X size={24} />
        </button>

        <div className="Login_Modal_Logo">
          <img src="/GLR_Echtwerk_Logo.png" alt="GLR EchtWerk" />
        </div>

        <div className="Login_Modal_Content">
          <h2 id="Login_Modal_Title">Inloggen</h2>

          <p className="Login_Modal_Description">
            Log in op je GLR EchtWerk account om verder te gaan.
          </p>

          <form onSubmit={handleSubmit}>
            <label htmlFor="login-identifier">
              Gebruikersnaam of e-mailadres
            </label>

            <input
              id="login-identifier"
              type="text"
              value={identifier}
              onChange={(event) => setIdentifier(event.target.value)}
              placeholder="Gebruikersnaam of e-mailadres"
              autoComplete="username"
              required
            />

            <label htmlFor="login-password">Wachtwoord</label>

            <div className="Login_Modal_Password">
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Wachtwoord"
                autoComplete="current-password"
                required
              />

              <button
                type="button"
                onClick={() => setShowPassword((previous) => !previous)}
                aria-label={
                  showPassword ? "Verberg wachtwoord" : "Toon wachtwoord"
                }
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>

            {notice && (
              <p className="Login_Modal_Notice" role="status">
                {notice}
              </p>
            )}

            <button
              className="Login_Modal_Submit"
              type="submit"
              disabled={isLoading}
            >
              {isLoading ? "Bezig met inloggen..." : "Inloggen"}
              <span aria-hidden="true">→</span>
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
