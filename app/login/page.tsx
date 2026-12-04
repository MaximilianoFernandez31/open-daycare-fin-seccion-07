import type { Metadata } from 'next';
import Link from 'next/link';
import { loginDefaults } from '@/app/_data/auth';
import { AuthField } from '@/components/auth/AuthField';
import { PrimaryButton } from '@/components/auth/PrimaryButton';
import { SunIcon } from '@/components/shared/icons';

export const metadata: Metadata = {
  title: 'Iniciar sesión · OpenDayCare',
};

export default function LoginPage() {
  return (
    <div className="min-h-screen grid grid-cols-1 md:grid-cols-[1.05fr_1fr] bg-canvas-warm">
      <div className="relative overflow-hidden bg-[linear-gradient(155deg,#F6A98E_0%,#F2937A_45%,#EC7E62_100%)] flex flex-col justify-between gap-10 p-10 md:px-[60px] md:py-[56px] text-white">
        <div className="absolute w-[420px] h-[420px] rounded-full bg-[rgba(255,255,255,0.12)] -top-[140px] -right-[120px]" />
        <div className="absolute w-[300px] h-[300px] rounded-full bg-[rgba(255,255,255,0.10)] -bottom-[110px] -left-[80px]" />

        <div className="relative flex items-center gap-[13px]">
          <div className="w-[46px] h-[46px] rounded-[14px] bg-[rgba(255,255,255,0.22)] flex items-center justify-center">
            <SunIcon className="w-[26px] h-[26px] text-white" />
          </div>
          <span className="font-head font-semibold text-[21px] tracking-[0.5px]">
            OpenDayCare
          </span>
        </div>

        <div className="relative">
          <h1 className="font-head font-semibold text-[32px] md:text-[42px] leading-[1.12] m-0 mb-[18px]">
            El día de cada niño,
            <br />
            compartido con su familia.
          </h1>
          <p className="text-[17px] leading-[1.6] m-0 max-w-[430px] text-[rgba(255,255,255,0.92)]">
            Publicá momentos, gestioná las salas y mantené a las familias cerca,
            desde un solo lugar.
          </p>
        </div>

        <div className="relative text-[14px] text-[rgba(255,255,255,0.9)]">
          🌿 Guardería Sala Soles
        </div>
      </div>

      <div className="flex items-center justify-center p-10">
        <div className="w-full max-w-[392px]">
          <h2 className="font-head font-semibold text-[30px] m-0 mb-[6px] text-ink">
            Iniciar sesión
          </h2>
          <p className="m-0 mb-[28px] text-[#94887B] text-[15px]">
            Ingresá para ver el día de hoy.
          </p>

          <div className="mb-[18px]">
            <AuthField
              label="EMAIL"
              type="email"
              defaultValue={loginDefaults.email}
            />
          </div>

          <div className="mb-[10px]">
            <AuthField
              label="CONTRASEÑA"
              type="password"
              placeholder="••••••••"
            />
          </div>

          <div className="text-right mb-5">
            <a
              href="#"
              className="text-[#C5503A] text-[13.5px] font-bold cursor-pointer"
            >
              ¿Olvidaste tu contraseña?
            </a>
          </div>

          <PrimaryButton href="/">Iniciar sesión</PrimaryButton>

          <p className="text-center m-0 mt-6 text-[#94887B] text-[14.5px]">
            ¿Te invitó la guardería?{' '}
            <Link
              href="/activate-account"
              className="text-[#C5503A] font-extrabold"
            >
              Activá tu cuenta
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
