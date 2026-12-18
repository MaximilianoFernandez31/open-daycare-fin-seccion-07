'use client';

import { type FormEvent, useState } from 'react';
import {
  POST_TYPE_BADGE,
  POST_TYPE_CHIP_LABEL,
  POST_TYPE_SOLID,
  type PostType,
} from '@/app/_data/mock';
import type { CreatePostFormValues } from '@/app/_data/posts-store';
import type { Kid } from '@/app/_data/kids';
import { PhotoIcon, PlusIcon } from '@/components/shared/icons';

interface CreatePostModalProps {
  kids: Kid[];
  onClose: () => void;
  onSubmit: (values: CreatePostFormValues) => void;
}

type FormErrors = Partial<Record<'audience' | 'text', string>>;

const POST_TYPES: PostType[] = [
  'food',
  'nap',
  'activity',
  'achievement',
  'mood',
  'photo',
  'announcement',
];

const labelClassName =
  'block text-[12px] font-extrabold tracking-[0.7px] text-[#94887B] mb-[10px]';

const chipBaseClassName =
  'rounded-full border-[1.5px] font-bold text-[14px] cursor-pointer';
const chipSelectedClassName = 'border-[#3F362E] bg-[#3F362E] text-white';
const chipIdleClassName = 'border-[#ECE0D0] bg-[#FFFDF9] text-[#6E6359]';

