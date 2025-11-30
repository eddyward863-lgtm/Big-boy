import { Button } from "@/components/ui/button";
import { MessageCircle, Phone } from "lucide-react";
import type { StoreConfig } from "../types";
import { formatPhoneForWhatsApp } from "../utils";

interface StoreHeaderProps {
  storeConfig: StoreConfig;
}

export function StoreHeader({ storeConfig }: StoreHeaderProps) {
  return (
    <header 
      className="border-b py-4 px-4"
      style={{ backgroundColor: storeConfig.primaryColor + "10" }}
    >
      <div className="max-w-5xl mx-auto flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          {storeConfig.logoUrl ? (
            <img 
              src={storeConfig.logoUrl} 
              alt={storeConfig.siteName} 
              className="h-10 w-10 rounded-md object-cover"
              data-testid="img-store-logo"
            />
          ) : (
            <div 
              className="h-10 w-10 rounded-md flex items-center justify-center text-white font-bold"
              style={{ backgroundColor: storeConfig.primaryColor }}
            >
              {storeConfig.siteName.charAt(0).toUpperCase()}
            </div>
          )}
          <div>
            <h1 className="font-bold text-lg" data-testid="text-store-name">
              {storeConfig.siteName}
            </h1>
            {storeConfig.siteDescription && (
              <p className="text-xs text-muted-foreground line-clamp-1">
                {storeConfig.siteDescription}
              </p>
            )}
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          {storeConfig.whatsappNumber && (
            <a 
              href={`https://wa.me/${formatPhoneForWhatsApp(storeConfig.whatsappNumber)}`}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="link-whatsapp"
            >
              <Button variant="outline" size="icon">
                <MessageCircle className="h-4 w-4" />
              </Button>
            </a>
          )}
          {storeConfig.contactPhone && (
            <a href={`tel:${storeConfig.contactPhone}`} data-testid="link-phone">
              <Button variant="outline" size="icon">
                <Phone className="h-4 w-4" />
              </Button>
            </a>
          )}
        </div>
      </div>
    </header>
  );
}
