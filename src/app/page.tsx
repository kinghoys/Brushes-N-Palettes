'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import HeroSlider from '../../components/home/HeroSlider';
import { productService } from '@/src/supabase/services/productService';

interface HomeCollection {
  id: string;
  title: string;
  image: string;
}

export default function Home() {
  const [collections, setCollections] = useState<HomeCollection[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadCollections() {
      try {
        const catalogsData = await productService.getCatalogs();
        
        // Fetch products for each catalog to compute cover images
        const extendedData = await Promise.all(
          catalogsData.map(async (catalog) => {
            const products = await productService.getProducts({ catalogId: catalog.id });
            const coverImage = products.length > 0 && products[0].images && products[0].images.length > 0
              ? products[0].images[0]
              : catalog.cover_image || '/images/collections/placeholder.png';
            
            return {
              id: catalog.id,
              title: `${catalog.name} Collection`,
              image: coverImage
            };
          })
        );
        
        setCollections(extendedData);
      } catch (error) {
        console.error('Failed to load home page collections:', error);
      } finally {
        setLoading(false);
      }
    }

    loadCollections();
  }, []);

  return (
    <main className="min-h-screen bg-slate-50">
      {/* Hero Section */}
      <section className="relative h-screen w-full">
        <div className="absolute inset-0 z-0">
          <div className="w-full h-full relative">
            {/* Hero image overlay */}
            <div className="absolute inset-0 bg-black/45 z-10" />
            <div className="relative h-full w-full">
              <HeroSlider 
                images={[
                  {
                    src: "/images/new-hero.jpg",
                    alt: "Brushes and Palettes - Featured Artwork",
                    width: 612,
                    height: 612
                  },
                  {
                    src: "/images/hero.png",
                    alt: "Brushes and Palettes - Original Paintings",
                    width: 2852,
                    height: 870
                  }
                ]}
                interval={7000}
              />
            </div>
          </div>
        </div>
        
        <div className="container-custom relative z-20 h-full flex flex-col justify-center">
          <div className="max-w-3xl text-white">
            <span className="text-accent font-serif tracking-widest text-sm uppercase block mb-3 animate-fade-in">
              Brushes & Palettes
            </span>
            <h1 className="heading-xl mb-4 animate-fade-in font-serif">
              Redefining Contemporary Fine Art
            </h1>
            <p className="body-text text-white/95 text-lg md:text-xl mb-8 animate-slide-up max-w-xl leading-relaxed">
              Bold, expressive original paintings that transform spaces and evoke powerful emotions.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link href="/gallery" className="btn-primary text-sm font-bold py-3 px-8 transition-transform hover:-translate-y-0.5 duration-300">
                SHOP THE GALLERY
              </Link>
              <Link href="/custom" className="btn-secondary text-sm py-3 px-8 transition-transform hover:-translate-y-0.5 duration-300">
                COMMISSION ARTWORK
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Collections */}
      <section className="py-24 bg-white">
        <div className="container-custom">
          <span className="text-accent text-center font-serif tracking-widest text-xs uppercase block mb-2">Curated Themes</span>
          <h2 className="heading-lg text-center mb-4">Featured Collections</h2>
          <p className="body-text text-center max-w-2xl mx-auto mb-16 text-gray-500">
            Explore our curated collections of original artwork, each with its own unique story and style.
          </p>
          
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="relative overflow-hidden rounded-3xl h-72 bg-slate-100 animate-pulse border border-slate-50" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {collections.map((collection) => (
                <div key={collection.id} className="group relative overflow-hidden rounded-3xl shadow-sm border border-slate-100 h-72">
                  <div className="relative w-full h-full">
                    <Image
                      src={collection.image}
                      alt={collection.title}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
                      className="object-cover w-full h-full transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/10 flex items-end p-6 transition-all duration-300">
                    <div className="w-full">
                      <h3 className="text-white text-lg font-serif mb-2">{collection.title}</h3>
                      <Link 
                        href={`/gallery?collection=${collection.id}`} 
                        className="text-accent text-xs font-bold uppercase tracking-wider hover:text-accent/80 transition-colors inline-block"
                      >
                        View Collection &rarr;
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* About Artist Preview */}
      <section className="py-24 bg-slate-50">
        <div className="container-custom">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div className="space-y-6">
              <span className="text-accent font-serif tracking-widest text-xs uppercase block">The Inspiration</span>
              <h2 className="heading-lg font-serif">Meet the Creator</h2>
              <p className="body-text text-gray-600 leading-relaxed text-base">
                I bring stories to life through vibrant colors, organic textures, and bold strokes. Each painting is a personal journey, an emotion captured in time, designed to act as the perfect centerpiece for your living space.
              </p>
              <div className="pt-2">
                <Link href="/about" className="btn-primary inline-block text-xs font-semibold py-3 px-6">
                  Learn More About Me
                </Link>
              </div>
            </div>
            <div className="relative h-[480px] rounded-3xl overflow-hidden shadow-md border border-slate-100">
              <Image
                src="https://qzsbipsgrmbliffxhqqt.supabase.co/storage/v1/object/public/site-media/catalog/forest-path.jpeg" 
                alt="Golden Forest Path painting by Brushes and Palettes"
                fill
                sizes="(max-width: 768px) 100vw, 600px"
                className="object-cover w-full h-full hover:scale-102 transition-transform duration-700"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Custom Art Visualization Preview */}
      <section className="py-24 bg-white">
        <div className="container-custom">
          <div className="max-w-3xl mx-auto text-center mb-16">
            <span className="text-accent font-serif tracking-widest text-xs uppercase block mb-2">Interactive Preview</span>
            <h2 className="heading-lg font-serif">Visualize Art in Your Space</h2>
            <p className="body-text text-gray-500 text-base leading-relaxed">
              Wondering how a painting will fit your wall size or color scheme? Try our unique visualization studio to drag, scale, and preview artworks in pre-selected rooms or your own custom room upload!
            </p>
          </div>
          
          <div className="max-w-5xl mx-auto relative rounded-3xl overflow-hidden shadow-lg border border-slate-100 bg-slate-50 p-4">
            <div className="relative h-[420px] rounded-2xl overflow-hidden">
              <div className="absolute inset-0 bg-black/10 z-10" />
              <Image
                src="https://qzsbipsgrmbliffxhqqt.supabase.co/storage/v1/object/public/site-media/catalog/abstract-splash.jpeg"
                alt="Cosmic Abstract Splash painting by Brushes and Palettes"
                fill
                sizes="(max-width: 768px) 100vw, 1000px"
                className="object-cover w-full h-full blur-[0.5px]"
              />
              <div className="absolute inset-0 flex items-center justify-center z-20">
                <div className="bg-white/95 backdrop-blur-md p-8 rounded-3xl max-w-sm text-center shadow-2xl border border-slate-100 mx-4">
                  <h3 className="text-xl font-serif font-bold text-primary mb-2">Interactive Wall Studio</h3>
                  <p className="text-gray-500 text-xs md:text-sm mb-6 leading-relaxed">
                    Instantly view any artwork on pre-styled living room, bedroom, or custom uploaded walls.
                  </p>
                  <Link 
                    href="/visualize-art" 
                    className="w-full py-3 bg-accent hover:bg-accent/95 text-white rounded-xl font-semibold text-xs flex items-center justify-center transition-colors shadow-md hover:shadow-lg inline-block"
                  >
                    Launch Visualize Studio
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
