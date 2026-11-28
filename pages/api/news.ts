import { DEFAULT_COUNTRY_CODE } from '@/constants';
import { getNewsArticles } from '@/services/newsService';
import type { NextApiRequest, NextApiResponse } from 'next';

export default async function handler(
  request: NextApiRequest,
  response: NextApiResponse,
) {
  response.setHeader('Access-Control-Allow-Origin', '*');
  response.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  response.setHeader(
    'Access-Control-Allow-Headers',
    'Content-Type, Authorization',
  );

  if (request.method === 'OPTIONS') {
    return response.status(200).end();
  }

  const countryCodeQuery = request.query.country;
  let countryCode: string =
    typeof countryCodeQuery === 'string'
      ? countryCodeQuery
      : DEFAULT_COUNTRY_CODE;

  const articles = await getNewsArticles(countryCode);

  return response.status(200).json(articles);
}
