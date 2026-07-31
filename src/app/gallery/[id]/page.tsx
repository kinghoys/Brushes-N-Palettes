'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useParams } from 'next/navigation';
import { FiArrowLeft, FiShoppingCart, FiEye, FiHeart, FiShare2, FiCheck } from 'react-icons/fi';
import { artworkService } from '@/src/supabase/services/artworkService';

export default function ArtworkDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const [artwork, setArtwork] = useState<any>(null);
  const [relatedArtworks, setRelatedArtworks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [addedToCart, setAddedToCart] = useState(false);
  const [visualizeOpen, setVisualizeOpen] = useState(false);
  
  useEffect(() => {
    const fetchArtwork = async () => {
      try {
        const data = await artworkService.getArtwork(id);
        if (data) {
          const mapped = {
            id: data.id,
            title: data.title,
            category: data.category[0] || 'Uncategorized',
            medium: data.medium || 'Oil on Canvas',
            dimensions: data.dimensions 
              ? `${data.dimensions.width}" x ${data.dimensions.height}"` 
              : 'Custom Size',
            price: data.price,
            images: data.image_urls && data.image_urls.length > 0 
              ? data.image_urls 
              : ['/images/collections/placeholder.png'],
            description: data.description || 'A beautiful painting created by Brushes and Palettes.',
            yearCreated: data.created_at ? new Date(data.created_at).getFullYear() : 2026,
            available: data.status === 'available',
            details: [
              `Original ${data.medium || 'painting'} on gallery-wrapped canvas`,
              'Sides are painted (no framing required)',
              'Signed on the front and back',
              'Includes certificate of authenticity',
              'Ready to hang with wire backing'
            ]
          };
          setArtwork(mapped);

          // Fetch related artworks from the same category
          if (data.category && data.category.length > 0) {
            const { artworks: related } = await artworkService.getArtworks(0, {
              category: data.category[0]
            });
            const filteredRelated = related
              .filter(item => item.id !== data.id)
              .slice(0, 3)
              .map(relatedItem => ({
                id: relatedItem.id,
                title: relatedItem.title,
                category: relatedItem.category[0] || 'Uncategorized',
                medium: relatedItem.medium || 'Oil on Canvas',
                dimensions: relatedItem.dimensions 
                  ? `${relatedItem.dimensions.width}" x ${relatedItem.dimensions.height}"` 
                  : 'Custom Size',
                price: relatedItem.price,
                image: relatedItem.image_urls[0] || '/images/collections/placeholder.png',
                available: relatedItem.status === 'available',
              }));
            setRelatedArtworks(filteredRelated);
          }
        }
      } catch (err) {
        console.error('Error fetching artwork details:', err);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchArtwork();
    }
  }, [id]);
  
  const handleAddToCart = () => {
    // In a real app, this would add the item to a cart state or API
    console.log('Adding to cart:', artwork);
    setAddedToCart(true);
    
    // Reset after 3 seconds
    setTimeout(() => {
      setAddedToCart(false);
    }, 3000);
  };
  
  if (loading) {
    return (
      <div className="pt-20 min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-accent">Loading artwork details...</div>
      </div>
    );
  }
  
  if (!artwork) {
    return (
      <div className="pt-20 min-h-screen">
        <div className="container-custom py-12 text-center">
          <h1 className="heading-lg mb-4">Artwork Not Found</h1>
          <p className="body-text mb-6">
            Sorry, we couldn't find the artwork you're looking for.
          </p>
          <Link href="/gallery" className="btn-primary">
            Return to Gallery
          </Link>
        </div>
      </div>
    );
  }
  

  
  return (
    <div className="pt-20 min-h-screen">
      {/* Artwork Details */}
      <section className="py-12 bg-white">
        <div className="container-custom">
          {/* Back Button */}
          <div className="mb-8">
            <Link 
              href="/gallery" 
              className="inline-flex items-center text-gray-600 hover:text-accent transition-colors"
            >
              <FiArrowLeft className="mr-2" />
              Back to Gallery
            </Link>
          </div>
          
          <div className="grid md:grid-cols-2 gap-12">
            {/* Artwork Images */}
            <div>
              {/* Main Image */}
              <div className="bg-gray-100 rounded-lg overflow-hidden aspect-square mb-4 relative">
                <Image
                  src={artwork.images[activeImage]}
                  alt={artwork.title}
                  fill
                  className="object-cover"
                  priority
                />
                {!artwork.available && (
                  <div className="absolute top-4 right-4 bg-red-500 text-white text-sm font-bold px-3 py-1 rounded-md z-10">
                    SOLD
                  </div>
                )}
              </div>
              
              {/* Thumbnail Images */}
              {artwork.images.length > 1 && (
                <div className="flex space-x-2 overflow-x-auto pb-2">
                  {artwork.images.map((image: string, index: number) => (
                    <button
                      key={index}
                      onClick={() => setActiveImage(index)}
                      className={`relative w-20 h-20 rounded-md overflow-hidden flex-shrink-0 ${
                        activeImage === index ? 'ring-2 ring-accent' : 'opacity-70 hover:opacity-100 transition-opacity'
                      }`}
                    >
                      <Image
                        src={image}
                        alt={`${artwork.title} detail ${index + 1}`}
                        fill
                        className="object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
              
              {/* Visualization Button */}
              <button
                onClick={() => setVisualizeOpen(true)}
                className="w-full mt-6 flex items-center justify-center py-3 border border-accent text-accent rounded-md hover:bg-accent hover:text-white transition-colors"
              >
                <FiEye className="mr-2" />
                Visualize in Your Space
              </button>
            </div>
            
            {/* Artwork Info */}
            <div>
              <h1 className="heading-lg mb-2">{artwork.title}</h1>
              
              <div className="flex items-center mb-6">
                <span className="text-gray-600 mr-4">{artwork.category}</span>
                <span className="text-gray-600 mr-4">•</span>
                <span className="text-gray-600">{artwork.yearCreated}</span>
              </div>
              
              <p className="text-2xl font-medium mb-6">${artwork.price.toLocaleString()}</p>
              
              <div className="space-y-4 mb-8">
                <div className="flex">
                  <span className="text-gray-600 w-24">Medium:</span>
                  <span>{artwork.medium}</span>
                </div>
                <div className="flex">
                  <span className="text-gray-600 w-24">Size:</span>
                  <span>{artwork.dimensions}</span>
                </div>
              </div>
              
              <p className="body-text mb-8">
                {artwork.description}
              </p>
              
              <div className="mb-8">
                <h3 className="font-medium text-lg mb-3">Details:</h3>
                <ul className="space-y-2">
                  {artwork.details.map((detail: string, index: number) => (
                    <li key={index} className="flex items-start">
                      <span className="text-accent mr-2">•</span>
                      <span>{detail}</span>
                    </li>
                  ))}
                </ul>
              </div>
              
              <div className="space-y-4">
                {artwork.available ? (
                  <button
                    onClick={handleAddToCart}
                    className={`w-full py-3 rounded-md flex items-center justify-center transition-colors ${
                      addedToCart 
                        ? 'bg-green-500 text-white' 
                        : 'bg-accent text-white hover:bg-opacity-90'
                    }`}
                    disabled={addedToCart}
                  >
                    {addedToCart ? (
                      <>
                        <FiCheck className="mr-2" />
                        Added to Cart
                      </>
                    ) : (
                      <>
                        <FiShoppingCart className="mr-2" />
                        Add to Cart
                      </>
                    )}
                  </button>
                ) : (
                  <button
                    className="w-full py-3 bg-gray-200 text-gray-500 rounded-md cursor-not-allowed"
                    disabled
                  >
                    Sold
                  </button>
                )}
                
                <div className="flex space-x-4">
                  <button className="flex-1 py-3 border border-gray-300 rounded-md flex items-center justify-center hover:bg-gray-50 transition-colors">
                    <FiHeart className="mr-2" />
                    Save
                  </button>
                  <button className="flex-1 py-3 border border-gray-300 rounded-md flex items-center justify-center hover:bg-gray-50 transition-colors">
                    <FiShare2 className="mr-2" />
                    Share
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      
      {/* Related Artworks Section */}
      <section className="py-12 bg-gray-50">
        <div className="container-custom">
          <h2 className="heading-md text-center mb-8">You May Also Like</h2>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {relatedArtworks.map((related: any) => (
              <Link 
                key={related.id}
                href={`/gallery/${related.id}`}
                className="bg-white rounded-lg shadow-sm overflow-hidden transition-transform hover:shadow-md"
              >
                <div className="relative aspect-square">
                  <Image
                    src={related.image}
                    alt={related.title}
                    fill
                    className="object-cover"
                  />
                  {!related.available && (
                    <div className="absolute top-0 right-0 bg-red-500 text-white text-xs font-bold px-2 py-1">
                      SOLD
                    </div>
                  )}
                </div>
                
                <div className="p-4">
                  <div className="flex justify-between items-start">
                    <h3 className="font-medium text-lg">{related.title}</h3>
                    <span className="font-bold">${related.price}</span>
                  </div>
                  <p className="text-sm text-gray-500 mb-2">{related.category} • {related.medium}</p>
                  <p className="text-sm text-gray-500">{related.dimensions}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
      
      {/* Shipping & Returns Section */}
      <section className="py-12 bg-white border-t">
        <div className="container-custom">
          <div className="max-w-4xl mx-auto">
            <h2 className="heading-md text-center mb-8">Shipping & Returns</h2>
            
            <div className="grid md:grid-cols-2 gap-8">
              <div>
                <h3 className="font-medium text-lg mb-3">Shipping Information</h3>
                <ul className="space-y-2">
                  <li className="flex items-start">
                    <span className="text-accent mr-2">•</span>
                    <span>All artwork is carefully packaged to ensure safe delivery</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-accent mr-2">•</span>
                    <span>Domestic shipping within 3-5 business days</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-accent mr-2">•</span>
                    <span>International shipping available (7-14 business days)</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-accent mr-2">•</span>
                    <span>Tracking information provided via email</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-accent mr-2">•</span>
                    <span>Insurance included on all shipments</span>
                  </li>
                </ul>
              </div>
              
              <div>
                <h3 className="font-medium text-lg mb-3">Return Policy</h3>
                <ul className="space-y-2">
                  <li className="flex items-start">
                    <span className="text-accent mr-2">•</span>
                    <span>14-day return period from delivery date</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-accent mr-2">•</span>
                    <span>Artwork must be in original condition and packaging</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-accent mr-2">•</span>
                    <span>Return shipping costs are the responsibility of the buyer</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-accent mr-2">•</span>
                    <span>Contact us before initiating a return</span>
                  </li>
                </ul>
              </div>
            </div>
            
            <div className="mt-8 text-center">
              <Link href="/contact" className="text-accent hover:underline">
                Questions? Contact Us
              </Link>
            </div>
          </div>
        </div>
      </section>
      
      {/* Call to Action */}
      <section className="py-12 bg-accent-light">
        <div className="container-custom text-center">
          <h2 className="heading-md mb-4">Interested in a Custom Piece?</h2>
          <p className="body-text max-w-2xl mx-auto mb-6">
            Commission a personalized artwork created specifically for your space and style.
          </p>
          <Link href="/custom" className="btn-primary">
            Request a Commission
          </Link>
        </div>
      </section>
      
      {/* Visualization Modal (simplified) */}
      {visualizeOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20">
            <div className="fixed inset-0 bg-black/75 transition-opacity" onClick={() => setVisualizeOpen(false)}></div>
            
            <div className="relative bg-white rounded-lg max-w-3xl w-full overflow-hidden shadow-xl transform transition-all">
              <div className="absolute top-0 right-0 pt-4 pr-4">
                <button
                  onClick={() => setVisualizeOpen(false)}
                  className="bg-white rounded-md p-2 inline-flex items-center justify-center text-gray-400 hover:text-gray-500"
                >
                  <span className="sr-only">Close</span>
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              
              <div className="px-4 pt-5 pb-4 sm:p-6">
                <h3 className="text-lg font-medium text-center mb-4">
                  Visualize "{artwork.title}" in Your Space
                </h3>
                
                <div className="text-center mb-6">
                  <p className="mb-4">Upload a photo of your room to see how this artwork will look in your space.</p>
                  <Link 
                    href={`/visualize?artwork=${artwork.id}`}
                    className="btn-primary"
                    onClick={() => setVisualizeOpen(false)}
                  >
                    Try Visualization Tool
                  </Link>
                </div>
                
                <div className="bg-gray-100 rounded-lg h-64 flex items-center justify-center">
                  <p className="text-gray-500">Visualization preview will appear here</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
