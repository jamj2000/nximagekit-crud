import imagekit, { FOLDER } from '@/lib/imagekit'
import { io } from 'next/cache'

export async function imgRetrieveAll() {
  await io()

  const result = await imagekit.assets.list({
    path: `/${FOLDER}`,
    type: 'file',
    limit: 500,
    skip: 0,
  })

  return Array.isArray(result) ? result : []
}
