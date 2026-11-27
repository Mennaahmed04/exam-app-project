'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { FileImage, Save, UploadCloud, X } from 'lucide-react';
import { toast } from 'sonner';

import { createDiploma, updateDiploma } from '@/features/dashboard/diplomas/apis/diploma.apis';
import type { Diploma } from '@/features/dashboard/diplomas/types/diploma-type';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Textarea } from '@/shared/components/ui/textarea';

type DiplomaValues = Pick<Diploma, 'title' | 'description' | 'image'>;

type Props =
  | { mode: 'create'; diploma?: never }
  | { mode: 'edit'; diploma: Diploma };

type SelectedImage = { file: File; previewUrl: string };

const LIST_PATH = '/admin/diplomas';

// Allowed image formats and max size (5 MB)
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

// Return an error message if the image is invalid, otherwise null
const validateImage = (file: File): string | null => {
  if (!IMAGE_TYPES.includes(file.type)) return 'Choose a JPEG, PNG, GIF, or WebP image';
  if (file.size > MAX_IMAGE_SIZE) return 'Image must be 5 MB or smaller';
  return null;
};

// Upload the image through our API route and return its URL
const uploadImage = async (file: File): Promise<string> => {
  const uploadData = new FormData();
  uploadData.set('image', file);

  const response = await fetch('/api/admin/diplomas/upload', {
    method: 'POST',
    body: uploadData,
  });
  const result: { url?: unknown; message?: unknown } = await response.json();

  if (!response.ok || typeof result.url !== 'string') {
    throw new Error(
      typeof result.message === 'string' ? result.message : 'Could not upload diploma image',
    );
  }
  return result.url;
};

export default function DiplomaForm({ mode, diploma }: Props) {
  const router = useRouter();
  const [isSaving, setIsSaving] = useState(false);
  const [imageUrl, setImageUrl] = useState(mode === 'edit' ? diploma.image : '');
  const [selectedImage, setSelectedImage] = useState<SelectedImage | null>(null);

  const isEditing = mode === 'edit';
  const isImmutable = mode === 'edit' && diploma.immutable;
  // Inputs are locked for immutable diplomas and while saving
  const isDisabled = isImmutable || isSaving;

  const imageFile = selectedImage?.file ?? null;
  const previewUrl = selectedImage?.previewUrl ?? '';
  // Show the new preview first, then the saved image
  const shownImage = previewUrl || imageUrl;

  // Free the preview URL when it is replaced or the form closes
  useEffect(() => {
    if (!selectedImage) return;
    return () => URL.revokeObjectURL(selectedImage.previewUrl);
  }, [selectedImage]);

  // Validate the chosen file and create a preview for it
  const handleImageSelect = (file?: File) => {
    if (!file) return;

    const error = validateImage(file);
    if (error) {
      toast.error(error);
      return;
    }
    setSelectedImage({ file, previewUrl: URL.createObjectURL(file) });
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const values: DiplomaValues = {
      title: String(formData.get('title')).trim(),
      description: String(formData.get('description')).trim(),
      image: imageUrl,
    };

    if (!values.image && !imageFile) {
      toast.error('Choose an image for the diploma');
      return;
    }

    setIsSaving(true);
    try {
      // Upload the new image first, then save the diploma with its URL
      if (imageFile) values.image = await uploadImage(imageFile);

      if (mode === 'edit') {
        await updateDiploma(diploma.id, values);
      } else {
        await createDiploma(values);
      }

      toast.success(isEditing ? 'Diploma updated successfully' : 'Diploma created successfully');
      router.push(LIST_PATH);
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : `Could not ${isEditing ? 'update' : 'create'} diploma`,
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {isImmutable && (
        <p role="status" className="border border-amber-200 bg-amber-50 p-3 text-sm text-amber-700">
          This diploma is immutable and cannot be edited.
        </p>
      )}

      {/* Top bar: cancel and save */}
      <div className="flex min-h-14 flex-wrap items-center justify-end gap-2 border-y border-gray-100 bg-white px-4 py-2">
        <Button
          type="button"
          variant="outline"
          disabled={isSaving}
          onClick={() => router.push(LIST_PATH)}
          className="h-9 w-auto gap-2 rounded-none border-0 bg-gray-200 px-4 text-gray-700 hover:bg-gray-300"
        >
          <X size={14} /> Cancel
        </Button>
        <Button
          type="submit"
          disabled={isDisabled}
          className="h-9 gap-2 rounded-none bg-emerald-500 px-4 text-white hover:bg-emerald-600"
        >
          <Save size={14} />
          {isSaving ? 'Saving...' : 'Save'}
        </Button>
      </div>

      <section className="m-4 min-w-0 overflow-hidden border border-gray-100 bg-white p-4">
        <h2 className="mb-3 bg-blue-600 px-2 py-1.5 text-sm font-medium text-white">
          Diploma Information
        </h2>

        <div className="space-y-4 px-2">
          {/* Image: click to choose a file, or drag and drop it */}
          <div className="space-y-1.5">
            <label htmlFor="image-upload" className="block text-sm font-medium text-gray-700">
              Image
            </label>
            <label
              htmlFor="image-upload"
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => {
                event.preventDefault();
                handleImageSelect(event.dataTransfer.files[0]);
              }}
              className={`relative flex min-h-13 cursor-pointer items-center justify-center gap-2 border border-gray-200 bg-white px-4 py-6 text-xs text-gray-500 hover:bg-gray-50 ${isDisabled ? 'pointer-events-none opacity-60' : ''}`}
            >
              {shownImage ? (
                <>
                  {/* Faded preview behind the text */}
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 bg-contain bg-center bg-no-repeat opacity-15"
                    style={{ backgroundImage: `url("${shownImage}")` }}
                  />
                  <span className="relative flex items-center gap-2 bg-white/90 px-2 py-4">
                    <UploadCloud size={16} />
                    {imageFile ? (
                      <>
                        {imageFile.name}
                        <span className="text-blue-600">Change image</span>
                      </>
                    ) : (
                      <>
                        Drop an image here or
                        <span className="text-blue-600">select from your computer</span>
                      </>
                    )}
                  </span>
                </>
              ) : (
                <>
                  <FileImage size={20} className="absolute left-4 text-gray-300" />
                  <UploadCloud size={16} className="text-gray-400" />
                  <span>Drop an image here or</span>
                  <span className="text-blue-600">select from your computer</span>
                </>
              )}
              <Input
                id="image-upload"
                type="file"
                accept={IMAGE_TYPES.join(',')}
                disabled={isDisabled}
                onChange={(event) => handleImageSelect(event.target.files?.[0])}
                className="sr-only h-22"
              />
            </label>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="title" className="block text-sm font-medium text-gray-700">
              Title
            </label>
            <Input
              id="title"
              name="title"
              defaultValue={mode === 'edit' ? diploma.title : ''}
              required
              disabled={isDisabled}
              className="h-9 rounded-none border-gray-200 bg-white"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="description" className="block text-sm font-medium text-gray-700">
              Description
            </label>
            <Textarea
              id="description"
              name="description"
              defaultValue={mode === 'edit' ? diploma.description : ''}
              required
              disabled={isDisabled}
              className="min-h-19 resize-y rounded-none border-gray-200 bg-white"
            />
          </div>
        </div>
      </section>
    </form>
  );
}