'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { productService } from '@/src/supabase/services/productService';

interface ExtendedCollection {
  id: string;
  title: string;
  description: string;
  image: string;
  itemCount: number;
}

export default function CollectionsPage() {
  const [collections, setCollections] = useState<ExtendedCollection[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadCollections() {
      try {
        const catalogsData = await productService.getCatalogs();
        
        // Fetch products for each catalog to compute counts and cover images
        const extendedData = await Promise.all(
          catalogsData.map(async (catalog) => {
            const products = await productService.getProducts({ catalogId: catalog.id });
            const coverImage = products.length > 0 && products[0].images && products[0].images.length > 0
              ? products[0].images[0]
              : catalog.cover_image || '/images/collections/placeholder.png';
            
            return {
              id: catalog.id,
              title: `${catalog.name} Collection`,
              description: catalog.description || `Explore our curated selection of fine art in the ${catalog.name} collection.`,
              image: coverImage,
              itemCount: products.length
            };
          })
        );
        
        setCollections(extendedData);
      } catch (error) {
        console.error('Failed to load collections:', error);
      } finally {
        setLoading(false);
      }
    }

    loadCollections();
  }, []);

  return (
    <main className="min-h-screen bg-slate-50">
      {/* Hero Section */}
      <section className="relative w-full h-[320px] md:h-[400px]">
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-black/50 z-10" />
          <div className="relative h-full w-full">
            <Image
              src="/images/hero.png"
              alt="Brushes and Palettes Collections"
              fill
              priority
              className="object-cover w-full h-full"
            />
          </div>
        </div>
        <div className="container-custom relative z-20 h-full flex flex-col justify-center">
          <div className="max-w-3xl text-white">
            <span className="text-accent font-serif tracking-widest text-sm uppercase block mb-2">Curated Gallery</span>
            <h1 className="text-4xl md:text-5xl font-serif font-bold mb-4">Our Collections</h1>
            <p className="text-sm md:text-base text-white/90 leading-relaxed max-w-xl">
              Explore our diverse range of art collections, each carefully curated to showcase different styles, themes, and artistic expressions.
            </p>
          </div>
        </div>
      </section>

      {/* Grid Section */}
      <div className="container-custom py-16">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3].map((n) => (
              <div key={n} className="bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-100 animate-pulse">
                <div className="h-64 bg-slate-200" />
                <div className="p-6 space-y-3">
                  <div className="h-6 bg-slate-200 rounded w-2/3" />
                  <div className="h-4 bg-slate-200 rounded w-full" />
                  <div className="h-4 bg-slate-200 rounded w-5/6" />
                  <div className="flex justify-between items-center pt-4">
                    <div className="h-4 bg-slate-200 rounded w-1/4" />
                    <div className="h-10 bg-slate-200 rounded-xl w-1/3" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {collections.map((collection) => (
              <div 
                key={collection.id} 
                className="bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-md border border-slate-100 hover:border-slate-200 transition-all flex flex-col h-full"
              >
                <div className="relative h-64 overflow-hidden group">
                  <Image 
                    src={collection.image}
                    alt={collection.title}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    className="object-cover w-full h-full transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-black/10 group-hover:bg-black/20 transition-colors duration-300" />
                </div>
                <div className="p-6 flex flex-col flex-grow">
                  <h2 className="text-xl font-serif font-bold text-primary mb-2">
                    {collection.title}
                  </h2>
                  <p className="text-gray-500 text-xs md:text-sm leading-relaxed mb-6 flex-grow">
                    {collection.description}
                  </p>
                  <div className="flex justify-between items-center pt-4 border-t border-slate-50">
                    <span className="text-xs font-bold uppercase tracking-wider text-accent">
                      {collection.itemCount} {collection.itemCount === 1 ? 'Artwork' : 'Artworks'}
                    </span>
                    <Link 
                      href={`/gallery?collection=${collection.id}`}
                      className="px-4 py-2 bg-primary hover:bg-primary/95 text-white rounded-xl font-semibold text-xs transition-colors"
                    >
                      View Collection
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
