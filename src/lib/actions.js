'use server'
import imagekit, { FOLDER } from '@/lib/imagekit'
import path from 'path'

/*
OPERACIONES CRUD

C: CREATE -> imgCreate
R: READ   -> imgRetrieveAll (en @/lib/data)
U: UPDATE -> imgUpdate
D: DELETE -> imgDelete

*/

function pickImageFields(result) {
  return {
    fileId: result.fileId,
    name: result.name,
    filePath: result.filePath,
    url: result.url,
  }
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

    return {
      success: `Imagen subida: ${result.url}`,
      image: pickImageFields(result),
    }

  } catch (error) {
    return { error: error.message }
  }
}

export async function imgUpdate(prevState, formData) {
  const fileId = formData.get('fileId')
  const fileName = formData.get('fileName')
  const filePath = formData.get('filePath')
  const file = formData.get('file')

  if (!fileId) {
    return { error: 'Falta el identificador de la imagen' }
  }

  if (!file || file.size === 0) {
    return { error: 'Debes seleccionar una imagen' }
  }

  try {
    let targetName = fileName
    let targetFolder = filePath ? path.posix.dirname(filePath) : `/${FOLDER}`

    if (!targetName) {
      const existingFile = await imagekit.files.get(fileId)
      targetName = existingFile.name
      targetFolder = existingFile.filePath
        ? path.posix.dirname(existingFile.filePath)
        : `/${FOLDER}`
    }

    const result = await imagekit.files.upload({
      file,
      fileName: targetName,
      folder: targetFolder,
      useUniqueFileName: false,
      overwriteFile: true,
      overwriteAITags: false,
      transformation: {
        pre: 'w-600,h-370,c-maintain_ratio',
      },
    })

    return {
      success: `Imagen actualizada: ${result.fileId}`,
      image: pickImageFields(result),
    }

  } catch (error) {
    if (error.status === 404) {
      return {
        error: 'La imagen ya no existía; galería actualizada',
        fileId,
      }
    }
    console.log(error)
    return { error: error.message }
  }
}

export async function imgDelete(prevState, formData) {
  const fileId = formData.get('fileId')

  if (!fileId) {
    return { error: 'Falta el identificador de la imagen' }
  }

  try {
    await imagekit.files.delete(fileId)

    return {
      success: `Imagen eliminada: ${fileId}`,
      fileId,
    }

  } catch (error) {
    if (error.status === 404) {
      return {
        error: 'La imagen ya no existía; galería actualizada',
        fileId,
      }
    }
    console.log(error)
    return { error: error.message }
  }
}
