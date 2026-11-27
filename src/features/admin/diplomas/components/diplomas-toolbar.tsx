import Link from "next/link";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { Button, buttonVariants } from "@/shared/components/ui/button";
import { cn } from "@/shared/lib/utils";


type Props = {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    params: Record<string, string | undefined>;
};

const DiplomasToolbar = ({ page, limit, total, totalPages, params }: Props) => {
    const start = total === 0 ? 0 : (page - 1) * limit + 1;
    const end = Math.min(page * limit, total);

    const hrefFor = (p: number) => {
        const qs = new URLSearchParams();
        Object.entries(params).forEach(([k, v]) => v && qs.set(k, v));
        qs.set("page", String(p));
        return `/admin/diplomas?${qs.toString()}`;
    };

    const hasPrev = page > 1;
    const hasNext = page < totalPages;

    return (
        <div className="flex flex-col gap-3 border-y border-gray-100 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2 sm:gap-4">
                <span className="text-sm text-gray-800">
                    {start} - {end} of {total}
                </span>

                <div className="flex items-center overflow-hidden  border bg-white text-gray-400">
                    {hasPrev ? (
                        <Link
                            href={hrefFor(page - 1)}
                            aria-label="Previous page"
                            className={cn(
                                buttonVariants({ variant: "ghost", size: "icon" }),
                                "rounded-none bg-gray-200 text-gray-800 ",
                            )}
                        >
                            <ChevronLeft size={16} />
                        </Link>
                    ) : (
                        <Button
                            variant="ghost"
                            size="icon"
                            disabled
                            aria-label="Previous page"
                            className="rounded-none bg-gray-200 text-gray-400 opacity-100 "
                        >
                            <ChevronLeft size={16} />
                        </Button>
                    )}

                    <span className=" text-sm px-4 bg-white text-gray-400">
                        Page {page} of {totalPages}
                    </span>

                    {hasNext ? (
                        <Link
                            href={hrefFor(page + 1)}
                            aria-label="Next page"
                            className={cn(
                                buttonVariants({ variant: "ghost", size: "icon" }),
                                "rounded-none bg-gray-200 text-gray-800 ",
                            )}
                        >
                            <ChevronRight size={16} />
                        </Link>
                    ) : (
                        <Button
                            variant="ghost"
                            size="icon"
                            disabled
                            aria-label="Next page"
                            className="rounded-none bg-gray-200 text-gray-400 opacity-100 "
                        >
                            <ChevronRight size={16} />
                        </Button>
                    )}
                </div>
            </div>

            <Link
                href="/admin/diplomas/new"
                className={cn(buttonVariants(), "w-full justify-center bg-emerald-500 rounded-none p-4 gap-2.5 hover:bg-emerald-600 text-white sm:w-auto")}
            >
                <Plus size={16} /> Add New Diploma
            </Link>
        </div>
    );
};

export default DiplomasToolbar;