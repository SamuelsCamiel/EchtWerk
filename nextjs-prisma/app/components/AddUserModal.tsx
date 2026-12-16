"use client";

import type { FormEvent } from "react";
import { X } from "lucide-react";

interface NewUser {
  name: string;
  email: string;
  password: string;
  role: string;
}

interface AddUserModalProps {
  onClose: () => void;
  onSubmit: (user: NewUser) => void;
}

export function AddUserModal({ onClose, onSubmit }: AddUserModalProps) {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    onSubmit({
      name: String(formData.get("name")),
      email: String(formData.get("email")),
      password: String(formData.get("password")),
      role: String(formData.get("role")),
    });
  };

  return (
    <div
      className="archive-confirmation-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <section
        className="archive-confirmation add-user-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-user-title"
      >
        <header className="archive-confirmation-header">
          <h2 id="add-user-title">Gebruiker toevoegen</h2>

          <button
            type="button"
            className="add-user-modal-close"
            onClick={onClose}
            aria-label="Sluiten"
          >
            <X size={24} />
          </button>
        </header>

        <form
          className="archive-confirmation-content add-user-form"
          onSubmit={handleSubmit}
        >
          <label>
            Naam gebruiker:
            <input name="name" type="text" autoComplete="name" required />
          </label>

          <label>
            Email:
            <input name="email" type="email" autoComplete="email" required />
          </label>

          <label>
            Wachtwoord:
            <input
              name="password"
              type="password"
              autoComplete="new-password"
              required
            />
          </label>

          <label>
            Rol:
            <select name="role" defaultValue="" required>
              <option value="" disabled>
                Kies een rol
              </option>
              <option value="Admin">Admin</option>
              <option value="Beheerder">Beheerder</option>
            </select>
          </label>

          <button className="add-user-submit" type="submit">
            Toevoegen
          </button>
        </form>
      </section>
    </div>
  );
}
