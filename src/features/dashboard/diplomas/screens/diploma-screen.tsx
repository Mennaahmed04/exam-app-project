import { GraduationCap } from 'lucide-react'
import React from 'react'
import { DiplomasList } from '../components/diploma-list'

export default function DiplomaScreen() {
    return (
        <section>
            <h1 className='flex items-center gap-2 bg-primary px-3 py-3 text-xl font-semibold text-white sm:gap-3 sm:px-5 sm:text-2xl'>
                <GraduationCap /> Diplomas
            </h1>
            <div className='mt-6'>
                <DiplomasList />
            </div>
        </section>
    )
}
