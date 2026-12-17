"use client";

import {
  Fragment,
  useState,
  type ChangeEvent,
  type FormEvent,
  type ReactNode,
} from "react";
import { X } from "lucide-react";
import { CrudColorInput } from "./CrudColorInput";
import {
  PinpointLocationPicker,
  type LocationCoordinates,
} from "./PinpointLocationPicker";

interface EditableRow extends Record<string, ReactNode> {
  id?: number | string;
}

export interface CrudFormField {
  key: string;
  label: string;
  type?:
    | "text"
    | "textarea"
    | "email"
    | "password"
    | "color"
    | "number"
    | "select"
    | "file";
  required?: boolean;
  displayKey?: string;
  description?: string;
  min?: number;
  max?: number;
  step?: number | "any";
  accept?: string;
  multiple?: boolean;
  maxFileSize?: number;
  maxFiles?: number;
  options?: { label: string; value: string | number }[];
}

export interface LocationPickerFields {
  latitudeKey: string;
  longitudeKey: string;
}

interface CrudEditModalProps {
  item: EditableRow;
  columns: { label: string; key: string }[];
  fields?: CrudFormField[];
  locationPicker?: LocationPickerFields;
  mode?: "create" | "update";
  error?: string | null;
  saving?: boolean;
  onClose: () => void;
  onSave: (item: EditableRow, uploads?: Record<string, File[]>) => void;
}

