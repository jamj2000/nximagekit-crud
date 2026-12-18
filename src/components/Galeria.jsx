import { imgRetrieveAll } from '@/lib/data';
import GalleryList from '@/components/GalleryList';



async function Galeria() {
  const images = await imgRetrieveAll()

  return <GalleryList initialImages={images} />
}

export default Galeria