import { NextApiRequest, NextApiResponse } from 'next';
import { addQRCodeToSheet, updateDailyStats } from '../../lib/googleSheets';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  // Remove authentication requirement for public QR generation
  // const session = await getServerSession(req, res, authOptions);
  // if (!session) {
  //   return res.status(401).json({ message: 'Unauthorized' });
  // }

  const { id, type, content } = req.body;

  if (!id || !type || !content) {
    return res.status(400).json({ message: 'ID, type, and content are required' });
  }

  try {
    const result = await addQRCodeToSheet({ id, type, content });

    if (result.success) {
      try {
        await updateDailyStats();
      } catch (statsError) {
        console.error('Failed to update daily stats:', statsError);
      }

      res.status(200).json({
        message: 'QR code saved successfully',
        qrCode: result.qrCode,
        statsUpdated: true,
      });
    } else {
      res.status(500).json({
        message: 'Failed to save QR code',
        error: result.error,
      });
    }
  } catch (error) {
    console.error('Error in save-qr API:', error);
    res.status(500).json({
      message: 'Internal server error',
    });
  }
}
