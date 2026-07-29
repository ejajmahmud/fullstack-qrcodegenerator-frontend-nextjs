import Details from '@/common/wrappers/qrcodeDisplay/details';
import DownloadButton from '@/common/wrappers/qrcodeDisplay/downloadButton';
import FileInput from '@/common/wrappers/qrcodeDisplay/inputFile';
import ShapesSwitcher from '@/common/wrappers/qrcodeDisplay/shapesSwitcher';
import { ColorsTabs } from '@/common/wrappers/qrcodeDisplay/tabs/colorsTabs';
import { ColorTypes } from '@/context/colorTypes';
import { QrStyleContext } from '@/context/index';
import QRCodeStyling, {
  CornerDotType,
  CornerSquareType,
  DotType,
  DrawType,
  ErrorCorrectionLevel,
  FileExtension,
  Mode,
  Options,
  TypeNumber,
} from 'qr-code-styling';
import { useContext, useEffect, useRef, useState } from 'react';
import { v4 as uuidv4 } from 'uuid';

const QRCode = () => {
  const { state } = useContext(QrStyleContext);
  const [currentQRId, setCurrentQRId] = useState<string | null>(null);
  const [qrStats, setQrStats] = useState<{ clicks: number; createdAt: string } | null>(null);
  const [trackingUrl, setTrackingUrl] = useState<string | null>(null);

  const toBase64 = (file: File) => {
    return new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
    });
  };

  const [options] = useState<Options>({
    width: 235,
    height: 235,
    type: 'svg' as DrawType,
    data: `${state.value}`,
    image: '',
    margin: 10,
    qrOptions: {
      typeNumber: 0 as TypeNumber,
      mode: 'Byte' as Mode,
      errorCorrectionLevel: 'Q' as ErrorCorrectionLevel,
    },
    imageOptions: {
      hideBackgroundDots: true,
      imageSize: 0.4,
      margin: 5,
      crossOrigin: 'anonymous',
    },
    dotsOptions: {
      color: `${state.dotColor}` as ColorTypes['colors'],
      type: `${state.dotType}` as DotType,
    },
    backgroundOptions: {
      color: `${state.background}` as ColorTypes['colors'],
    },
    cornersSquareOptions: {
      color: `${state.eyeColor}` as ColorTypes['colors'],
      type: `${state.style}` as CornerSquareType,
    },
    cornersDotOptions: {
      color: `${state.eyeColor}` as ColorTypes['colors'],
      type: `${state.style}` as CornerDotType,
    },
  });
  const [qrCode] = useState<QRCodeStyling>(new QRCodeStyling(options));
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (ref.current) {
      qrCode.append(ref.current);
    }
  }, [qrCode, ref]);

  const onDownloadClickSvg = () => {
    if (!qrCode) return;
    qrCode.download({
      extension: 'svg' as FileExtension,
      name: 'qr-code',
    });
  };

  const onDownloadClickPng = () => {
    if (!qrCode) return;
    qrCode.download({
      extension: 'png' as FileExtension,
      name: 'qr-code',
    });
  };

  const handleSaveQR = async (type: string, content: string) => {
    try {
      const qrId = uuidv4();
      const response = await fetch('/api/save-qr', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          id: qrId,
          type,
          content,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to save QR code');
      }

      const result = await response.json();
      setCurrentQRId(qrId);

      // تحديث QR code ليشير إلى رابط التتبع
      const newTrackingUrl = `${window.location.origin}/qr/${qrId}`;
      setTrackingUrl(newTrackingUrl);
      qrCode.update({
        data: newTrackingUrl,
      });

      // تعيين الإحصائيات الأولية
      setQrStats({
        clicks: 0,
        createdAt: new Date().toISOString(),
      });

      console.log('QR code saved:', result);
    } catch (error) {
      console.error('Error saving QR code:', error);
      throw error;
    }
  };

  // تحديد نوع QR بناءً على المحتوى
  const getQRType = (content: string): string => {
    if (content.startsWith('mailto:')) return 'email';
    if (content.startsWith('http://') || content.startsWith('https://')) return 'url';
    if (content.startsWith('tel:')) return 'phone';
    if (content.startsWith('WIFI:')) return 'wifi';
    return 'text';
  };

  useEffect(() => {
    if (!qrCode) return;

    // Reset statistics when QR content changes (new QR generation)
    if (currentQRId && state.value !== trackingUrl) {
      setCurrentQRId(null);
      setQrStats(null);
      setTrackingUrl(null);
    }

    if (state.logoImage) {
      if (typeof state.logoImage === 'string') {
        qrCode.update({
          image: state.logoImage,
        });
      } else {
        toBase64(state.logoImage).then((res) => {
          qrCode.update({
            image: res,
          });
        });
      }
    }
    if (state.logoImage === '') {
      qrCode.update({
        image: '',
      });
    }
    qrCode.update({
      data: `${state.value}`,
      cornersSquareOptions: {
        color: `${state.eyeColor}` as ColorTypes['colors'],
        type: `${state.style}` as CornerSquareType,
      },
      cornersDotOptions: {
        color: `${state.eyeColor}` as ColorTypes['colors'],
        type: `${state.style}` as CornerDotType,
      },
      dotsOptions: {
        type: `${state.dotType}` as DotType,
        color: `${state.dotColor}` as ColorTypes['colors'],
      },
      backgroundOptions: {
        color: `${state.background}` as ColorTypes['colors'],
      },
    });
  }, [
    qrCode,
    state.style,
    state.dotType,
    state.background,
    state.dotColor,
    state.eyeColor,
    state.value,
    state.logoImage,
    currentQRId,
    trackingUrl,
  ]);

  return (
    <>
      <div className={'mx-auto flex justify-center pb-5'} ref={ref} />

      {/* QR Statistics Display */}
      {currentQRId && qrStats && trackingUrl && (
        <div className="mb-5 rounded-lg border border-green-200 bg-green-50 p-4">
          <h3 className="text-sm font-medium text-green-800 mb-2">
            ✅ QR Code Saved Successfully!
          </h3>
          <div className="space-y-2 text-xs text-green-700">
            <div>
              <span className="font-medium">Tracking URL:</span>
              <div className="mt-1 p-2 bg-white rounded border text-gray-800 font-mono text-xs break-all">
                {trackingUrl}
              </div>
            </div>
            <div className="flex justify-between">
              <span>
                <span className="font-medium">Created:</span>{' '}
                {new Date(qrStats.createdAt).toLocaleString()}
              </span>
              <span>
                <span className="font-medium">Clicks:</span> {qrStats.clicks}
              </span>
            </div>
            <div className="text-xs text-green-600 mt-2">
              💡 This QR code now points to the tracking URL and will count clicks automatically.
            </div>
          </div>
        </div>
      )}

      <Details title={'Shape'}>
        <ShapesSwitcher />
      </Details>
      <Details title={'Colors'}>
        <ColorsTabs />
      </Details>
      <Details title={'Logo'}>
        <FileInput />
      </Details>
      <DownloadButton
        onDownloadClickPng={onDownloadClickPng}
        onDownloadClickSvg={onDownloadClickSvg}
        onSaveQR={handleSaveQR}
        qrContent={state.value !== "I'm EMPTY" ? state.value : undefined}
        qrType={state.value !== "I'm EMPTY" ? getQRType(state.value) : undefined}
      />
    </>
  );
};

export default QRCode;
