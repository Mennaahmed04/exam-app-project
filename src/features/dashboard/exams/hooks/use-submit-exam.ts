'use client';
import { useMutation } from '@tanstack/react-query';
import { submitExam } from '../apis/submissions.api';

export function useSubmitExam() {
  return useMutation({ mutationFn: submitExam });
}