export function CreatePostModal({
  kids,
  onClose,
  onSubmit,
}: CreatePostModalProps) {
  const [selectedKidIds, setSelectedKidIds] = useState<string[]>([]);
  const [wholeRoom, setWholeRoom] = useState(false);
  const [type, setType] = useState<PostType>('food');
  const [text, setText] = useState('');
  const [photoCount, setPhotoCount] = useState(1);
  const [errors, setErrors] = useState<FormErrors>({});

  function clearError(field: keyof FormErrors) {
    setErrors((previous) =>
      previous[field] ? { ...previous, [field]: undefined } : previous
    );
  }

  function toggleKid(kidId: string) {
    setWholeRoom(false);
    setSelectedKidIds((previous) =>
      previous.includes(kidId)
        ? previous.filter((id) => id !== kidId)
        : [...previous, kidId]
    );
    clearError('audience');
  }

  function toggleWholeRoom() {
    if (wholeRoom) {
      setWholeRoom(false);
    } else {
      setSelectedKidIds([]);
      setWholeRoom(true);
    }
    clearError('audience');
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors: FormErrors = {};

    if (!wholeRoom && selectedKidIds.length === 0) {
      nextErrors.audience = 'Elegí al menos un niño o "Toda la sala".';
    }

    if (!text.trim()) {
      nextErrors.text = 'Escribí una descripción para publicar.';
    }

    setErrors(nextErrors);

    if (nextErrors.audience || nextErrors.text) return;

    onSubmit({
      kidIds: selectedKidIds,
      wholeRoom,
      type,
      text,
      photoCount,
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center px-6 py-10 bg-[#3F362E]/45 overflow-y-auto">
      <form
        onSubmit={handleSubmit}
        role="dialog"
        aria-modal="true"
        aria-label="Nueva publicación"
        className="w-full max-w-[580px] bg-[#FBF4EC] border border-[#ECE0D0] rounded-[24px] shadow-[0_20px_50px_-24px_rgba(63,54,46,0.35)] overflow-hidden"
      >
        <div className="flex items-center justify-between px-[26px] py-5 border-b border-[#ECE0D0]">
          <button
            type="button"
            onClick={onClose}
            className="text-[#94887B] font-bold text-[15px] cursor-pointer"
          >
            Cancelar
          </button>
          <span className="font-head font-semibold text-[18px] text-ink">
            Nueva publicación
          </span>
          <button
            type="submit"
            className="text-[#D9583C] font-extrabold text-[15px] cursor-pointer"
          >
            Publicar
          </button>
        </div>

        <div className="px-[26px] py-6">
          <div className="mb-[22px]">
            <div className={labelClassName}>PARA</div>
            <div className="flex flex-wrap gap-[9px]">
              {kids.map((kid) => {
                const isSelected = selectedKidIds.includes(kid.id);
                return (
                  <button
                    key={kid.id}
                    type="button"
                    onClick={() => toggleKid(kid.id)}
                    aria-pressed={isSelected}
                    className={`flex items-center gap-2 pl-[6px] pr-[14px] py-[6px] ${chipBaseClassName} ${
                      isSelected
                        ? chipSelectedClassName
                        : chipIdleClassName
                    }`}
                  >
                    <span
                      className="w-[26px] h-[26px] rounded-full font-head font-semibold text-[13px] flex items-center justify-center shrink-0"
                      style={{
                        backgroundColor: kid.avatarBg,
                        color: kid.avatarColor,
                      }}
                    >
                      {kid.initial}
                    </span>
                    {kid.firstName}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={toggleWholeRoom}
                aria-pressed={wholeRoom}
                className={`px-4 py-[6px] ${chipBaseClassName} ${
                  wholeRoom ? chipSelectedClassName : chipIdleClassName
                }`}
              >
                Toda la sala
              </button>
            </div>
            {errors.audience && (
              <p className="text-[12.5px] font-bold text-[#C5413A] mt-2">
                {errors.audience}
              </p>
            )}
          </div>

          <div className="mb-[22px]">
            <div className={labelClassName}>TIPO</div>
            <div className="flex flex-wrap gap-[9px]">
              {POST_TYPES.map((postType) => {
                const isSelected = type === postType;
                const palette = isSelected
                  ? POST_TYPE_SOLID[postType]
                  : POST_TYPE_BADGE[postType];
                return (
                  <button
                    key={postType}
                    type="button"
                    onClick={() => setType(postType)}
                    aria-pressed={isSelected}
                    className="px-4 py-2 rounded-full font-extrabold text-[13.5px] cursor-pointer"
                    style={{
                      backgroundColor: palette.bg,
                      color: palette.color,
                    }}
                  >
                    {POST_TYPE_CHIP_LABEL[postType]}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mb-[22px]">
            <label htmlFor="post-description" className={labelClassName}>
              DESCRIPCIÓN
            </label>
            <textarea
              id="post-description"
              value={text}
              onChange={(event) => {
                setText(event.target.value);
                clearError('text');
              }}
              placeholder="Contá cómo le fue hoy…"
              aria-invalid={Boolean(errors.text)}
              className={`w-full min-h-[120px] resize-y px-4 py-[14px] rounded-[14px] border-[1.5px] bg-white text-[15px] text-ink leading-[1.5] placeholder-[#B6A99B] outline-none ${
                errors.text ? 'border-[#D9583C]' : 'border-[#EADFD0]'
              }`}
            />
            {errors.text && (
              <p className="text-[12.5px] font-bold text-[#C5413A] mt-1">
                {errors.text}
              </p>
            )}
          </div>

          <div>
            <div className={labelClassName}>FOTOS</div>
            <div className="flex flex-wrap gap-3">
              {Array.from({ length: photoCount }, (_, index) => (
                <div
                  key={index}
                  className="w-24 h-24 rounded-[14px] bg-[#F4ECE1] border border-[#ECE0D0] flex items-center justify-center text-[#CBB89F]"
                >
                  <PhotoIcon className="w-[26px] h-[26px]" />
                </div>
              ))}
              <button
                type="button"
                onClick={() => setPhotoCount((count) => count + 1)}
                className="w-24 h-24 rounded-[14px] border-[1.5px] border-dashed border-[#DBCDBA] bg-[#F4ECE1] flex flex-col items-center justify-center gap-[6px] text-[#B0A290] cursor-pointer"
              >
                <PlusIcon
                  strokeWidth={2}
                  className="w-[22px] h-[22px] text-[#C5503A]"
                />
                <span className="text-[12px]">Agregar</span>
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
