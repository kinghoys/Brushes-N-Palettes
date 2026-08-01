'use client';

import { useState, useRef, useEffect, Suspense } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { 
  FiSliders, FiUpload, FiMaximize, FiMove, FiRotateCcw,
  FiArrowLeft, FiArrowRight, FiArrowUp, FiArrowDown, 
  FiShoppingCart, FiCreditCard, FiTrash2, FiInfo, FiCheckCircle
} from 'react-icons/fi';
import { productService } from '@/src/supabase/services/productService';
import { useCart } from '@/context/CartContext';

// Room template data
const roomTemplates = [
  {
    id: 1,
    name: 'Modern Living Room',
    image: '/images/rooms/living-room.jpg',
    artPosition: { top: '38%', left: '50%', width: '40%' }
  },
  {
    id: 2,
    name: 'Cozy Bedroom',
    image: '/images/rooms/bedroom.jpg',
    artPosition: { top: '40%', left: '50%', width: '35%' }
  },
  {
    id: 3,
    name: 'Home Office',
    image: '/images/rooms/office.jpg',
    artPosition: { top: '35%', left: '52%', width: '38%' }
  },
  {
    id: 4,
    name: 'Elegant Dining Room',
    image: '/images/rooms/dining.jpg',
    artPosition: { top: '40%', left: '50%', width: '36%' }
  }
];

// Frame options for artwork
const frameOptions = [
  {
    id: 'none',
    name: 'No Frame (Gallery Wrap)',
    borderWidth: 0,
    borderColor: 'transparent',
    padding: 0,
    shadowClass: 'shadow-lg'
  },
  {
    id: 'thin-black',
    name: 'Modern Black Wood',
    borderWidth: 12,
    borderColor: '#111111',
    padding: 2,
    shadowClass: 'shadow-2xl'
  },
  {
    id: 'modern-white',
    name: 'Gallery Matte White',
    borderWidth: 16,
    borderColor: '#fcfcfc',
    padding: 3,
    shadowClass: 'shadow-2xl'
  },
  {
    id: 'classic-gold',
    name: 'Gilded Antique Gold',
    borderWidth: 20,
    borderColor: '#cfac43',
    padding: 4,
    shadowClass: 'shadow-2xl'
  },
  {
    id: 'wood-brown',
    name: 'Natural Walnut',
    borderWidth: 18,
    borderColor: '#5c3a21',
    padding: 3,
    shadowClass: 'shadow-2xl'
  }
];

// Fallback artworks list while database is loading
const fallbackArtworks = [
  {
    id: 'fallback-1',
    title: 'Abstract Harmony',
    image: '/images/collections/collection-1.png',
    price: 1200,
    category: 'Abstract',
    stock: 1,
    description: 'A study in colors and textures, bringing raw visual energy into modern spaces.'
  },
  {
    id: 'fallback-2',
    title: 'Coastal Dreams',
    image: '/images/collections/collection-2.png',
    price: 850,
    category: 'Landscape',
    stock: 1,
    description: 'Tranquil seaside views rendered in soft, ethereal watercolors.'
  },
  {
    id: 'fallback-3',
    title: 'Urban Escape',
    image: '/images/collections/collection-3.png',
    price: 950,
    category: 'Urban',
    stock: 1,
    description: 'Expressive palette knife strokes capturing city skylines.'
  }
];

interface VisualizerArtwork {
  id: string;
  title: string;
  image: string;
  price: number;
  category: string;
  stock: number;
  description: string;
}

