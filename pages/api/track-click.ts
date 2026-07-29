import { NextApiRequest, NextApiResponse } from 'next';
import { addClickLog, updateDailyStats, updateQRCodeClicks } from '../../lib/googleSheets';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'POST') {
    try {
      const { qrId, qrType } = req.body;

      if (!qrId) {
        return res.status(400).json({ error: 'QR ID is required' });
      }

      // Get additional information from the request
      const userAgent = req.headers['user-agent'] || 'Unknown';
      const ip = req.headers['x-forwarded-for'] || req.connection.remoteAddress || 'Unknown';
      const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD format

      // Update click count in the main sheet
      const updateResult = await updateQRCodeClicks(qrId);

      if (!updateResult.success) {
        return res.status(500).json({ error: 'Failed to update clicks' });
      }

      // Add detailed click log to Click Logs sheet
      const logResult = await addClickLog(qrId, qrType || 'unknown', userAgent, ip as string);

      if (!logResult.success) {
        console.error('Failed to add click log:', logResult.error);
        // Don't stop the process if detailed logging fails
      }

      // Update daily statistics
      const statsResult = await updateDailyStats(today);

      if (!statsResult.success) {
        console.error('Failed to update daily stats:', statsResult.error);
        // Don't stop the process if daily stats update fails
      }

      return res.status(200).json({
        success: true,
        clicks: updateResult.clicks,
        logged: logResult.success,
        statsUpdated: statsResult.success,
      });
    } catch (error) {
      console.error('Error in track-click API:', error);
      return res.status(500).json({ error: 'Internal server error' });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
