import { notFound } from "next/navigation";
import Image from "next/image";
import prisma from "@/lib/prisma";
import { getWatermarkedUrl } from "@/lib/cloudinary";
import { BedDouble, Bath, Square, MapPin, Tag, Calendar, User } from "lucide-react";
import { WhatsAppLeadModal } from "@/components/property/whatsapp-lead-modal";
import { ImageCarousel } from "@/components/property/image-carousel";
import { formatAreaUnit, formatCategory } from "@/lib/utils";
import { siteConfig } from "@/config/site";

import type { Metadata } from "next";

interface PropertyPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PropertyPageProps): Promise<Metadata> {
  const { id } = await params;
  const property = await prisma.property.findUnique({
    where: { id },
    select: { title: true, description: true, images: true, city: true, sector: true },
  });

  if (!property) return { title: "Property Not Found" };

  const locationStr = property.sector ? `Sector ${property.sector}, ${property.city}` : property.city;
  const description = property.description 
    ? (property.description.substring(0, 155) + "...") 
    : `View this premium property located in ${locationStr} at Imperial Home Real Estate.`;
  const mainImage = property.images.length > 0 ? getWatermarkedUrl(property.images[0]) : `${siteConfig.url}/logo.png`;
    
  return {
    title: `${property.title} | ${locationStr}`,
    description,
    alternates: {
      canonical: `${siteConfig.url}/properties/${id}`,
    },
    openGraph: {
      title: property.title,
      description,
      url: `${siteConfig.url}/properties/${id}`,
      images: [{ url: mainImage, alt: property.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: property.title,
      description,
      images: [mainImage],
    },
  };
}

export default async function PropertyPage({ params }: PropertyPageProps) {
  // In Next.js 15+, params is a Promise
  const resolvedParams = await params;
  const { id } = resolvedParams;

  // Fetch the property, including the assigned/created staff member details
  const property = await prisma.property.findUnique({
    where: { id },
    include: {
      assignedTo: {
        select: { name: true, phone: true, email: true, image: true },
      },
      createdBy: {
        select: { name: true, phone: true, email: true, image: true },
      },
    },
  });

  if (!property || !property.isActive) {
    notFound();
  }

  // Format price
  const formattedPrice = new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency: "PKR",
    maximumFractionDigits: 0,
  }).format(property.price);

  // Determine the primary staff member for this property (assignedTo takes precedence over createdBy)
  const staff = property.assignedTo || property.createdBy;

  const propertySchema = {
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    "name": property.title,
    "description": property.description || `Luxury property for ${property.type.toLowerCase()} in ${property.sector ? 'Sector ' + property.sector + ', ' : ''}${property.city}`,
    "url": `${siteConfig.url}/properties/${property.id}`,
    "image": property.images.map(img => getWatermarkedUrl(img)),
    "offers": {
      "@type": "Offer",
      "price": property.price,
      "priceCurrency": "PKR",
      "availability": property.status === "AVAILABLE" ? "https://schema.org/InStock" : "https://schema.org/SoldOut",
      "validFrom": property.createdAt.toISOString()
    },
    "address": {
      "@type": "PostalAddress",
      "addressLocality": property.sector ? `Sector ${property.sector}` : "Islamabad",
      "addressRegion": "Islamabad Capital Territory",
      "addressCountry": "PK"
    },
    ...(property.bedrooms ? { "numberOfBedrooms": property.bedrooms } : {}),
    ...(property.bathrooms ? { "numberOfBathroomsTotal": property.bathrooms } : {}),
    ...(property.area ? {
      "floorSize": {
        "@type": "QuantitativeValue",
        "value": property.area,
        "unitText": property.areaUnit
      }
    } : {})
  };

