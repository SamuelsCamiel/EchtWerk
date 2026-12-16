"use client";

import type { Translations } from "../translations";
import "../Styling/Login.Modal.css";

interface IdleResetModalProps {
  secondsRemaining: number;
  messages: Translations;
}

export function IdleResetModal({
  secondsRemaining,
  messages,
}: IdleResetModalProps) {
  return (
    <div className="Login_Modal_Overlay">
      <section
        className="Login_Modal Idle_Reset_Modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="Idle_Reset_Title"
        aria-describedby="Idle_Reset_Description"
      >
        <div className="Login_Modal_Logo">
          <img src="/GLR_Echtwerk_Logo.png" alt={messages.logoAlt} />
        </div>

        <div className="Login_Modal_Content">
          <h2 id="Idle_Reset_Title">{messages.idleResetHeading}</h2>
          <p
            className="Login_Modal_Description"
            id="Idle_Reset_Description"
          >
            {messages.idleResetDescription}
          </p>
          <p className="Idle_Reset_Prompt">
            <span className="Idle_Reset_Label">Reset</span> over
          </p>
          <p className="Idle_Reset_Countdown" role="timer" aria-live="off">
            {Math.floor(secondsRemaining / 60)}:
            {String(secondsRemaining % 60).padStart(2, "0")}
          </p>
        </div>
      </section>
    </div>
  );
}
