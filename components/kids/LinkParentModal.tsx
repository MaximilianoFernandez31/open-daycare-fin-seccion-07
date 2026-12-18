'use client';

import { type FormEvent, useState } from 'react';
import type { Kid } from '@/app/_data/kids';
import {
  buildInviteCode,
  type LinkParentFormValues,
  type ParentRelation,
} from '@/app/_data/kids-store';
import {
  CloseIcon,
  InfoIcon,
  SendIcon,
} from '@/components/shared/icons';

interface LinkParentModalProps {
  kid: Kid;
  onClose: () => void;
  onInvite: (values: LinkParentFormValues) => void;
}

type FormErrors = Partial<Record<'name' | 'email', string>>;

const RELATION_OPTIONS: ParentRelation[] = ['Mamá', 'Papá', 'Tutor/a'];

const INITIAL_VALUES: LinkParentFormValues = {
  name: '',
  email: '',
  relation: 'Mamá',
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const labelClassName =
  'block text-[12px] font-extrabold tracking-[0.7px] text-[#94887B] mb-2';

const inputClassName =
  'w-full px-4 py-[13px] rounded-[14px] border-[1.5px] border-[#EADFD0] bg-white text-[15px] text-ink placeholder-[#B6A99B] outline-none focus:border-[#9FB8EC]';

export function LinkParentModal({
  kid,
  onClose,
  onInvite,
}: LinkParentModalProps) {
  const [values, setValues] = useState<LinkParentFormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<FormErrors>({});
  const inviteCode = buildInviteCode(kid.id);

  function updateValue<K extends keyof LinkParentFormValues>(
    field: K,
    value: LinkParentFormValues[K]
  ) {
    setValues((previous) => ({ ...previous, [field]: value }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors: FormErrors = {};
    const name = values.name.trim();
    const email = values.email.trim();

    if (!name) {
      nextErrors.name = 'Ingresa el nombre del padre o madre.';
    }

    if (!email) {
      nextErrors.email = 'Ingresa el email.';
    } else if (!EMAIL_PATTERN.test(email)) {
      nextErrors.email = 'Usa un email válido, ej. correo@ejemplo.com.';
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) return;

    onInvite({ name, email, relation: values.relation });
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="link-parent-title"
      className="fixed inset-0 z-50 flex items-start justify-center px-6 py-10 bg-[#3F362E]/45 overflow-y-auto"
    >
      <form
        onSubmit={handleSubmit}
        noValidate
        className="w-full max-w-[480px] bg-[#FBF4EC] border border-[#ECE0D0] rounded-[24px] shadow-[0_20px_50px_-24px_rgba(63,54,46,0.35)] overflow-hidden"
      >
        <div className="flex items-center justify-between px-[26px] py-5 border-b border-[#ECE0D0]">
          <div>
            <div
              id="link-parent-title"
              className="font-head font-semibold text-[18px] text-ink"
            >
              Vincular padre
            </div>
            <div className="text-[13px] text-[#A89A8B]">
              a {kid.fullName}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="w-[34px] h-[34px] rounded-[10px] bg-[#F0E6D8] text-[#94887B] flex items-center justify-center"
          >
            <CloseIcon className="w-[18px] h-[18px]" />
          </button>
        </div>

        <div className="px-[26px] py-[22px]">
          <div className="flex gap-[11px] bg-[#E3ECFB] rounded-[14px] px-4 py-[13px] mb-5">
            <InfoIcon className="w-5 h-5 text-[#4E72C8] shrink-0 mt-px" />
            <span className="text-[13.5px] text-[#3F5694] leading-[1.45]">
              Le enviaremos un correo con un código para que active su cuenta.
              Solo verá el feed de {kid.firstName}.
            </span>
          </div>

          <div className="mb-[18px]">
            <label htmlFor="link-parent-name" className={labelClassName}>
              NOMBRE DEL PADRE/MADRE
            </label>
            <input
              id="link-parent-name"
              type="text"
              value={values.name}
              onChange={(event) => {
                updateValue('name', event.target.value);
                if (errors.name) {
                  setErrors((previous) => ({ ...previous, name: undefined }));
                }
              }}
              placeholder="Ej. Diego Fernández"
              aria-invalid={Boolean(errors.name)}
              className={inputClassName}
            />
            {errors.name && (
              <p className="text-[12.5px] font-bold text-[#C5413A] mt-1">
                {errors.name}
              </p>
            )}
          </div>

          <div className="mb-[18px]">
            <label htmlFor="link-parent-email" className={labelClassName}>
              EMAIL
            </label>
            <input
              id="link-parent-email"
              type="email"
              value={values.email}
              onChange={(event) => {
                updateValue('email', event.target.value);
                if (errors.email) {
                  setErrors((previous) => ({ ...previous, email: undefined }));
                }
              }}
              placeholder="correo@ejemplo.com"
              aria-invalid={Boolean(errors.email)}
              className={inputClassName}
            />
            {errors.email && (
              <p className="text-[12.5px] font-bold text-[#C5413A] mt-1">
                {errors.email}
              </p>
            )}
          </div>

          <div className="mb-5">
            <div className="text-[12px] font-extrabold tracking-[0.7px] text-[#94887B] mb-[10px]">
              PARENTESCO
            </div>
            <div className="flex gap-[9px]" role="group" aria-label="Parentesco">
              {RELATION_OPTIONS.map((relation) => {
                const isActive = values.relation === relation;
                return (
                  <button
                    key={relation}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => updateValue('relation', relation)}
                    className={`flex-1 py-[11px] rounded-full border-[1.5px] font-extrabold text-[14px] ${
                      isActive
                        ? 'border-[#9FB8EC] bg-[#CCD8F4] text-[#4E72C8]'
                        : 'border-[#ECE0D0] bg-[#FFFDF9] text-[#6E6359]'
                    }`}
                  >
                    {relation}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="bg-[#FBF1D6] border-[1.5px] border-dashed border-[#E6D08A] rounded-[16px] p-[18px] text-center mb-5">
            <div className="text-[12px] font-extrabold tracking-[0.7px] text-[#A88526] mb-2">
              CÓDIGO DE INVITACIÓN
            </div>
            <div className="font-head font-semibold text-[34px] tracking-[7px] text-[#8A7234]">
              {inviteCode}
            </div>
            <div className="text-[13px] text-[#A88526] mt-[6px]">
              Vence en 7 días
            </div>
          </div>

          <button
            type="submit"
            className="flex items-center justify-center gap-[9px] w-full p-[14px] rounded-[14px] bg-gradient-to-b from-[#F4977E] to-[#EE8164] text-white font-extrabold text-[15.5px] shadow-[0_10px_22px_-8px_rgba(238,129,100,0.7)]"
          >
            <SendIcon className="w-[19px] h-[19px]" />
            Enviar invitación
          </button>
        </div>
      </form>
    </div>
  );
}
