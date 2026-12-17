"use client";

import { useState } from "react";

interface CrudColorInputProps {
  name: string;
  initialValue?: string;
}

export const isHexColor = (value: unknown): value is string =>
  typeof value === "string" &&
  /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(value);

function toPickerColor(value: string) {
  if (!isHexColor(value)) {
    return "#000000";
  }

  if (value.length === 4) {
    return `#${value[1]}${value[1]}${value[2]}${value[2]}${value[3]}${value[3]}`;
  }

  return value;
}

export function CrudColorInput({
  name,
  initialValue = "#000000",
}: CrudColorInputProps) {
  const [value, setValue] = useState(initialValue);

  return (
    <div className="crud-color-control">
      <input
        className="crud-color-picker"
        type="color"
        aria-label="Kleur kiezen"
        value={toPickerColor(value)}
        onChange={(event) => setValue(event.target.value)}
      />
      <input
        name={name}
        type="text"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder="#000000"
        pattern="^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$"
        title="Vul een hex-kleurcode in, bijvoorbeeld #2A8D76"
        aria-label="Hex-kleurcode"
        required
      />
    </div>
  );
}
