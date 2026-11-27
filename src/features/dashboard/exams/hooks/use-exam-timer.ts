'use client';
import { useEffect, useRef, useState } from 'react';


export const getExamTimerStorageKey = (examId: string) => `exam-timer:${examId}`;
export const getExamProgressStorageKey = (examId: string) => `exam-progress:${examId}`;

export function useExamTimer(
  totalSeconds: number,
  onExpire: () => void,
  storageKey: string,
  startedAtRef: { current: string },
  running = true,
) {
  const [remaining, setRemaining] = useState(totalSeconds);

  // always call the latest onExpire (it needs the latest answers)
  const onExpireRef = useRef(onExpire);
  useEffect(() => {
    onExpireRef.current = onExpire;
  });

  useEffect(() => {
    if (!running) return;

    const savedEndAt = Number(window.localStorage.getItem(storageKey));
    const endAt =
      Number.isFinite(savedEndAt) && savedEndAt > 0
        ? savedEndAt
        : Date.now() + totalSeconds * 1000;
    if (endAt !== savedEndAt) {
      window.localStorage.setItem(storageKey, String(endAt));
    }
    startedAtRef.current = new Date(endAt - totalSeconds * 1000).toISOString();

    const updateRemaining = () => {
      const left = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
      setRemaining(left);
      if (left === 0) {
        onExpireRef.current();
        return false;
      }
      return true;
    };

    if (!updateRemaining()) return;

    const id = setInterval(() => {
      if (!updateRemaining()) clearInterval(id);
    }, 1000);
    return () => clearInterval(id); // cleanup, same idea as the OTP countdown
  }, [totalSeconds, running, storageKey]);

  return remaining;
}
