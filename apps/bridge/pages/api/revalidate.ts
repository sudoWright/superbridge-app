import { NextApiRequest, NextApiResponse } from "next";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const { secret } = req.query;

  const domain = req.headers.host;

  if (secret !== process.env["REVALIDATE_SECRET"]) {
    return res.status(401).json({ message: "Invalid token" });
  }

  try {
    await res.revalidate(`/_sites/${domain}`);
    return res.json({ revalidated: true, domain, path: "/" });
  } catch (err) {
    return res
      .status(500)
      .json({ message: "Revalidation error", error: JSON.stringify(err) });
  }
}
