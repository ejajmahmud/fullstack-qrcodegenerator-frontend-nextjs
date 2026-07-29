import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import {
  getAllQRCodes,
  getTodayClicks,
  getTotalClicks,
  getTotalQRCodes,
} from '../../lib/googleSheets';
import { authOptions } from './auth/[...nextauth]';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  const session = await getServerSession(req, res, authOptions);
  if (!session) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  try {
    const qrCodesResult = await getAllQRCodes();

    if (qrCodesResult.success) {
      const totalQRCodes = await getTotalQRCodes();
      const totalClicks = await getTotalClicks();
      const todayClicks = await getTodayClicks();

      res.status(200).json({
        qrCodes: qrCodesResult.data,
        stats: {
          totalQRCodes: totalQRCodes.success ? totalQRCodes.count : 0,
          totalClicks: totalClicks.success ? totalClicks.count : 0,
          todayClicks: todayClicks.success ? todayClicks.count : 0,
        },
      });
    } else {
      res.status(500).json({ message: 'Failed to fetch QR codes', error: qrCodesResult.error });
    }
  } catch (error) {
    console.error('Error in qr-codes API:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
}
