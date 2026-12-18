'use client'
import { createContext, useCallback, useContext, useState } from 'react'

const GalleryContext = createContext(null)

/**
 * Holds client-side gallery state synchronized from initial server data and action results.
 */
export function GalleryProvider({ children }) {
  const [images, setImages] = useState(null)

  const syncImages = useCallback((initialImages) => {
    setImages((prev) => {
      if (!prev) return initialImages
      const ids = new Set(initialImages.map((img) => img.fileId))
      const extra = prev.filter((img) => !ids.has(img.fileId))
      return [...extra, ...initialImages]
    })
  }, [])

  const addImage = useCallback((image) => {
    setImages((prev) => {
      const list = prev ?? []
      const exists = list.some((img) => img.fileId === image.fileId)
      return exists
        ? list.map((img) => (img.fileId === image.fileId ? image : img))
        : [...list, image]
    })
  }, [])

  const updateImage = useCallback((image) => {
    setImages((prev) =>
      (prev ?? []).map((img) => (img.fileId === image.fileId ? image : img))
    )
  }, [])

  const removeImage = useCallback((fileId) => {
    setImages((prev) => (prev ?? []).filter((img) => img.fileId !== fileId))
  }, [])

  return (
    <GalleryContext.Provider
      value={{ images, syncImages, addImage, updateImage, removeImage }}
    >
      {children}
    </GalleryContext.Provider>
  )
}

export function useGallery() {
  return useContext(GalleryContext)
}

