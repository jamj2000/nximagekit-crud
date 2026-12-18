'use client'
import { useEffect } from 'react'
import { useGallery } from '@/components/GalleryProvider'
import ImageEdit from '@/components/ImageEdit'

export default function GalleryList({ initialImages }) {
  const { images, syncImages } = useGallery()

  useEffect(() => {
    syncImages(initialImages)
  }, [initialImages, syncImages])

  const displayedImages = images ?? initialImages

  return (
    <div className='grid grid-cols-[repeat(auto-fit,324px)] gap-4'>
      {displayedImages.map((img) => (
        <ImageEdit key={img.fileId} img={img} />
      ))}
    </div>
  )
}

