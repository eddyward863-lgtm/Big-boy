import { Loader2, Users, ShoppingCart, Store } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import type { User } from "@shared/schema";

interface RoleSwitcherProps {
  currentUser: User | null | undefined;
  isPending: boolean;
  onRoleChange: (role: "buyer" | "seller") => void;
}

export function RoleSwitcher({ currentUser, isPending, onRoleChange }: RoleSwitcherProps) {
  const roles = [
    { role: "buyer" as const, icon: ShoppingCart, label: "Buyer", desc: "Shop products" },
    { role: "seller" as const, icon: Store, label: "Seller", desc: "Sell products" },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4 }}
    >
      <Card className="mt-6 border-2 border-primary/10 bg-gradient-to-br from-primary/5 via-transparent to-transparent">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Users className="h-5 w-5 text-primary" />
            Switch Your Role
          </CardTitle>
          <CardDescription>
            Choose how you want to use EKSU Marketplace
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-3" data-testid="role-switch-group">
            {roles.map((item) => (
              <Button
                key={item.role}
                variant={currentUser?.role === item.role ? "default" : "outline"}
                onClick={() => onRoleChange(item.role)}
                disabled={isPending || currentUser?.role === "admin"}
                className="flex flex-col gap-1.5 h-auto py-4"
                data-testid={`button-role-${item.role}`}
              >
                <item.icon className="h-5 w-5" />
                <span className="font-semibold text-sm">{item.label}</span>
                <span className="text-[10px] opacity-80">{item.desc}</span>
                {isPending && currentUser?.role !== item.role && (
                  <Loader2 className="h-3 w-3 animate-spin" />
                )}
              </Button>
            ))}
          </div>
          
          {currentUser?.role === "admin" && (
            <p className="text-sm text-muted-foreground mt-3 text-center">
              Admin accounts cannot change their role.
            </p>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
