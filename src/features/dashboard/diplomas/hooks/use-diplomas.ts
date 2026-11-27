'use client'
import { useInfiniteQuery } from "@tanstack/react-query";
import { getDiplomas } from "../apis/diploma.apis";

export function useDiploma(){
    return useInfiniteQuery({
      queryKey: ['diplomas'],
      queryFn: ({ pageParam }) => getDiplomas(pageParam),
      initialPageParam: 1,
      getNextPageParam: (last) => last.nextPage ?? undefined, 
    })
}