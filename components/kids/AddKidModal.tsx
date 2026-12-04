'use client';

import { type FormEvent, useState } from 'react';
import {
  type AddKidFormValues,
  parseBirthDate,
} from '@/app/_data/kids-store';

interface AddKidModalProps {
  onClose: () => void;
  onSave: (values: AddKidFormValues) => void;
}

type FormErrors = Partial<Record<'fullName' | 'birthDate', string>>;

const INITIAL_VALUES: AddKidFormValues = {
  fullName: '',
  birthDate: '',
  room: 'Soles',
  allergiesText: '',
  medicalNotes: '',
};

const labelClassName =
  'block text-[12px] font-extrabold tracking-[0.7px] text-[#94887B] mb-2';

const inputClassName =
  'w-full px-4 py-[13px] rounded-[14px] border-[1.5px] border-[#EADFD0] bg-white text-[15px] text-ink placeholder-[#B6A99B] outline-none focus:border-[#F2A78E]';

export function AddKidModal({ onClose, onSave }: AddKidModalProps) {
  const [values, setValues] = useState<AddKidFormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<FormErrors>({});

  function updateValue<K extends keyof AddKidFormValues>(
    field: K,
    value: AddKidFormValues[K]
  ) {
    setValues((previous) => ({ ...previous, [field]: value }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors: FormErrors = {};

    if (!values.fullName.trim()) {
      nextErrors.fullName = 'Ingresa el nombre completo.';
    }

    if (!values.birthDate.trim()) {
      nextErrors.birthDate = 'Ingresa la fecha de nacimiento.';
    } else if (!parseBirthDate(values.birthDate)) {
      nextErrors.birthDate = 'Usa una fecha válida dd/mm/aaaa.';
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) return;

    onSave(values);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center px-6 py-10 bg-[#3F362E]/45">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-[520px] bg-[#FBF4EC] border border-[#ECE0D0] rounded-[24px] shadow-[0_20px_50px_-24px_rgba(63,54,46,0.35)] overflow-hidden"
      >
        <div className="flex items-center justify-between px-[26px] py-5 border-b border-[#ECE0D0]">
          <button
            type="button"
            onClick={onClose}
            className="text-[#94887B] font-bold text-[15px]"
          >
            Cancelar
          </button>
          <span className="font-head font-semibold text-[18px] text-ink">
            Agregar niño
          </span>
          <button
            type="submit"
            className="text-[#D9583C] font-extrabold text-[15px]"
          >
            Guardar
          </button>
        </div>

        <div className="px-[26px] py-6">
          <div className="mb-[18px]">
            <label htmlFor="kid-full-name" className={labelClassName}>
              NOMBRE COMPLETO
            </label>
            <input
              id="kid-full-name"
              type="text"
              value={values.fullName}
              onChange={(event) =>
                updateValue('fullName', event.target.value)
              }
              placeholder="Ej. Martina López"
              aria-invalid={Boolean(errors.fullName)}
              className={inputClassName}
            />
            {errors.fullName && (
              <p className="text-[12.5px] font-bold text-[#C5413A] mt-1">
                {errors.fullName}
              </p>
            )}
          </div>

          <div className="flex gap-[14px] mb-[18px]">
            <div className="flex-1">
              <label htmlFor="kid-birth-date" className={labelClassName}>
                FECHA DE NACIMIENTO
              </label>
              <input
                id="kid-birth-date"
                type="text"
                value={values.birthDate}
                onChange={(event) =>
                  updateValue('birthDate', event.target.value)
                }
                placeholder="dd/mm/aaaa"
                aria-invalid={Boolean(errors.birthDate)}
                className={inputClassName}
              />
              {errors.birthDate && (
                <p className="text-[12.5px] font-bold text-[#C5413A] mt-1">
                  {errors.birthDate}
                </p>
              )}
            </div>

            <div className="flex-1">
              <label htmlFor="kid-room" className={labelClassName}>
                SALA
              </label>
              <div className="relative">
                <select
                  id="kid-room"
                  value={values.room}
                  onChange={(event) => updateValue('room', event.target.value)}
                  className={`${inputClassName} appearance-none pr-10 font-bold`}
                >
                  <option value="Soles">Soles</option>
                </select>
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#B0A290"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none"
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </div>
            </div>
          </div>

          <div className="mb-[18px]">
            <label htmlFor="kid-allergies" className={labelClassName}>
              ALERGIAS (ETIQUETAS)
            </label>
            <input
              id="kid-allergies"
              type="text"
              value={values.allergiesText}
              onChange={(event) =>
                updateValue('allergiesText', event.target.value)
              }
              placeholder="Ej. Maní, Lactosa"
              className={inputClassName}
            />
          </div>

          <div>
            <label htmlFor="kid-medical-notes" className={labelClassName}>
              NOTAS MÉDICAS
            </label>
            <textarea
              id="kid-medical-notes"
              value={values.medicalNotes}
              onChange={(event) =>
                updateValue('medicalNotes', event.target.value)
              }
              placeholder="Indicaciones, medicación, contactos…"
              className={`${inputClassName} min-h-[90px] resize-y leading-relaxed`}
            />
          </div>
        </div>
      </form>
    </div>
  );
}
