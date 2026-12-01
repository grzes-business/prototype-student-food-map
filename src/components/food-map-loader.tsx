"use client"

import dynamic from "next/dynamic"

// MapLibre needs `window`, so the map is rendered on the client only.
export const FoodMapLoader = dynamic(
  () => import("@/components/food-map").then((m) => m.FoodMap),
  {
    ssr: false,
    loading: () => <div className="h-dvh w-full bg-[#F5F2EB]" />,
  }
)
