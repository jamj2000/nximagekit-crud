'use server'
import imagekit from '@/lib/imagekit'
import path from 'path'
import { io, revalidatePath } from 'next/cache'

/*
OPERACIONES CRUD

C: CREATE -> imgCreate
R: READ   -> imgRetrieveAll
U: UPDATE -> imgUpdate
D: DELETE -> imgDelete

*/

const FOLDER = 'galería'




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




export async function imgCreate(prevState, formData) {
  const file = formData.get('file')

  if (!file || file.size === 0) {
    return { error: 'Debes seleccionar una imagen' }
  }

  try {
    const result = await imagekit.files.upload({
      file,
      fileName: path.parse(file.name).name,
      folder: FOLDER,
      useUniqueFileName: false,
      overwriteFile: true,
      transformation: {
        pre: 'w-600,ar-1.62,c-maintain_ratio',
      },
    })

    revalidatePath('/')

    return {
      success: `Imagen subida: ${result.url}`,
      url: result.url,
    }

  } catch (error) {
    return { error: error.message }
  }
}




export async function imgUpdate(prevState, formData) {
  const fileId = formData.get('fileId')
  const file = formData.get('file')

  if (!file || file.size === 0) {
    return { error: 'Debes seleccionar una imagen' }
  }

  try {
    const result = await imagekit.files.upload({
      file,
      fileName: file.name,
      folder: `/${FOLDER}`,
      useUniqueFileName: false,
      overwriteFile: true,
      overwriteAITags: false,
      transformation: {
        pre: 'w-600,h-370,c-maintain_ratio',
      },
    })

    revalidatePath('/')

    return {
      success: `Imagen actualizada: ${result.fileId}`,
    }

  } catch (error) {
    console.log(error)
    return { error: error.message }
  }
}




export async function imgDelete(prevState, formData) {
  const fileId = formData.get('fileId')

  try {
    await imagekit.files.delete(fileId)

    return {
      success: `Imagen eliminada: ${fileId}`,
    }

  } catch (error) {
    console.log(error)
    return { error: error.message }
  }
}