  return (
    <main className="min-h-screen pb-20">
      {/* Schema.org Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(propertySchema) }}
      />
      {/* Compact Hero Banner */}
      <section className="relative h-[220px] sm:h-[260px] w-full bg-neutral-100 overflow-hidden border-b border-neutral-200">
        {property.images.length > 0 && (
          <Image
            src={getWatermarkedUrl(property.images[0])}
            alt={property.title}
            fill
            className="object-cover opacity-15"
            priority
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-white via-white/80 to-transparent" />
        <div className="relative z-10 h-full flex flex-col justify-end mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-8">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="inline-flex items-center rounded-full bg-primary-600 px-3 py-1 text-xs font-bold text-white uppercase tracking-wider">
              For {property.type}
            </span>
            <span className="inline-flex items-center rounded-full bg-neutral-200/50 backdrop-blur-sm border border-neutral-300 px-3 py-1 text-xs font-semibold text-primary-900 uppercase tracking-wider">
              {formatCategory(property.category)}
            </span>
            {property.status !== "AVAILABLE" && (
              <span className="inline-flex items-center rounded-full bg-red-600 px-3 py-1 text-xs font-bold text-white uppercase tracking-wider">
                {property.status}
              </span>
            )}
          </div>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-primary-900 tracking-tight line-clamp-2">
            {property.title}
          </h1>
          <div className="mt-2 flex items-center gap-1.5 text-primary-600">
            <MapPin className="h-4 w-4 shrink-0" />
            <p className="text-sm font-medium">
              {[property.subsector, property.sector ? `Sector ${property.sector}` : null, property.phase, property.society, property.city].filter(Boolean).join(", ") || property.address}
            </p>
          </div>
        </div>
      </section>

      {/* Content Layout */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mt-8">
        <div className="flex flex-col lg:flex-row gap-8">
          
          {/* Main Details (Left Column) */}
          <div className="flex-1 space-y-6">

            {/* Image Carousel */}
            {property.images.length > 0 && (
              <div className="overflow-hidden rounded-2xl shadow-sm border border-neutral-200">
                <ImageCarousel images={property.images} alt={property.title} showArrows />
              </div>
            )}

            {/* Price & Quick Specs Card */}
            <div className="bg-white rounded-2xl shadow-sm border border-neutral-200 p-6 sm:p-8">
              <div className="text-3xl sm:text-4xl font-bold text-primary-700 mb-8">
                {formattedPrice}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 py-6 border-y border-neutral-100">
                {property.bedrooms !== null && (
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2 text-neutral-500 mb-1">
                      <BedDouble className="h-5 w-5" />
                      <span className="text-sm font-medium uppercase tracking-wider">Bedrooms</span>
                    </div>
                    <span className="text-2xl font-bold text-neutral-900">{property.bedrooms}</span>
                  </div>
                )}
                
                {property.bathrooms !== null && (
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2 text-neutral-500 mb-1">
                      <Bath className="h-5 w-5" />
                      <span className="text-sm font-medium uppercase tracking-wider">Bathrooms</span>
                    </div>
                    <span className="text-2xl font-bold text-neutral-900">{property.bathrooms}</span>
                  </div>
                )}

                {property.area !== null && (
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2 text-neutral-500 mb-1">
                      <Square className="h-5 w-5" />
                      <span className="text-sm font-medium uppercase tracking-wider">Area</span>
                    </div>
                    <span className="text-2xl font-bold text-neutral-900">
                      {property.area} <span className="text-base font-normal text-neutral-500">{formatAreaUnit(property.areaUnit)}</span>
                    </span>
                  </div>
                )}

                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-2 text-neutral-500 mb-1">
                    <Calendar className="h-5 w-5" />
                    <span className="text-sm font-medium uppercase tracking-wider">Listed On</span>
                  </div>
                  <span className="text-lg font-semibold text-neutral-900">
                    {new Date(property.createdAt).toLocaleDateString('en-PK', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </span>
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="bg-white rounded-2xl shadow-sm border border-neutral-200 p-6 sm:p-8">
              <h2 className="text-2xl font-bold text-neutral-900 mb-6 flex items-center gap-2">
                <Tag className="h-6 w-6 text-primary-600" />
                Property Description
              </h2>
              <div className="prose prose-neutral max-w-none text-neutral-600 leading-relaxed whitespace-pre-wrap">
                {property.description || "No description provided for this property."}
              </div>
            </div>


          </div>

          {/* Sidebar (Right Column) */}
          <aside className="w-full lg:w-96 shrink-0">
            <div className="sticky top-24 space-y-6">
              
              {/* Agent / WhatsApp Lead Card */}
              <div className="bg-white rounded-2xl shadow-lg border border-primary-100 p-6 overflow-hidden relative">
                {/* Decorative background shape */}
                <div className="absolute top-0 right-0 -mr-8 -mt-8 w-32 h-32 rounded-full bg-primary-50 opacity-50 pointer-events-none" />
                
                <h3 className="text-lg font-bold text-neutral-900 mb-6">Contact Agent</h3>
                
                <div className="flex items-center gap-4 mb-8">
                  <div className="h-14 w-14 rounded-full bg-primary-100 flex items-center justify-center shrink-0 border-2 border-white shadow-sm overflow-hidden relative">
                    {staff.image ? (
                      <Image 
                        src={staff.image} 
                        alt={staff.name || "Agent"} 
                        fill 
                        className="object-cover"
                      />
                    ) : (
                      <User className="h-6 w-6 text-primary-600" />
                    )}
                  </div>
                  <div>
                    <p className="font-semibold text-neutral-900 text-lg">
                      {staff.name}
                    </p>
                    <p className="text-sm text-neutral-500">
                      Imperial Home Real Estate
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  <WhatsAppLeadModal 
                    propertyId={property.id} 
                    propertyTitle={property.title}
                    staffPhone={staff.phone}
                  />
                </div>
                
                <p className="mt-6 text-xs text-center text-neutral-500 leading-relaxed">
                  By clicking Send Message, you agree to our Terms of Use and Privacy Policy. Your inquiry will be sent directly via WhatsApp.
                </p>
              </div>

            </div>
          </aside>

        </div>
      </section>
    </main>
  );
}
