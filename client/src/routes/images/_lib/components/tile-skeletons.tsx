import { TileGrid } from "./tile-grid";

export const TileSkeletons = () => (
  <TileGrid>
    {Array.from({ length: 8 }, (_, index) => (
      <div key={index} className="aspect-square animate-pulse rounded-2xl bg-muted" />
    ))}
  </TileGrid>
);
