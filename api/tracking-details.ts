import type { VercelRequest, VercelResponse } from "@vercel/node";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { codigo } = req.query;
  if (!codigo || typeof codigo !== "string") {
    return res.status(400).json({ error: "Missing codigo" });
  }

  const n8nUrl = process.env.N8N_CONSULTA_DETALHADA_URL;
  const token = process.env.N8N_ACCESS_TOKEN;

  if (!n8nUrl) {
    return res
      .status(500)
      .json({ error: "N8N_CONSULTA_DETALHADA_URL not configured" });
  }

  const response = await fetch(
    `${n8nUrl}/?codigo=${encodeURIComponent(codigo)}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    },
  );

  const data = await response.json();
  return res.status(response.status).json(data);
}
