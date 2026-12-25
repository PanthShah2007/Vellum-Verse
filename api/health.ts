interface ServerlessReq {
  method?: string;
}

interface ServerlessRes {
  status: (code: number) => { json: (data: unknown) => unknown };
}

export default function handler(_req: ServerlessReq, res: ServerlessRes) {
  const hasKey = Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY');
  return res.status(200).json({ ok: true, aiConfigured: hasKey });
}
