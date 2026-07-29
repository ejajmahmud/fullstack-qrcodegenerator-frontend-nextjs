import { useRouter } from 'next/router';
import { GetServerSideProps } from 'next/types';
import { useEffect } from 'react';

interface QRTrackingPageProps {
  qrId: string;
  content: string;
  type: string;
  error?: string;
}

const QRTrackingPage = ({ qrId, content, type, error }: QRTrackingPageProps) => {
  const router = useRouter();

  useEffect(() => {
    if (error) {
      console.error('QR Code error:', error);
      return;
    }

    // تتبع النقرة
    const trackClick = async () => {
      try {
        await fetch('/api/track-click', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ qrId, qrType: type }),
        });
      } catch (error) {
        console.error('Error tracking click:', error);
      }
    };

    trackClick();

    // إعادة توجيه المستخدم بناءً على نوع المحتوى
    const redirectUser = () => {
      if (type === 'email' && content.startsWith('mailto:')) {
        window.location.href = content;
      } else if (
        type === 'url' &&
        (content.startsWith('http://') || content.startsWith('https://'))
      ) {
        window.location.href = content;
      } else if (type === 'phone' && content.startsWith('tel:')) {
        window.location.href = content;
      } else {
        // للنصوص العادية، عرض المحتوى
        setTimeout(() => {
          router.push('/');
        }, 3000);
      }
    };

    // تأخير قصير قبل إعادة التوجيه للسماح بتتبع النقرة
    setTimeout(redirectUser, 500);
  }, [qrId, content, type, error, router]);

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-100">
        <div className="rounded-lg bg-white p-8 text-center shadow-md">
          <h1 className="mb-4 text-2xl font-bold text-red-600">خطأ</h1>
          <p className="text-gray-600">{error}</p>
          <button
            onClick={() => router.push('/')}
            className="mt-4 rounded bg-blue-500 px-4 py-2 text-white hover:bg-blue-600"
          >
            العودة للصفحة الرئيسية
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100">
      <div className="rounded-lg bg-white p-8 text-center shadow-md">
        <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-b-2 border-blue-500"></div>
        <h1 className="mb-4 text-2xl font-bold text-gray-800">جاري التحميل...</h1>
        <p className="mb-2 text-gray-600">تم تتبع النقرة بنجاح</p>
        {type === 'text' && (
          <div className="mt-4 rounded bg-gray-50 p-4">
            <p className="text-sm text-gray-700">المحتوى:</p>
            <p className="break-all font-mono text-gray-800">{content}</p>
            <p className="mt-2 text-xs text-gray-500">سيتم إعادة توجيهك خلال 3 ثوانٍ...</p>
          </div>
        )}
      </div>
    </div>
  );
};

export const getServerSideProps: GetServerSideProps = async (context) => {
  const { id } = context.query;

  if (!id || typeof id !== 'string') {
    return {
      props: {
        qrId: '',
        content: '',
        type: '',
        error: 'معرف QR غير صحيح',
      },
    };
  }

  try {
    // البحث عن QR في Google Sheets
    const { getAllQRCodes } = await import('../../lib/googleSheets');
    const result = await getAllQRCodes();

    if (!result.success || !result.qrCodes) {
      return {
        props: {
          qrId: id,
          content: '',
          type: '',
          error: 'فشل في جلب بيانات QR',
        },
      };
    }

    const qrCode = result.qrCodes.find((qr) => qr.id === id);

    if (!qrCode) {
      return {
        props: {
          qrId: id,
          content: '',
          type: '',
          error: 'كود QR غير موجود',
        },
      };
    }

    return {
      props: {
        qrId: id,
        content: qrCode.content,
        type: qrCode.type,
      },
    };
  } catch (error) {
    console.error('Error fetching QR code:', error);
    return {
      props: {
        qrId: id,
        content: '',
        type: '',
        error: 'خطأ في الخادم',
      },
    };
  }
};

export default QRTrackingPage;
