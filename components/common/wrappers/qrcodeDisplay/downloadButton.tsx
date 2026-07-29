import { DownloadSvg } from '@/common/svgs/downloadSvg';
import React, { useState } from 'react';

type DownloadButtonProps = {
  onDownloadClickSvg: () => void;
  onDownloadClickPng: () => void;
  onSaveQR?: (type: string, content: string) => Promise<void>;
  qrContent?: string;
  qrType?: string;
};

const DownloadButton = ({
  onDownloadClickSvg,
  onDownloadClickPng,
  onSaveQR,
  qrContent,
  qrType,
}: DownloadButtonProps) => {
  const [isSaving, setIsSaving] = useState(false);

  const handleSaveQR = async () => {
    if (!onSaveQR || !qrContent || !qrType) return;

    setIsSaving(true);
    try {
      await onSaveQR(qrType, qrContent);
      alert('تم حفظ كود QR بنجاح!');
    } catch (error) {
      alert('حدث خطأ أثناء حفظ كود QR');
      console.error('Error saving QR:', error);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      className={
        'mt-5 flex w-full flex-col items-center justify-between gap-5 gap-x-5 rounded-lg px-6 py-5 text-left text-sm text-white lg:flex-row'
      }
    >
      <button
        className={
          'flex w-full items-center justify-center rounded-full bg-download-blue px-2 py-5 text-white transition-all duration-300 ease-in-out'
        }
        onClick={onDownloadClickPng}
      >
        <span className={'mr-2 w-6'}>
          <DownloadSvg />
        </span>
        PNG
      </button>
      <button
        className={
          'flex w-full items-center justify-center rounded-full bg-download-orange px-2 py-5 text-white transition-all duration-300 ease-in-out'
        }
        onClick={onDownloadClickSvg}
      >
        <span className={'mr-2 w-6'}>
          <DownloadSvg />
        </span>
        SVG
      </button>
      {onSaveQR && qrContent && qrType && (
        <button
          className={
            'flex w-full items-center justify-center rounded-full bg-green-600 px-2 py-5 text-white transition-all duration-300 ease-in-out disabled:opacity-50'
          }
          onClick={handleSaveQR}
          disabled={isSaving}
        >
          <span className={'mr-2'}>💾</span>
          {isSaving ? 'جاري الحفظ...' : 'حفظ QR'}
        </button>
      )}
    </div>
  );
};

export default DownloadButton;
