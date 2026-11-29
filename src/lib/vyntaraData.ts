import { supabase } from './supabase'

export type VyntaraOffer = {
  id: number
  product_id: number | null
  title: string
  description: string | null
  discount_percent: number | null
  starts_at: string
  ends_at: string | null
}

export type VyntaraInventory = {
  id: number
  product_id: number
  stock_status: string
  quantity: number | null
  last_checked_at: string
}

export type VyntaraPrice = {
  id: number
  product_id: number
  price: number
  old_price: number | null
  currency: string
  observed_at: string
}

export async function getActiveOffers(): Promise<VyntaraOffer[]> {
  const { data, error } = await supabase
    .from('offers')
    .select('id, product_id, title, description, discount_percent, starts_at, ends_at')
    .eq('is_active', true)
    .lte('starts_at', new Date().toISOString())
    .order('starts_at', { ascending: false })

  if (error) {
    console.error('Could not load Vyntara offers:', error.message)
    return []
  }

  return (data ?? []) as VyntaraOffer[]
}

export async function getProductInventory(): Promise<VyntaraInventory[]> {
  const { data, error } = await supabase
    .from('inventory')
    .select('id, product_id, stock_status, quantity, last_checked_at')
    .order('last_checked_at', { ascending: false })

  if (error) {
    console.error('Could not load Vyntara inventory:', error.message)
    return []
  }

  return (data ?? []) as VyntaraInventory[]
}

export async function getProductPriceHistory(
  productId: number
): Promise<VyntaraPrice[]> {
  const { data, error } = await supabase
    .from('product_prices')
    .select('id, product_id, price, old_price, currency, observed_at')
    .eq('product_id', productId)
    .order('observed_at', { ascending: false })

  if (error) {
    console.error('Could not load price history:', error.message)
    return []
  }

  return (data ?? []) as VyntaraPrice[]
}
