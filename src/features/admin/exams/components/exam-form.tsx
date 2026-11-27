'use client';

import { useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Download, ExternalLink, FileImage, Save, Trash2, X } from 'lucide-react';
import { toast } from 'sonner';

import type { Diploma } from '@/features/dashboard/diplomas/types/diploma-type';
import { createExam, updateExam } from '@/features/dashboard/exams/apis/exams.api';
import type { ExamDetails } from '@/features/dashboard/exams/types/exam-type';
import type { Question } from '@/features/dashboard/exams/types/question-type';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Textarea } from '@/shared/components/ui/textarea';

import ExamQuestionsSection from './exam-questions-section';

type ExamFormProps =
  | {
      mode: 'create';
      diplomas: Diploma[];
      exam?: never;
      questions?: never;
      canManageQuestions?: never;
    }
  | {
      mode: 'edit';
      exam: ExamDetails;
      diplomas: Diploma[];
      questions: Question[];
      canManageQuestions: boolean;
    };

type SelectedImage = { file: File; previewUrl: string };

const LIST_PATH = '/admin/exams';

// Allowed image formats and max size (5 MB)
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

// Example: 2048 -> "2 KB", 3145728 -> "3.00 MB"
const formatFileSize = (bytes: number): string =>
  bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / (1024 * 1024)).toFixed(2)} MB`;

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

  const response = await fetch('/api/admin/exams/upload', {
    method: 'POST',
    body: uploadData,
  });
  const result: { url?: unknown; message?: unknown } = await response.json();

  if (!response.ok || typeof result.url !== 'string') {
    throw new Error(
      typeof result.message === 'string' ? result.message : 'Could not upload exam image',
    );
  }
  return result.url;
};

export default function ExamForm(props: ExamFormProps) {
  const { mode, diplomas } = props;
  const router = useRouter();

  // Edit-only props (all empty in create mode)
  const editProps = props.mode === 'edit' ? props : null;
  const exam = editProps?.exam;
  const questions = editProps?.questions ?? [];
  const canManageQuestions = editProps?.canManageQuestions ?? false;

  const [isSaving, setIsSaving] = useState(false);
  const [imageUrl, setImageUrl] = useState(exam?.image ?? '');
  const [selectedImage, setSelectedImage] = useState<SelectedImage | null>(null);
  const [remoteImageSize, setRemoteImageSize] = useState('');

  const isEditing = mode === 'edit';
  const isImmutable = exam?.immutable ?? false;
  // Inputs are locked for immutable exams and while saving
  const isDisabled = isImmutable || isSaving;

  // After saving or cancelling: the exam page when editing, the list when creating
  const backPath = exam ? `${LIST_PATH}/${encodeURIComponent(exam.id)}` : LIST_PATH;

  const imageFile = selectedImage?.file ?? null;
  const previewUrl = selectedImage?.previewUrl ?? '';
  // Show the new preview first, then the saved image
  const shownImage = previewUrl || imageUrl;
  const existingImageName = imageUrl
    ? decodeURIComponent(imageUrl.split('/').pop()?.split('?')[0] ?? 'Image')
    : '';
  const imageSize = imageFile ? formatFileSize(imageFile.size) : remoteImageSize;
  const downloadHref = imageFile
    ? previewUrl
    : `/api/admin/exams/download?url=${encodeURIComponent(imageUrl)}`;

  // Free the preview URL when it is replaced or the form closes
  useEffect(() => {
    if (!selectedImage) return;
    return () => URL.revokeObjectURL(selectedImage.previewUrl);
  }, [selectedImage]);

  // Read the size of the saved image from its headers (HEAD request)
  useEffect(() => {
    if (!imageUrl || imageFile) return;

    let cancelled = false;
    fetch(imageUrl, { method: 'HEAD' })
      .then((response) => {
        if (!response.ok) return;
        const bytes = Number(response.headers.get('content-length'));
        if (!Number.isFinite(bytes) || bytes <= 0) return;
        if (!cancelled) setRemoteImageSize(formatFileSize(bytes));
      })
      .catch(() => undefined);

    return () => {
      cancelled = true;
    };
  }, [imageUrl, imageFile]);

  const clearImage = () => {
    setSelectedImage(null);
    setImageUrl('');
    setRemoteImageSize('');
  };

  // Validate the chosen file and create a preview for it
  const handleImageSelect = (file?: File) => {
    if (isDisabled || !file) return;

    const error = validateImage(file);
    if (error) {
      toast.error(error);
      return;
    }
    setRemoteImageSize('');
    setSelectedImage({ file, previewUrl: URL.createObjectURL(file) });
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isImmutable) {
      toast.error('This exam is immutable and cannot be edited');
      return;
    }

    const formData = new FormData(event.currentTarget);
    const duration = Number(formData.get('duration'));
    if (!imageUrl && !imageFile) {
      toast.error('Choose an image for the exam');
      return;
    }
    if (!Number.isFinite(duration) || duration <= 0) {
      toast.error('Duration must be a positive number');
      return;
    }

    setIsSaving(true);
    try {
      // Upload the new image first, then save the exam with its URL
      let submittedImageUrl = imageUrl;
      if (imageFile) {
        submittedImageUrl = await uploadImage(imageFile);
        setImageUrl(submittedImageUrl);
      }

      const values = {
        title: String(formData.get('title')).trim(),
        description: String(formData.get('description')).trim(),
        image: submittedImageUrl,
        duration,
        diplomaId: String(formData.get('diplomaId')),
      };

      if (exam) {
        await updateExam(exam.id, values);
      } else {
        await createExam(values);
      }

      toast.success(isEditing ? 'Exam updated successfully' : 'Exam created successfully');
      router.push(backPath);
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : `Could not ${mode} exam`);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="box-border w-full max-w-full min-w-0">
      {isImmutable && (
        <p role="status" className="border border-amber-200 bg-amber-50 p-3 text-sm text-amber-700">
          This exam is immutable and cannot be edited.
        </p>
      )}

      {/* Top bar: exam title (edit only), cancel and save */}
      <div
        className={`flex w-full max-w-full min-w-0 flex-col gap-3 border-y border-gray-100 bg-white px-4 py-2 sm:flex-row sm:items-center ${isEditing ? 'sm:justify-between' : 'sm:justify-end'}`}
      >
        {exam && (
          <div className="min-w-0 flex-1 overflow-hidden pr-4">
            <h1 className="truncate text-[18px] font-semibold">{exam.title}</h1>
            <p className="flex min-w-0 flex-row items-center gap-1 overflow-hidden text-sm text-gray-400">
              Diploma:
              <Link
                className="flex min-w-0 flex-row items-center gap-1 truncate underline"
                href={`/admin/diplomas/${encodeURIComponent(exam.diplomaId)}`}
              >
                {exam.diplomaTitle} <ExternalLink size={17} />
              </Link>
            </p>
          </div>
        )}
        <div className="flex w-full max-w-full shrink-0 items-center justify-end gap-2 sm:ml-2 sm:w-auto">
          <Button
            type="button"
            variant="outline"
            disabled={isSaving}
            onClick={() => router.push(backPath)}
            className="h-7 w-auto shrink-0 gap-1 rounded-none border-0 bg-gray-200 px-2 py-4 text-xs text-gray-700 hover:bg-gray-300"
          >
            <X size={14} /> Cancel
          </Button>
          <Button
            type="submit"
            disabled={isDisabled}
            className="h-9 gap-2 rounded-none bg-emerald-500 px-4 text-white hover:bg-emerald-600"
          >
            <Save size={14} /> {isSaving ? 'Saving...' : 'Save'}
          </Button>
        </div>
      </div>

      <section className="m-4 min-w-0 overflow-hidden border border-gray-100 bg-white">
        <h2 className="bg-blue-600 px-4 py-2 text-[16px] font-semibold text-white">
          Exam Information
        </h2>
        <div className="space-y-4 px-4 pb-4">
          {/* Title and diploma */}
          <div className="grid min-w-0 gap-4 lg:grid-cols-2">
            <div className="min-w-0 space-y-1.5">
              <label htmlFor="title" className="text-sm font-medium text-gray-700">
                Title
              </label>
              <Input
                id="title"
                name="title"
                className="h-10 py-2"
                defaultValue={exam?.title}
                required
                disabled={isDisabled}
              />
            </div>
            <div className="min-w-0 space-y-1.5">
              <label htmlFor="diplomaId" className="text-sm font-medium text-gray-700">
                Diploma
              </label>
              <select
                id="diplomaId"
                name="diplomaId"
                defaultValue={exam?.diplomaId ?? ''}
                required
                disabled={isDisabled}
                className="h-10 w-full border bg-white px-3 text-sm outline-none focus:border-blue-600"
              >
                {!isEditing && (
                  <option value="" disabled>
                    Select a diploma
                  </option>
                )}
                {diplomas.map((diploma) => (
                  <option key={diploma.id} value={diploma.id}>
                    {diploma.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid min-w-0 gap-4 lg:grid-cols-2">
            {/* Image: click to choose a file, or drag and drop it */}
            <div className="min-w-0 space-y-1.5">
              <label htmlFor="image-upload" className="block text-sm font-medium text-gray-700">
                Image
              </label>
              <div
                onDragOver={(event) => event.preventDefault()}
                onDrop={(event) => {
                  event.preventDefault();
                  handleImageSelect(event.dataTransfer.files[0]);
                }}
                className={`flex h-24 min-w-0 items-center gap-3 overflow-hidden border border-gray-200 bg-white px-2 text-xs text-gray-500 ${isDisabled ? 'opacity-60' : ''}`}
              >
                {shownImage ? (
                  <>
                    {/* Thumbnail and file name */}
                    <label
                      htmlFor="image-upload"
                      className="flex min-w-0 flex-1 cursor-pointer items-center gap-3"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={shownImage} alt="" className="h-16 w-16 shrink-0 object-cover" />
                      <span className="flex min-w-0 flex-1 items-center gap-1.5">
                        <span className="truncate text-sm text-gray-800">
                          {imageFile?.name ?? existingImageName}
                        </span>
                      </span>
                    </label>
                    {imageSize && <span className="shrink-0 text-xs text-gray-400">{imageSize}</span>}

                    {/* Download and delete buttons */}
                    <div className="flex shrink-0 items-center gap-1 border-l border-gray-200 pl-2">
                      <a
                        href={downloadHref}
                        download
                        aria-label="Download image"
                        className="flex size-7 shrink-0 items-center justify-center text-blue-600 hover:bg-gray-50"
                      >
                        <Download size={15} />
                      </a>
                      <button
                        type="button"
                        aria-label="Delete image"
                        disabled={isDisabled}
                        onClick={clearImage}
                        className="flex size-7 shrink-0 items-center justify-center text-red-600 hover:bg-red-50"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </>
                ) : (
                  <label
                    htmlFor="image-upload"
                    className="flex h-full min-w-0 flex-1 cursor-pointer items-center gap-2"
                  >
                    <FileImage size={20} className="ml-2 shrink-0 text-gray-300" />
                    <span className="truncate">Drop an image here or</span>
                    <span className="shrink-0 text-blue-600">select from your computer</span>
                  </label>
                )}
                <input
                  id="image-upload"
                  type="file"
                  accept={IMAGE_TYPES.join(',')}
                  disabled={isDisabled}
                  onChange={(event) => handleImageSelect(event.target.files?.[0])}
                  className="absolute h-px w-px overflow-hidden border-0 p-0 whitespace-nowrap opacity-0"
                />
              </div>
            </div>

            {/* Description */}
            <div className="min-w-0 space-y-1.5">
              <label htmlFor="description" className="text-sm font-medium text-gray-700">
                Description
              </label>
              <Textarea
                id="description"
                name="description"
                defaultValue={exam?.description}
                required
                disabled={isDisabled}
                className="h-24 resize-y"
              />
            </div>
          </div>

          {/* Duration */}
          <div className="grid min-w-0 gap-4 lg:grid-cols-2">
            <div className="min-w-0 space-y-1.5">
              <label htmlFor="duration" className="text-sm font-medium text-gray-700">
                Duration (minutes)
              </label>
              <Input
                id="duration"
                name="duration"
                type="number"
                min="1"
                step="1"
                defaultValue={exam?.duration}
                required
                className="h-10"
                disabled={isDisabled}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Questions list (edit mode only) */}
      {exam && (
        <ExamQuestionsSection
          exam={exam}
          questions={questions}
          isImmutable={isImmutable}
          canManageQuestions={canManageQuestions}
        />
      )}
    </form>
  );
}