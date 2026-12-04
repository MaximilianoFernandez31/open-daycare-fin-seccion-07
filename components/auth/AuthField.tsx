import type { InputHTMLAttributes } from 'react';

interface AuthFieldProps {
  label: string;
  type?: InputHTMLAttributes<HTMLInputElement>['type'];
  defaultValue?: string;
  placeholder?: string;
  code?: boolean;
}

export function AuthField({
  label,
  type = 'text',
  defaultValue,
  placeholder,
  code = false,
}: AuthFieldProps) {
  return (
    <div>
      <div className="text-[12px] font-bold tracking-[0.7px] text-[#94887B] mb-[8px]">
        {label}
      </div>
      <input
        type={type}
        defaultValue={defaultValue}
        placeholder={placeholder}
        className={`w-full px-4 py-[14px] rounded-[14px] border-[1.5px] border-[#EADFD0] bg-white text-ink focus:outline-none ${
          code
            ? 'font-head font-bold text-[18px] tracking-[3px]'
            : 'text-[15px]'
        }`}
      />
    </div>
  );
}
