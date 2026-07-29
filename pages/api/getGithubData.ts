import { graphFetchApi } from '@/lib/query';
import type { NextApiRequest, NextApiResponse } from 'next';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    const data = await getGithubData();
    res.status(200).json(data);
  } catch (error) {
    console.error('Error fetching GitHub data:', error);
    res.status(500).json({ error: 'Failed to fetch GitHub data' });
  }
}

async function getGithubData() {
  const query = `
    query {
      repository(owner: "RamezHany", name: "qrcodegenerator-frontend-nextjs") {
        stargazerCount
      }
    }
  `;

  const data = await graphFetchApi(query);
  return {
    stargazerCount: data.repository.stargazerCount,
  };
}
