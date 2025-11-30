import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { QUICK_SERVICES } from "../constants";

export function QuickServices() {
  return (
    <div className="mb-8">
      <h2 className="text-lg font-semibold mb-4">Quick Services</h2>
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
        {QUICK_SERVICES.map((service) => {
          const Icon = service.icon;
          return (
            <Link key={service.href} href={service.href}>
              <Card 
                className="hover-elevate cursor-pointer transition-all"
                data-testid={`card-quick-${service.label.toLowerCase().replace(/\s+/g, '-')}`}
              >
                <CardContent className="flex flex-col items-center justify-center p-4 gap-2">
                  <div className={`p-3 rounded-full ${service.bgColor}`}>
                    <Icon className={`h-6 w-6 ${service.color}`} />
                  </div>
                  <span className="text-xs text-center font-medium">{service.label}</span>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
