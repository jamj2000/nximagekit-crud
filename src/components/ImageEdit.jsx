'use client'
import { InputImage } from '@/components/InputImage';
import { useGallery } from '@/components/GalleryProvider';
import { imgUpdate, imgDelete } from '@/lib/actions';
import { Eye, RotateCw, Trash } from 'lucide-react';
import { useActionState, useEffect, useId } from "react";
import { toast } from 'sonner';



function ImageEdit({ img }) {
    const { updateImage, removeImage } = useGallery()
    const dialogId = useId()

    const [stateUpdate, actionUpdate, pendingUpdate] = useActionState(imgUpdate, {})
    const [stateDelete, actionDelete, pendingDelete] = useActionState(imgDelete, {})

    useEffect(() => {
        if (stateUpdate?.success) {
            toast.success(stateUpdate.success)
            if (stateUpdate.image) updateImage(stateUpdate.image)
        }
        if (stateUpdate?.error) {
            toast.error(stateUpdate.error)
            if (stateUpdate.fileId) removeImage(stateUpdate.fileId)
        }
    }, [stateUpdate, updateImage, removeImage])


    useEffect(() => {
        if (stateDelete?.success) toast.success(stateDelete.success)
        if (stateDelete?.error) toast.error(stateDelete.error)
        if (stateDelete?.fileId) removeImage(stateDelete.fileId)
    }, [stateDelete, removeImage])

    return (
        <form className='w-fit relative'>
            <input type='hidden' name='fileId' value={img.fileId} />
            <input type='hidden' name='fileName' value={img.name ?? ''} />
            <input type='hidden' name='filePath' value={img.filePath ?? ''} />

            <InputImage name="file" value={img.url} />

            <div
                onClick={() => document.getElementById(dialogId).showModal()}
                className={`absolute bottom-[108px] right-2 p-1 border border-slate-300 bg-blue-400 text-white hover:bg-blue-500 rounded-full`}>
                <Eye />
            </div>
            <dialog
                id={dialogId}
                onClick={() => document.getElementById(dialogId).close()}
                className='backdrop:bg-black/50 backdrop:backdrop-blur-none'>
                <img src={img.url} alt="view" />
            </dialog>

            <button formAction={actionUpdate} title='ACTUALIZAR' disabled={pendingUpdate}
                className={`absolute bottom-[68px] right-2 p-1 border border-slate-300 bg-yellow-400 text-white hover:bg-yellow-500 rounded-full disabled:bg-slate-400 disabled:animate-bounce`}>
                <RotateCw />
            </button>
            <button formAction={actionDelete} title='ELIMINAR' disabled={pendingDelete}
                className={`absolute bottom-[28px] right-2 p-1 border border-slate-300 bg-red-400 text-white hover:bg-red-500 rounded-full disabled:bg-slate-400 disabled:animate-bounce`}>
                <Trash />
            </button>

        </form>
    );
}

export default ImageEdit;