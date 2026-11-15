'use client';
import { Button } from '@/app/[locale]/components/button';
import { Icon } from '@/app/[locale]/components/icon';
import { IUserProfile } from '@/services/user/interfaces';
import useUserStore from '@/shared/store/user/userStore';
import { BaseSkeleton } from '@/shared/ui/loading-skeleton';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import React from 'react';
import toast from 'react-hot-toast';

const MAX_MB = 5;

/** Passport check: the photo page plus a selfie holding the passport. */
export const Passport = () => {
  const t = useTranslations('Verification');
  const ui = useTranslations('UI');
  const getUser = useUserStore((state) => state.getUser);
  const upload = useUserStore((state) => state.verifyPassword);
  const [user, setUser] = React.useState<IUserProfile | null>(null);
  const [photo, setPhoto] = React.useState<File | null>(null);
  const [selfie, setSelfie] = React.useState<File | null>(null);
  const [retrying, setRetrying] = React.useState(false);
  const [sending, setSending] = React.useState(false);

  const load = React.useCallback(
    () => getUser().then((u) => setUser(u)),
    [getUser],
  );
  React.useEffect(() => {
    load();
  }, [load]);

  const status = user?.passport_status ?? 'none';
  const showForm = status === 'none' || retrying;

  const submit = async () => {
    if (!photo || !selfie) return;
    setSending(true);
    try {
      const data = new FormData();
      data.append('photo', photo);
      data.append('selfie', selfie);
      await upload(data);
      toast.success(t('Sent'));
      setRetrying(false);
      await load();
    } catch (e) {
      toast.error((e as { message?: string })?.message || ui('somethingWrong'));
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="w-full bg-white rounded-3xl shadow-lg px-3 lg:px-7 py-8 flex flex-col gap-5">
      <h1 className="text-[22px] font-semibold">{t('PassportTitle')}</h1>
      {!user ? (
        <BaseSkeleton className="w-full h-[300px]!" />
      ) : showForm ? (
        <>
          {status === 'rejected' && user.passport_reject_reason && (
            <p className="rounded-xl bg-red-50 px-4 py-3 text-red-700">
              {user.passport_reject_reason}
            </p>
          )}
          <p className="text-(--gray-150)">{t('PassportIntro')}</p>
          <PhotoPicker
            label={t('PassportPhoto')}
            hint={t('PassportPhotoHint')}
            file={photo}
            onChange={setPhoto}
          />
          <PhotoPicker
            label={t('Selfie')}
            hint={t('SelfieHint')}
            file={selfie}
            onChange={setSelfie}
          />
          <p className="text-[12px] text-(--gray-150)">{t('Privacy')}</p>
          <Button
            title={t('Send')}
            isLoading={sending}
            disabled={!photo || !selfie || sending}
            className="bg-(--black-100) rounded-lg! w-full h-[55px]"
            onClick={submit}
          />
        </>
      ) : (
        <Result
          status={status}
          reason={user.passport_reject_reason}
          onRetry={() => setRetrying(true)}
        />
      )}
    </div>
  );
};

const PhotoPicker = ({
  label,
  hint,
  file,
  onChange,
}: {
  label: string;
  hint: string;
  file: File | null;
  onChange: (file: File | null) => void;
}) => {
  const t = useTranslations('Verification');
  const id = React.useId();
  // Preview URLs are created on change and released when replaced.
  const [preview, setPreview] = React.useState<string | null>(null);
  React.useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview);
    },
    [preview],
  );

  const pick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = e.target.files?.[0] ?? null;
    if (next && next.size > MAX_MB * 1024 * 1024) {
      toast.error(t('TooBig', { mb: MAX_MB }));
      return;
    }
    onChange(next);
    setPreview(next ? URL.createObjectURL(next) : null);
  };

  return (
    <label
      htmlFor={id}
      className="flex items-center gap-4 border border-dashed rounded-xl p-3 cursor-pointer hover:bg-gray-50"
    >
      <div className="w-[88px] h-[64px] shrink-0 rounded-lg bg-gray-100 overflow-hidden flex items-center justify-center">
        {preview ? (
          <Image
            src={preview}
            alt=""
            width={176}
            height={128}
            unoptimized
            className="w-full h-full object-cover"
          />
        ) : (
          <Icon type="camera" color="#868C98" className="w-6 h-6" />
        )}
      </div>
      <div className="flex flex-col min-w-0">
        <span className="font-semibold">{label}</span>
        <span className="text-[13px] text-(--gray-150) truncate">
          {file ? file.name : hint}
        </span>
      </div>
      <input
        id={id}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        onChange={pick}
      />
    </label>
  );
};

const Result = ({
  status,
  reason,
  onRetry,
}: {
  status: string;
  reason: string;
  onRetry: () => void;
}) => {
  const t = useTranslations('Verification');
  const ui = useTranslations('UI');
  const icon =
    status === 'verified'
      ? 'verified-driver'
      : status === 'rejected'
        ? 'rejected-driver'
        : 'pending-driver';
  return (
    <div className="flex flex-col gap-5 items-center text-center">
      <Icon type={icon} />
      <p className="text-[#6B6B6B]">
        {status === 'verified'
          ? t('PassportVerified')
          : status === 'rejected'
            ? t('PassportRejected')
            : t('PassportPending')}
      </p>
      {status === 'rejected' && (
        <>
          {reason && (
            <p className="w-full rounded-xl bg-red-50 px-4 py-3 text-red-700">
              {reason}
            </p>
          )}
          <Button
            title={ui('tryAgain')}
            className="bg-(--black-100)! w-full rounded-lg! h-[55px]"
            onClick={onRetry}
          />
        </>
      )}
    </div>
  );
};
