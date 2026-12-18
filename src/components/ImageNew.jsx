'use client'
import { InputImage } from "@/components/InputImage"
import { useGallery } from '@/components/GalleryProvider';
import { imgCreate } from '@/lib/actions';
import { CloudUpload } from 'lucide-react';
import { useActionState, useEffect, useState } from "react";
import { toast } from 'sonner';


function ImageNew() {
    const { addImage } = useGallery()
    const [resetKey, setResetKey] = useState(0)
    const [stateCreate, actionCreate, pendingCreate] = useActionState(
        // async (prevState, formData) => {
        //     const result = await imgCreate(prevState, formData)
        //     if (result?.success) {
        //         toast.success(result.success)
        //         if (result.image) addImage(result.image)
        //         setResetKey((k) => k + 1)
        //     }
        //     if (result?.error) toast.error(result.error)
        //     return result
        // },
        imgCreate,
        null
    )

    useEffect(() => {
        if (stateCreate?.success) {
            toast.success(stateCreate.success)
            if (stateCreate.image) addImage(stateCreate.image)
            setResetKey((k) => k + 1)
        }
        if (stateCreate?.error) {
            toast.error(stateCreate.error)
        }
    }, [stateCreate])


    return (
        <form id="preview" className='w-fit relative mb-10'>
            <InputImage key={resetKey} name="file" />
            <button formAction={actionCreate} title='SUBIR' disabled={pendingCreate}
                className={`absolute bottom-[28px] right-2 p-1 border border-slate-300 bg-green-400 text-white hover:bg-green-500 rounded-full disabled:bg-slate-400 disabled:animate-bounce`}>
                <CloudUpload />
            </button>
        </form>
    );
}

export default ImageNew;