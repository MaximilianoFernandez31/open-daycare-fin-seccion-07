import type { Metadata } from 'next';
import Link from 'next/link';
import { activationDefaults } from '@/app/_data/auth';
import { AuthField } from '@/components/auth/AuthField';
import { ConsentCheckbox } from '@/components/auth/ConsentCheckbox';
import { PrimaryButton } from '@/components/auth/PrimaryButton';
import { SunIcon } from '@/components/shared/icons';

export const metadata: Metadata = {
  title: 'Activar cuenta · OpenDayCare',
};

export default function ActivateAccountPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-canvas-warm p-10">
      <div className="w-full max-w-[440px]">
        <div className="w-[58px] h-[58px] rounded-[18px] bg-[linear-gradient(155deg,#F8C3A8,#F2937A)] flex items-center justify-center mb-[22px] shadow-[0_12px_26px_-10px_rgba(238,129,100,0.65)]">
          <SunIcon className="w-[30px] h-[30px] text-white" />
        </div>

        <h1 className="font-head font-semibold text-[32px] leading-[1.15] m-0 mb-2 text-ink">
          Bienvenida a OpenDayCare
        </h1>
        <p className="m-0 mb-[26px] text-[#94887B] text-[15.5px] leading-[1.55]">
          Te invitaron a seguir el día de tu hijo. Creá tu contraseña para
          activar la cuenta.
        </p>

        <div className="flex items-center gap-[14px] bg-white border-[1.5px] border-[#EADFD0] rounded-[16px] px-4 py-[14px] mb-[22px]">
          <div className="w-11 h-11 rounded-full bg-[#A9D9E8] text-[#1F7A93] font-head font-semibold text-[19px] flex items-center justify-center">
            {activationDefaults.childInitial}
          </div>
          <div>
            <div className="text-[13px] text-[#94887B]">
              Te invitaron a seguir a
            </div>
            <div className="font-head font-semibold text-[17px] text-ink">
              {activationDefaults.childName} · {activationDefaults.room}
            </div>
          </div>
        </div>

        <div className="mb-[18px]">
          <AuthField
            label="CÓDIGO DE INVITACIÓN"
            defaultValue={activationDefaults.inviteCode}
            code
          />
        </div>

        <div className="mb-[18px]">
          <AuthField
            label="EMAIL"
            type="email"
            defaultValue={activationDefaults.email}
          />
        </div>

        <div className="mb-[18px]">
          <AuthField
            label="CREAR CONTRASEÑA"
            type="password"
            placeholder="••••••••"
          />
        </div>

        <ConsentCheckbox>
          Autorizo a la guardería a tomar y compartir fotos de mi hijo dentro de
          la app.
        </ConsentCheckbox>

        <PrimaryButton href="/login">Activar mi cuenta</PrimaryButton>

        <p className="text-center m-0 mt-[22px] text-[#94887B] text-[14.5px]">
          ¿Ya tenés cuenta?{' '}
          <Link href="/login" className="text-[#C5503A] font-extrabold">
            Iniciar sesión
          </Link>
        </p>
      </div>
    </div>
  );
}
