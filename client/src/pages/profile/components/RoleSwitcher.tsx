import { Loader2, Users, ShoppingCart, Store, AlertTriangle, Info } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { motion } from "framer-motion";
import type { User } from "@shared/schema";

const MAX_ROLE_CHANGES = 3;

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

  const roleChangeCount = currentUser?.roleChangeCount ?? 0;
  const remainingChanges = Math.max(0, MAX_ROLE_CHANGES - roleChangeCount);
  const isAtLimit = remainingChanges === 0;
  const isAdmin = currentUser?.role === "admin";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4 }}
    >
      <Card className="mt-6 border-2 border-primary/10 bg-gradient-to-br from-primary/5 via-transparent to-transparent">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <CardTitle className="flex items-center gap-2 text-base">
              <Users className="h-5 w-5 text-primary" />
              Switch Your Role
            </CardTitle>
            <Tooltip>
              <TooltipTrigger asChild>
                <Badge 
                  variant={isAtLimit ? "destructive" : "secondary"} 
                  className="text-xs cursor-help flex items-center gap-1"
                  data-testid="badge-role-changes-remaining"
                >
                  {isAtLimit ? (
                    <AlertTriangle className="h-3 w-3" />
                  ) : (
                    <Info className="h-3 w-3" />
                  )}
                  {remainingChanges} change{remainingChanges !== 1 ? "s" : ""} remaining
                </Badge>
              </TooltipTrigger>
              <TooltipContent side="top" className="max-w-[250px]">
                <p className="text-sm">
                  {isAtLimit 
                    ? "You have used all your role changes. Contact support if you need to change your role." 
                    : `You can change your role ${remainingChanges} more time${remainingChanges !== 1 ? "s" : ""}. Role changes are limited to prevent abuse.`
                  }
                </p>
              </TooltipContent>
            </Tooltip>
          </div>
          <CardDescription>
            Choose how you want to use EKSU Marketplace
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-3" data-testid="role-switch-group">
            {roles.map((item) => {
              const isCurrentRole = currentUser?.role === item.role;
              const isDisabled = isPending || isAdmin || (isAtLimit && !isCurrentRole);
              
              return (
                <Tooltip key={item.role}>
                  <TooltipTrigger asChild>
                    <div className="w-full">
                      <Button
                        variant={isCurrentRole ? "default" : "outline"}
                        onClick={() => onRoleChange(item.role)}
                        disabled={isDisabled}
                        className="flex flex-col gap-1.5 h-auto py-4 w-full"
                        data-testid={`button-role-${item.role}`}
                      >
                        <item.icon className="h-5 w-5" />
                        <span className="font-semibold text-sm">{item.label}</span>
                        <span className="text-[10px] opacity-80">{item.desc}</span>
                        {isPending && !isCurrentRole && (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        )}
                      </Button>
                    </div>
                  </TooltipTrigger>
                  {isAtLimit && !isCurrentRole && (
                    <TooltipContent side="bottom">
                      <p className="text-sm">You have reached the maximum number of role changes</p>
                    </TooltipContent>
                  )}
                </Tooltip>
              );
            })}
          </div>
          
          {isAdmin && (
            <p className="text-sm text-muted-foreground mt-3 text-center" data-testid="text-admin-role-message">
              Admin accounts cannot change their role.
            </p>
          )}
          
          {isAtLimit && !isAdmin && (
            <p className="text-sm text-destructive mt-3 text-center flex items-center justify-center gap-1.5" data-testid="text-role-limit-reached">
              <AlertTriangle className="h-4 w-4" />
              You have reached the maximum number of role changes ({MAX_ROLE_CHANGES}). Please contact support if you need assistance.
            </p>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
