import { head } from '@vercel/blob';
const ALLOWED_DBS = ['toyo.db'];

export default async function handler(req, res) {
  // 1. Handle CORS so your GitHub Pages site can talk to this backend
  res.setHeader('Access-Control-Allow-Origin', 'https://ericl22.github.io');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed. Use POST.' });
  }

  try {
    const { dbName } = req.body;

    // 1. Validate the requested filename
    if (!dbName || !ALLOWED_DBS.includes(dbName)) {
      return res.status(400).json({ error: 'Invalid or unauthorized database name' });
    }

    // 2. Look up the blob URL dynamically using BLOB_READ_WRITE_TOKEN
    const blobDetails = await head(dbName);

    // 3. Fetch the private binary file
    const response = await fetch(blobDetails.url, {
      headers: {
        Authorization: `Bearer ${process.env.BLOB_READ_WRITE_TOKEN}`,
      },
    });

    if (!response.ok) {
      return res.status(response.status).send('Failed to fetch database from Blob');
    }

    // 4. Send the raw .db file to the frontend
    const arrayBuffer = await response.arrayBuffer();
    res.setHeader('Content-Type', 'application/octet-stream');
    res.status(200).send(Buffer.from(arrayBuffer));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}
