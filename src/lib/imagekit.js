import ImageKit from '@imagekit/nodejs'

export const FOLDER = 'galería'

const imagekit = new ImageKit({
    privateKey: process.env.IMAGEKIT_PRIVATE_KEY,
})

export default imagekit