function VisualizeArtContent() {
  const { addItem, openCart } = useCart();
  const searchParams = useSearchParams();
  const artworkId = searchParams.get('artwork');
  
  // State
  const [selectedRoom, setSelectedRoom] = useState(roomTemplates[0]);
  const [artworksList, setArtworksList] = useState<VisualizerArtwork[]>(fallbackArtworks);
  const [selectedArtwork, setSelectedArtwork] = useState<VisualizerArtwork>(fallbackArtworks[0]);
  const [artSize, setArtSize] = useState(100); // Scale percentage
  const [selectedFrame, setSelectedFrame] = useState(frameOptions[0]);
  const [artPosition, setArtPosition] = useState({ x: 0, y: 0 }); // drag offset
  
  // Custom uploaded room image
  const [uploadedRoomUrl, setUploadedRoomUrl] = useState<string | null>(null);
  const [isUsingUploadedRoom, setIsUsingUploadedRoom] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Drag states
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [initialDragPos, setInitialDragPos] = useState({ x: 0, y: 0 });

  const [currentTab, setCurrentTab] = useState<'room' | 'artwork' | 'frame' | 'adjust'>('room');
  const [loading, setLoading] = useState(true);

  // Ref for visualizer container
  const visualizationRef = useRef<HTMLDivElement>(null);

  // Fetch real artworks from database
  useEffect(() => {
    async function fetchDatabaseArtworks() {
      try {
        const dbProducts = await productService.getProducts();
        if (dbProducts && dbProducts.length > 0) {
          const formatted: VisualizerArtwork[] = dbProducts.map(item => ({
            id: item.id,
            title: item.title,
            image: item.images[0] || '/images/collections/placeholder.png',
            price: Number(item.price),
            category: item.catalogs?.name || 'Painting',
            stock: item.stock,
            description: item.description || ''
          }));
          setArtworksList(formatted);
          
          let selected = formatted[0];
          if (artworkId) {
            const match = formatted.find(item => item.id === artworkId);
            if (match) {
              selected = match;
              setCurrentTab('adjust'); // Direct to positioning controls
            }
          }
          setSelectedArtwork(selected);
        }
      } catch (err) {
        console.error('Error fetching database products for visualizer:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchDatabaseArtworks();
  }, [artworkId]);

  // Keyboard arrow key listener for precise nudges
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't nudge if the user is typing in forms
      if (
        document.activeElement?.tagName === 'INPUT' ||
        document.activeElement?.tagName === 'TEXTAREA'
      ) {
        return;
      }

      const nudgeAmount = e.shiftKey ? 10 : 2;

      switch (e.key) {
        case 'ArrowUp':
          e.preventDefault();
          setArtPosition(pos => ({ ...pos, y: pos.y - nudgeAmount }));
          break;
        case 'ArrowDown':
          e.preventDefault();
          setArtPosition(pos => ({ ...pos, y: pos.y + nudgeAmount }));
          break;
        case 'ArrowLeft':
          e.preventDefault();
          setArtPosition(pos => ({ ...pos, x: pos.x - nudgeAmount }));
          break;
        case 'ArrowRight':
          e.preventDefault();
          setArtPosition(pos => ({ ...pos, x: pos.x + nudgeAmount }));
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Handle pointer down (mouse or touch drag)
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    const el = e.currentTarget;
    el.setPointerCapture(e.pointerId);
    
    setIsDragging(true);
    setDragStart({ x: e.clientX, y: e.clientY });
    setInitialDragPos({ x: artPosition.x, y: artPosition.y });
  };

  // Handle pointer move
  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    const dx = e.clientX - dragStart.x;
    const dy = e.clientY - dragStart.y;
    setArtPosition({
      x: initialDragPos.x + dx,
      y: initialDragPos.y + dy
    });
  };

  // Handle pointer up
  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isDragging) {
      e.currentTarget.releasePointerCapture(e.pointerId);
      setIsDragging(false);
    }
  };

  // Nudge adjustment buttons
  const handleNudge = (direction: 'up' | 'down' | 'left' | 'right', amount = 8) => {
    switch (direction) {
      case 'up':
        setArtPosition(prev => ({ ...prev, y: prev.y - amount }));
        break;
      case 'down':
        setArtPosition(prev => ({ ...prev, y: prev.y + amount }));
        break;
      case 'left':
        setArtPosition(prev => ({ ...prev, x: prev.x - amount }));
        break;
      case 'right':
        setArtPosition(prev => ({ ...prev, x: prev.x + amount }));
        break;
    }
  };

  // Room Image Upload Handler
  const handleRoomUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setUploadedRoomUrl(event.target.result as string);
          setIsUsingUploadedRoom(true);
          setArtPosition({ x: 0, y: 0 }); // Center artwork on upload
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Trigger file click
  const triggerFileSelect = () => {
    fileInputRef.current?.click();
  };

  // Reset visualizer position
  const handleReset = () => {
    setArtPosition({ x: 0, y: 0 });
    setArtSize(100);
    setSelectedFrame(frameOptions[0]);
  };

  // Add selected artwork to cart
  const handleAddToCart = () => {
    addItem({
      id: selectedArtwork.id,
      title: selectedArtwork.title,
      price: selectedArtwork.price,
      image: selectedArtwork.image
    });
    openCart();
  };

  return (
    <main className="min-h-screen bg-slate-50 pt-24 pb-16">
      <div className="container-custom">
        
        {/* Page Header */}
        <div className="text-center mb-12">
          <span className="text-accent font-serif tracking-widest text-sm uppercase block mb-2">Interactive Preview Studio</span>
          <h1 className="text-4xl md:text-5xl font-serif font-semibold text-primary mb-4">
            Visualize Art in Your Space
          </h1>
          <p className="text-gray-600 max-w-2xl mx-auto text-base">
            Find the perfect placement. Drag the artwork around the room, adjust frames, change sizes, or upload a photo of your own wall to preview.
          </p>
        </div>

        {/* Studio Panel Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Controls Sidebar (4 columns) */}
          <div className="lg:col-span-4 bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden sticky top-28">
            
            {/* Control Tabs */}
            <div className="flex bg-slate-50 border-b border-slate-100 p-1.5">
              {(['room', 'artwork', 'frame', 'adjust'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setCurrentTab(tab)}
                  className={`flex-grow py-2.5 text-xs font-semibold rounded-xl capitalize transition-all ${
                    currentTab === tab 
                      ? 'bg-white text-accent shadow-sm' 
                      : 'text-gray-500 hover:text-primary'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            <div className="p-6">
              
              {/* Tab 1: Room Selection */}
              {currentTab === 'room' && (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-sm font-semibold text-primary mb-3">Choose a Preset Room</h3>
                    <div className="grid grid-cols-2 gap-3">
                      {roomTemplates.map((room) => (
                        <button
                          key={room.id}
                          onClick={() => {
                            setSelectedRoom(room);
                            setIsUsingUploadedRoom(false);
                            setArtPosition({ x: 0, y: 0 });
                          }}
                          className={`group relative overflow-hidden rounded-xl border text-left transition-all ${
                            !isUsingUploadedRoom && selectedRoom.id === room.id
                              ? 'border-accent ring-2 ring-accent/20'
                              : 'border-slate-200 hover:border-accent/40'
                          }`}
                        >
                          <div className="h-20 w-full relative bg-slate-100">
                            <Image
                              src={room.image}
                              alt={room.name}
                              fill
                              sizes="120px"
                              className="object-cover"
                            />
                          </div>
                          <div className="p-2 text-xs font-medium text-primary">
                            {room.name}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="border-t border-slate-100 pt-6">
                    <h3 className="text-sm font-semibold text-primary mb-2">Upload Your Own Room Photo</h3>
                    <p className="text-xs text-gray-500 mb-4">
                      Snap a straight-on photo of your wall and upload it to preview paintings in your actual home!
                    </p>
                    
                    <input 
                      type="file"
                      ref={fileInputRef}
                      onChange={handleRoomUpload}
                      accept="image/*"
                      className="hidden"
                    />

                    {uploadedRoomUrl ? (
                      <div className="space-y-2">
                        <button
                          onClick={() => setIsUsingUploadedRoom(true)}
                          className={`w-full py-2.5 px-4 rounded-xl text-xs font-semibold flex items-center justify-center border transition-all ${
                            isUsingUploadedRoom 
                              ? 'border-accent bg-accent/5 text-accent font-bold' 
                              : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          Switch to Uploaded Room
                        </button>
                        <button
                          onClick={triggerFileSelect}
                          className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition-all"
                        >
                          Upload Different Photo
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={triggerFileSelect}
                        className="w-full py-2.5 border border-dashed border-slate-300 hover:border-accent text-slate-600 rounded-xl text-xs font-semibold flex items-center justify-center transition-all group"
                      >
                        <FiUpload className="mr-2 text-slate-400 group-hover:text-accent transition-colors" /> Upload Room Image
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Tab 2: Artwork Selection */}
              {currentTab === 'artwork' && (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-sm font-semibold text-primary mb-3">Select Painting</h3>
                    <div className="grid grid-cols-4 gap-2.5 max-h-48 overflow-y-auto pr-1">
                      {artworksList.map((artwork) => (
                        <button
                          key={artwork.id}
                          onClick={() => setSelectedArtwork(artwork)}
                          className={`relative aspect-square rounded-lg overflow-hidden border transition-all ${
                            selectedArtwork.id === artwork.id
                              ? 'border-accent ring-2 ring-accent/20'
                              : 'border-slate-200 hover:opacity-90'
                          }`}
                        >
                          <img
                            src={artwork.image}
                            alt={artwork.title}
                            className="object-cover w-full h-full"
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Artwork details & checkout actions */}
                  <div className="border-t border-slate-100 pt-6">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <span className="text-[10px] uppercase font-bold tracking-widest text-accent">
                          {selectedArtwork.category}
                        </span>
                        <h4 className="font-serif font-bold text-lg text-primary">
                          {selectedArtwork.title}
                        </h4>
                      </div>
                      <div className="text-right">
                        <span className="font-sans font-bold text-lg text-accent">
                          ₹{selectedArtwork.price.toLocaleString()}
                        </span>
                      </div>
                    </div>
                    
                    <p className="text-xs text-gray-600 line-clamp-2 mb-4 leading-relaxed">
                      {selectedArtwork.description}
                    </p>

                    <div className="space-y-2">
                      {selectedArtwork.stock > 0 ? (
                        <>
                          <button
                            onClick={handleAddToCart}
                            className="w-full py-2.5 bg-accent hover:bg-accent/95 text-white rounded-xl font-semibold text-sm flex items-center justify-center shadow-md hover:shadow-lg transition-all"
                          >
                            <FiShoppingCart className="mr-2" /> Add to Cart
                          </button>
                          <Link
                            href="/checkout"
                            onClick={() => {
                              addItem({
                                id: selectedArtwork.id,
                                title: selectedArtwork.title,
                                price: selectedArtwork.price,
                                image: selectedArtwork.image
                              });
                            }}
                            className="w-full py-2.5 border border-primary hover:bg-primary hover:text-white text-primary rounded-xl font-semibold text-sm flex items-center justify-center transition-all"
                          >
                            <FiCreditCard className="mr-2" /> Instantly Buy
                          </Link>
                        </>
                      ) : (
                        <div className="text-center py-2 bg-red-50 text-red-600 rounded-lg text-xs font-semibold">
                          Sold Out (Commission Available)
                        </div>
                      )}
                      <Link
                        href={`/gallery/${selectedArtwork.id}`}
                        className="w-full py-2 text-center text-xs font-medium text-slate-500 hover:text-accent underline block"
                      >
                        View Full Painting Details
                      </Link>
                    </div>
                  </div>
                </div>
              )}

              {/* Tab 3: Frame Style Selection */}
              {currentTab === 'frame' && (
                <div className="space-y-4">
                  <h3 className="text-sm font-semibold text-primary mb-3">Select Frame Style</h3>
                  <div className="space-y-2.5">
                    {frameOptions.map((frame) => (
                      <button
                        key={frame.id}
                        onClick={() => setSelectedFrame(frame)}
                        className={`w-full flex items-center p-3 border rounded-xl transition-all text-left ${
                          selectedFrame.id === frame.id
                            ? 'border-accent bg-accent/5 ring-1 ring-accent/20'
                            : 'border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <div 
                          className="w-10 h-10 mr-4 rounded flex-shrink-0 flex items-center justify-center bg-slate-100 overflow-hidden"
                          style={{
                            border: frame.borderWidth > 0 ? `4px solid ${frame.borderColor}` : '1px dashed #cbd5e1',
                            padding: '1px'
                          }}
                        >
                          <div className="w-full h-full bg-slate-300"></div>
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-primary">{frame.name}</p>
                          <p className="text-[10px] text-gray-500">
                            {frame.id === 'none' ? 'Clean canvas edges' : `Adds decorative depth border`}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Tab 4: Size & Position Adjustment */}
              {currentTab === 'adjust' && (
                <div className="space-y-6">
                  {/* Scale Size */}
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <h3 className="text-sm font-semibold text-primary">Artwork Scale</h3>
                      <span className="text-xs font-semibold text-accent">{artSize}%</span>
                    </div>
                    <input
                      type="range"
                      min={40}
                      max={180}
                      value={artSize}
                      onChange={(e) => setArtSize(parseInt(e.target.value))}
                      className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-accent"
                    />
                    <div className="flex justify-between text-[10px] text-gray-400 mt-1">
                      <span>Smaller</span>
                      <span>Larger</span>
                    </div>
                  </div>

                  {/* Nudge Controls */}
                  <div className="border-t border-slate-100 pt-6">
                    <h3 className="text-sm font-semibold text-primary mb-3">Fine Positioning</h3>
                    <p className="text-xs text-gray-500 mb-4">
                      Drag directly on the image, or use keyboard arrow keys, or click below for precision nudges.
                    </p>

                    <div className="flex justify-center">
                      <div className="grid grid-cols-3 gap-2 max-w-[150px] w-full">
                        <div></div>
                        <button
                          onClick={() => handleNudge('up')}
                          className="p-2 border border-slate-200 rounded-lg hover:bg-slate-50 flex items-center justify-center text-primary"
                        >
                          <FiArrowUp size={16} />
                        </button>
                        <div></div>

                        <button
                          onClick={() => handleNudge('left')}
                          className="p-2 border border-slate-200 rounded-lg hover:bg-slate-50 flex items-center justify-center text-primary"
                        >
                          <FiArrowLeft size={16} />
                        </button>
                        <button
                          onClick={handleReset}
                          className="p-1 border border-slate-200 rounded-lg hover:bg-slate-50 flex items-center justify-center text-[10px] font-semibold text-accent"
                          title="Reset layout"
                        >
                          Reset
                        </button>
                        <button
                          onClick={() => handleNudge('right')}
                          className="p-2 border border-slate-200 rounded-lg hover:bg-slate-50 flex items-center justify-center text-primary"
                        >
                          <FiArrowRight size={16} />
                        </button>

                        <div></div>
                        <button
                          onClick={() => handleNudge('down')}
                          className="p-2 border border-slate-200 rounded-lg hover:bg-slate-50 flex items-center justify-center text-primary"
                        >
                          <FiArrowDown size={16} />
                        </button>
                        <div></div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

            </div>
          </div>

          {/* Visualization Studio (8 columns) */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* Visualizer Frame */}
            <div className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm">
              <div 
                ref={visualizationRef} 
                className="relative rounded-2xl overflow-hidden aspect-video bg-slate-900 shadow-inner select-none"
              >
                
                {/* Background Room */}
                {isUsingUploadedRoom && uploadedRoomUrl ? (
                  <img
                    src={uploadedRoomUrl}
                    alt="Custom Room Photo"
                    className="w-full h-full object-cover select-none pointer-events-none"
                    draggable="false"
                  />
                ) : (
                  <img
                    src={selectedRoom.image}
                    alt={selectedRoom.name}
                    className="w-full h-full object-cover select-none pointer-events-none"
                    draggable="false"
                  />
                )}
                
                {/* Drag Handle Label Overlay */}
                <div className="absolute top-4 left-4 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-full text-white text-[10px] font-semibold flex items-center pointer-events-none z-30">
                  <FiMove className="mr-1.5 animate-pulse" /> Drag painting or use arrow keys to nudge
                </div>

                {/* Artwork Position Wrapper */}
                <div
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerCancel={handlePointerUp}
                  className={`absolute transform -translate-x-1/2 -translate-y-1/2 z-20 ${
                    isDragging ? 'cursor-grabbing' : 'cursor-grab'
                  } ${isDragging ? '' : 'transition-all duration-300'}`}
                  style={{
                    top: isUsingUploadedRoom 
                      ? `calc(50% + ${artPosition.y}px)` 
                      : `calc(${selectedRoom.artPosition.top} + ${artPosition.y}px)`,
                    left: isUsingUploadedRoom 
                      ? `calc(50% + ${artPosition.x}px)` 
                      : `calc(${selectedRoom.artPosition.left} + ${artPosition.x}px)`,
                    width: isUsingUploadedRoom 
                      ? `calc(30% * ${artSize / 100})` 
                      : `calc(${selectedRoom.artPosition.width} * ${artSize / 100})`,
                    touchAction: 'none'
                  }}
                >
                  
                  {/* Actual framed artwork */}
                  <div
                    className={`relative w-full overflow-hidden ${selectedFrame.shadowClass}`}
                    style={{
                      border: selectedFrame.borderWidth > 0 
                        ? `calc(${selectedFrame.borderWidth}px * ${artSize / 100} * 0.7) solid ${selectedFrame.borderColor}` 
                        : 'none',
                      padding: `calc(${selectedFrame.padding}px * ${artSize / 100} * 0.7)`,
                      backgroundColor: selectedFrame.borderColor === '#ffffff' ? '#fafafa' : '#111111',
                      transition: 'box-shadow 0.3s ease'
                    }}
                  >
                    <img
                      src={selectedArtwork.image}
                      alt={selectedArtwork.title}
                      className="w-full h-auto block select-none"
                      draggable="false"
                    />
                  </div>
                </div>

              </div>

              {/* Status details bar */}
              <div className="mt-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 sm:gap-0 border-t border-slate-50 pt-4 px-2">
                <div>
                  <h3 className="font-serif font-bold text-primary text-base">
                    {isUsingUploadedRoom ? 'Your Custom Wall Space' : selectedRoom.name}
                  </h3>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Featuring <strong className="text-accent">{selectedArtwork.title}</strong> ({selectedFrame.name})
                  </p>
                </div>
                
                <div className="flex gap-2 w-full sm:w-auto">
                  <button 
                    onClick={handleReset}
                    className="p-2 border border-slate-200 hover:border-slate-300 rounded-xl text-gray-500 transition-colors flex items-center justify-center"
                    title="Reset Placement"
                  >
                    <FiRotateCcw size={16} />
                  </button>
                  <button
                    onClick={() => {
                      alert('Sharing link copied to clipboard!');
                    }}
                    className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold rounded-xl text-xs transition-colors"
                  >
                    Share Design
                  </button>
                  {selectedArtwork.stock > 0 && (
                    <button
                      onClick={handleAddToCart}
                      className="px-4 py-2 bg-accent hover:bg-accent/95 text-white font-semibold rounded-xl text-xs transition-colors flex items-center gap-1 shadow-sm"
                    >
                      <FiShoppingCart size={13} /> Buy Painting
                    </button>
                  )}
                </div>
              </div>

            </div>

            {/* Instruction Card */}
            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm grid md:grid-cols-3 gap-6">
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-accent/10 text-accent font-serif font-bold flex items-center justify-center flex-shrink-0 text-sm">
                  1
                </div>
                <div>
                  <h4 className="font-serif font-bold text-primary text-sm mb-1">Upload or Choose Room</h4>
                  <p className="text-xs text-gray-500 leading-relaxed">
                    Select one of our beautiful pre-designed rooms or snap a photo of your own room to visualize.
                  </p>
                </div>
              </div>
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-accent/10 text-accent font-serif font-bold flex items-center justify-center flex-shrink-0 text-sm">
                  2
                </div>
                <div>
                  <h4 className="font-serif font-bold text-primary text-sm mb-1">Select Painting & Frame</h4>
                  <p className="text-xs text-gray-500 leading-relaxed">
                    Browse the database catalog, pick your favorite artwork, and try various frame styles.
                  </p>
                </div>
              </div>
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-accent/10 text-accent font-serif font-bold flex items-center justify-center flex-shrink-0 text-sm">
                  3
                </div>
                <div>
                  <h4 className="font-serif font-bold text-primary text-sm mb-1">Drag & Scale to Fit</h4>
                  <p className="text-xs text-gray-500 leading-relaxed">
                    Drag the canvas smoothly on the wall, use the scale slider, or press your keyboard arrow keys to nudge.
                  </p>
                </div>
              </div>
            </div>

          </div>

        </div>

      </div>
    </main>
  );
}

export default function VisualizeArtPage() {
  return (
    <Suspense fallback={
      <div className="pt-20 min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-accent">Loading Visualization Studio...</div>
      </div>
    }>
      <VisualizeArtContent />
    </Suspense>
  );
}
