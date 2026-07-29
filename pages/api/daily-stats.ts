import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { getDailyStats } from '../../lib/googleSheets';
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
    const days = parseInt(req.query.days as string) || 30;
    const result = await getDailyStats(days);

    if (result.success) {
      res.status(200).json({
        success: true,
        data: result.data,
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Failed to fetch daily stats',
        error: result.error,
      });
    }
  } catch (error) {
    console.error('Error in daily-stats API:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
}
