import { getDiplomaById } from '@/features/dashboard/diplomas/apis/diploma.apis'
import { getAuthToken } from '@/features/auth/utils/token.action'
import { USER_role } from '@/features/auth/constant/user.constant'
import ImmutableToggle from '@/features/admin/components/immutable-toggle'
import Link from 'next/link';
import { Button, buttonVariants } from '@/shared/components/ui/button';
import { PenLine, Trash2 } from 'lucide-react';
import Image from 'next/image';
import React from 'react'

type Props = { params: Promise<{ id: string }> };

export default async function DiplomaViewForm({ params }: Props) {
  const { id } = await params;
  const diploma = await getDiplomaById(id);
  const jwt = await getAuthToken();
  const canToggleImmutability = jwt?.user?.role === USER_role.superAdmin;

  return (
    <div>
      <div className='flex flex-col gap-3 py-2 px-4 border-t border-gray-100 bg-white sm:flex-row sm:justify-between sm:items-center sm:px-6'>
        <h1 className=" font-semibold text-[18px]">{diploma.title}</h1>
        <div className="grid grid-cols-1 gap-2 sm:flex sm:flex-row sm:flex-wrap">
          <ImmutableToggle
            resource="diplomas"
            id={diploma.id}
            initialImmutable={diploma.immutable}
            canToggle={canToggleImmutability}
          />
          {diploma.immutable ? (
            <Button
              type="button"
              disabled
              className="w-full rounded-none bg-blue-600 p-4 gap-2.5 text-white sm:w-auto"
            >
              <PenLine /> Edit
            </Button>
          ) : (
            <Link
              href={`/admin/diplomas/${encodeURIComponent(diploma.id)}/edit`}
              className={`${buttonVariants()} w-full justify-center rounded-none bg-blue-600 p-4 gap-2.5 text-white hover:bg-blue-700 sm:w-auto`}
            >
              <PenLine /> Edit
            </Link>
          )}
          <Button className="w-full bg-red-600 hover:bg-red-700 rounded-none p-4 gap-2.5 sm:w-auto"><Trash2 />Delete</Button>
        </div>
      </div>
      <div className="bg-white p-4 flex flex-col gap-2 m-4 ">
        <div>
          <span className="text-sm text-gray-400">Image</span>
          <Image src={diploma.image} alt={diploma.title} width={400} height={400} className="h-auto max-w-full" />
        </div>
        <div>
          <span className="text-sm text-gray-400">Title</span>
          <h2>{diploma.title}</h2>
        </div>
        <div>
          <span className="text-sm text-gray-400">Description</span>
          <p className="text-gray-800">{diploma.description}</p>
        </div>
      </div>
    </div>
  )
}
