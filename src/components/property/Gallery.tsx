"use client";
import Image from "next/image";
import { useState } from "react";

type Img = { id: string; url: string; alt?: string | null };

export function Gallery({ images, name }: { images: Img[]; name: string }) {
  const [active, setActive] = useState(0);
  if (images.length === 0) {
    return (
      <div className="aspect-[16/9] w-full rounded-2xl bg-sand-200" />
    );
  }
  const main = images[active];
  return (
    <div className="grid gap-3">
      <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl">
        <Image
          src={main.url}
          alt={main.alt ?? name}
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
      </div>
      {images.length > 1 && (
        <div className="grid grid-cols-4 gap-3 md:grid-cols-6">
          {images.map((img, idx) => (
            <button
              key={img.id}
              onClick={() => setActive(idx)}
              className={`relative aspect-[4/3] overflow-hidden rounded-lg ring-2 transition ${
                idx === active ? "ring-gold-500" : "ring-transparent hover:ring-gold-300"
              }`}
            >
              <Image
                src={img.url}
                alt={img.alt ?? name}
                fill
                sizes="15vw"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
