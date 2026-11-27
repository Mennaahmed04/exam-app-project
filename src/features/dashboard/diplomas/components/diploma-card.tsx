
import Image from 'next/image';
import { Diploma } from '../types/diploma-type';
import Link from 'next/link';

export function DiplomaCard({ diploma }: { diploma: Diploma }) {
    return (
        <Link href={`/diplomas/${diploma.id}`}>
            <div className="relative aspect-square  overflow-hidden group  border border-gray-100 bg-white cursor-pointer animate-in fade-in slide-in-from-bottom-5 duration-700">

                <Image
                    src={diploma.image}
                    alt={diploma.title}
                    width={300}
                    height={440}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />

                {/* Overlay */}
                <div className="absolute z-10 bottom-3 left-3 right-3 h-fit bg-blue-600/80 p-3 text-white sm:bottom-4 sm:left-4 sm:right-4 sm:p-4
                     backdrop-blur-md opacity-100 translate-y-0
                     md:opacity-0 md:translate-y-4 md:group-hover:opacity-100 md:group-hover:translate-y-0
                     transition-all duration-500 ease-out">

                    <h2 className="text-[16px] font-bold mb-1 leading-tight">
                        {diploma.title}
                    </h2>

                    <p className="text-[12px] font-normal leading-[1.4] opacity-100 line-clamp-3">
                        {diploma.description}
                    </p>
                </div>
            </div>
        </Link>
    );
}