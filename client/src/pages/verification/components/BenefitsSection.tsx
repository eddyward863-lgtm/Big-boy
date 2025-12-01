import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Shield, 
  BadgeCheck, 
  Star, 
  ShoppingBag, 
  MessageCircle, 
  Percent 
} from "lucide-react";

const BENEFITS = [
  {
    icon: BadgeCheck,
    title: "Verified Student Badge",
    description: "Get a green verified badge on your profile that shows you're a real EKSU student.",
  },
  {
    icon: Shield,
    title: "Build Trust",
    description: "Buyers and sellers trust verified students more, leading to faster transactions.",
  },
  {
    icon: Star,
    title: "Priority Support",
    description: "Get priority customer support and faster response times.",
  },
  {
    icon: ShoppingBag,
    title: "Exclusive Access",
    description: "Access student-only deals and special marketplace features.",
  },
  {
    icon: MessageCircle,
    title: "Enhanced Messaging",
    description: "Verified students get more message visibility and trust indicators.",
  },
  {
    icon: Percent,
    title: "Special Discounts",
    description: "Enjoy exclusive discounts and promotional offers for verified students.",
  },
];

export function BenefitsSection() {
  return (
    <Card data-testid="card-benefits-section">
      <CardHeader>
        <CardTitle className="flex items-center gap-2" data-testid="text-benefits-title">
          <Star className="h-5 w-5 text-yellow-500" />
          Why Verify Your Student ID?
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid gap-4 sm:grid-cols-2">
          {BENEFITS.map((benefit, index) => (
            <div
              key={benefit.title}
              className="flex gap-3 p-3 rounded-lg bg-muted/50"
              data-testid={`card-benefit-${index}`}
            >
              <benefit.icon className="h-5 w-5 text-primary mt-0.5 shrink-0" />
              <div>
                <h4 className="font-medium text-sm" data-testid={`text-benefit-title-${index}`}>
                  {benefit.title}
                </h4>
                <p className="text-xs text-muted-foreground mt-0.5" data-testid={`text-benefit-description-${index}`}>
                  {benefit.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
