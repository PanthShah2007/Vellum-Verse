import { handlePersonalize } from './_ai.js';

interface ServerlessReq {
  method?: string;
  body?: unknown;
}

interface ServerlessRes {
  status: (code: number) => { json: (data: unknown) => unknown };
}

export default async function handler(req: ServerlessReq, res: ServerlessRes) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed.' });
  }
  const result = await handlePersonalize(req.body);
  return res.status(result.status).json(result.body);
}