export function CrudEditModal({
  item,
  columns,
  fields,
  locationPicker,
  mode = "update",
  error,
  saving = false,
  onClose,
  onSave,
}: CrudEditModalProps) {
  const [formError, setFormError] = useState<string | null>(null);
  const [coordinateValues, setCoordinateValues] = useState<
    Record<string, string>
  >(() => {
    if (!locationPicker) {
      return {};
    }

    const latitude = item[locationPicker.latitudeKey];
    const longitude = item[locationPicker.longitudeKey];

    return {
      [locationPicker.latitudeKey]:
        typeof latitude === "number" || typeof latitude === "string"
          ? String(latitude)
          : "",
      [locationPicker.longitudeKey]:
        typeof longitude === "number" || typeof longitude === "string"
          ? String(longitude)
          : "",
    };
  });
  const [coordinateError, setCoordinateError] = useState<string | null>(null);

  const latitudeValue = locationPicker
    ? coordinateValues[locationPicker.latitudeKey] ?? ""
    : "";
  const longitudeValue = locationPicker
    ? coordinateValues[locationPicker.longitudeKey] ?? ""
    : "";
  const latitude = latitudeValue.trim() === "" ? NaN : Number(latitudeValue);
  const longitude =
    longitudeValue.trim() === "" ? NaN : Number(longitudeValue);
  const selectedLocation: LocationCoordinates | undefined =
    Number.isFinite(latitude) &&
    latitude >= -90 &&
    latitude <= 90 &&
    Number.isFinite(longitude) &&
    longitude >= -180 &&
    longitude <= 180
      ? { latitude, longitude }
      : undefined;
  const editableFields: CrudFormField[] =
    fields ??
    columns.map(({ key, label }) => ({ key, label, type: "text" as const }));

  const renderField = ({
    key,
    label,
    type = "text",
    required,
    min,
    max,
    step,
    accept,
    multiple,
    description,
    options,
  }: CrudFormField): ReactNode => {
    const currentValue = item[key];
    const isPasswordField = type === "password";
    const inputType = type === "select" ? undefined : type;
    const isCoordinateInput =
      key === locationPicker?.latitudeKey ||
      key === locationPicker?.longitudeKey;
    const isRequired = isCoordinateInput
      ? false
      : (required ?? (!isPasswordField || mode === "create"));

    return (
      <label>
        {label}:
        {type === "color" ? (
          <CrudColorInput
            key={`${key}-${String(currentValue ?? "")}`}
            name={key}
            initialValue={
              currentValue == null || String(currentValue) === ""
                ? "#000000"
                : String(currentValue)
            }
          />
        ) : type === "select" ? (
          <select
            name={key}
            defaultValue={currentValue == null ? "" : String(currentValue)}
            required={isRequired}
          >
            <option value="" disabled>
              Kies {label.toLowerCase()}
            </option>
            {options?.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        ) : type === "file" ? (
          <input
            name={key}
            type="file"
            accept={accept}
            multiple={multiple}
            required={isRequired}
          />
        ) : type === "textarea" ? (
          <textarea
            name={key}
            defaultValue={currentValue == null ? "" : String(currentValue)}
            required={isRequired}
            rows={4}
          />
        ) : (
          <input
            name={key}
            type={inputType}
            {...(isCoordinateInput
              ? {
                  value: coordinateValues[key] ?? "",
                  onChange: (event: ChangeEvent<HTMLInputElement>) => {
                    setCoordinateValues((current) => ({
                      ...current,
                      [key]: event.target.value,
                    }));
                    setCoordinateError(null);
                  },
                }
              : {
                  defaultValue:
                    isPasswordField || currentValue == null
                      ? ""
                      : String(currentValue),
                })}
            placeholder={
              isPasswordField && mode === "update"
                ? "Laat leeg om het wachtwoord te behouden"
                : undefined
            }
            autoComplete={isPasswordField ? "new-password" : undefined}
            min={isCoordinateInput ? undefined : min}
            max={isCoordinateInput ? undefined : max}
            step={step}
            required={isRequired}
          />
        )}
        {description && <span className="crud-form-help">{description}</span>}
      </label>
    );
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (locationPicker && !selectedLocation) {
      setCoordinateError("Zoek of kies een geldige locatie voordat je opslaat.");
      return;
    }
    setCoordinateError(null);

    const formData = new FormData(event.currentTarget);
    const updatedItem = { ...item };
    const uploads: Record<string, File[]> = {};

    for (const {
      key,
      type,
      displayKey,
      options,
      maxFileSize,
      maxFiles,
    } of editableFields) {
      if (type === "file") {
        const files = formData
          .getAll(key)
          .filter(
            (entry): entry is File =>
              entry instanceof File && entry.size > 0,
          );
        if (maxFiles !== undefined && files.length > maxFiles) {
          setFormError(`Je kunt maximaal ${maxFiles} bestanden toevoegen.`);
          return;
        }
        if (
          maxFileSize !== undefined &&
          files.some((file) => file.size > maxFileSize)
        ) {
          setFormError(
            `Elk bestand mag maximaal ${Math.floor(maxFileSize / (1024 * 1024))} MB zijn.`,
          );
          return;
        }
        uploads[key] = files;
        continue;
      }

      const nextValue = String(formData.get(key) ?? "");
      const isPasswordField = type === "password" || /password|wachtwoord/i.test(key);

      if (isPasswordField && nextValue === "") {
        continue;
      }

      updatedItem[key] = type === "number" ? Number(nextValue) : nextValue;
      if (displayKey) {
        updatedItem[displayKey] = options?.find(
          (option) => String(option.value) === nextValue,
        )?.label;
      }
    }

    setFormError(null);
    onSave(updatedItem, uploads);
  };

  return (
    <div
      className="archive-confirmation-overlay"
      onMouseDown={(event) => {
        if (!saving && event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <section
        className="archive-confirmation add-user-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-item-title"
      >
        <header className="archive-confirmation-header">
          <h2 id="edit-item-title">
            {mode === "create" ? "Gegevens toevoegen" : "Gegevens bewerken"}
          </h2>

          <button
            type="button"
            className="add-user-modal-close"
            onClick={onClose}
            aria-label="Sluiten"
            disabled={saving}
          >
            <X size={24} />
          </button>
        </header>

        <form
          className={`archive-confirmation-content add-user-form${locationPicker ? " pinpoint-edit-form" : ""}`}
          onSubmit={handleSubmit}
        >
          {(error || formError) && (
            <p className="crud-error" role="alert">
              {formError ?? error}
            </p>
          )}
          {editableFields.map((field) => {
            if (locationPicker && field.key === locationPicker.latitudeKey) {
              const longitudeField = editableFields.find(
                ({ key }) => key === locationPicker.longitudeKey,
              );
              if (!longitudeField) {
                return <Fragment key={field.key}>{renderField(field)}</Fragment>;
              }

              return (
                <Fragment key={field.key}>
                  <PinpointLocationPicker
                    latitude={selectedLocation?.latitude}
                    longitude={selectedLocation?.longitude}
                    onLocationSelect={({ latitude, longitude }) => {
                      setCoordinateValues((current) => ({
                        ...current,
                        [locationPicker.latitudeKey]: String(latitude),
                        [locationPicker.longitudeKey]: String(longitude),
                      }));
                      setCoordinateError(null);
                    }}
                  />
                  {coordinateError && (
                    <p className="pinpoint-location-error" role="alert">
                      {coordinateError}
                    </p>
                  )}
                  <details className="pinpoint-coordinate-details">
                    <summary>Coördinaten handmatig invoeren</summary>
                    {renderField(field)}
                    {renderField(longitudeField)}
                  </details>
                </Fragment>
              );
            }

            if (locationPicker && field.key === locationPicker.longitudeKey) {
              return null;
            }

            return <Fragment key={field.key}>{renderField(field)}</Fragment>;
          })}

          <button className="add-user-submit" type="submit" disabled={saving}>
            {saving ? "Opslaan..." : "Opslaan"}
          </button>
        </form>
      </section>
    </div>
  );
}
