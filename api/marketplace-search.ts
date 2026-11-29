
import type { VercelRequest, VercelResponse } from '@vercel/node'

const ALLOWED_PLATFORMS = [
  'Amazon',
  'Flipkart',
  'Myntra',
  'Nykaa',
  'Meesho',
  'Ajio',
  'BlinkIt',
  'Zepto',
  'Swiggy',
  'BigBasket',
  'DMart',
  'JioMart',
  'Minutes',
  'MyntraNow',
  'Tira',
  'FirstCry',
  'MyntraNow'
]

export default async function handler(
  req: VercelRequest,
  res: VercelResponse
) {
  res.setHeader('Cache-Control', 'no-store')

  if (req.method !== 'GET') {
    return res.status(405).json({
      error: 'Method not allowed'
    })
  }

  const apiKey = process.env.QUICKCOMMERCE_API_KEY

  if (!apiKey) {
    return res.status(500).json({
      error: 'Marketplace API key is not configured'
    })
  }

  const q = typeof req.query.q === 'string'
    ? req.query.q.trim()
    : ''

  const platform = typeof req.query.platform === 'string'
    ? req.query.platform
    : ''

  const lat = Number(req.query.lat)
  const lon = Number(req.query.lon)

  if (!q || q.length > 100) {
    return res.status(400).json({
      error: 'Enter a search term (maximum 100 characters)'
    })
  }

  if (!ALLOWED_PLATFORMS.includes(platform)) {
    return res.status(400).json({
      error: 'Unsupported marketplace'
    })
  }

  if (
    !Number.isFinite(lat) ||
    !Number.isFinite(lon) ||
    lat < -90 ||
    lat > 90 ||
    lon < -180 ||
    lon > 180
  ) {
    return res.status(400).json({
      error: 'Valid latitude and longitude are required'
    })
  }

  const params = new URLSearchParams({
    q,
    platform,
    lat: String(lat),
    lon: String(lon)
  })

  try {
    const response = await fetch(
      `https://api.quickcommerceapi.com/v1/search?${params}`,
      {
        method: 'GET',
        headers: {
          'X-API-Key': apiKey,
          Accept: 'application/json'
        },
        signal: AbortSignal.timeout(30000)
      }
    )

    const data = await response.json()

    if (!response.ok) {
      console.error('Marketplace provider error:', response.status)

      return res.status(502).json({
        error: 'Marketplace search failed',
        providerStatus: response.status,
        details: data
      })
    }

    return res.status(200).json(data)
  } catch (error) {
    console.error('Marketplace request failed:', error)

    return res.status(502).json({
      error: 'Could not reach the marketplace provider'
    })
  }
}
