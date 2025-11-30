import { useState, useEffect, useCallback, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { 
  Mail, 
  Lock, 
  User, 
  Phone, 
  Store, 
  ShoppingCart, 
  Gift, 
  Check, 
  AtSign, 
  Loader2, 
  X, 
  CheckCircle2, 
  Eye, 
  EyeOff 
} from "lucide-react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { signUpSchema, type SignUpFormData } from "./schemas";
import { PasswordStrengthIndicator } from "./PasswordStrengthIndicator";
import type { UsernameStatus } from "./types";

interface RegisterFormProps {
  defaultRole: "buyer" | "seller";
  defaultReferralCode: string;
  open: boolean;
  onSuccess: (email: string) => void;
}

export function RegisterForm({ 
  defaultRole, 
  defaultReferralCode, 
  open, 
  onSuccess 
}: RegisterFormProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const { toast } = useToast();

  const form = useForm<SignUpFormData>({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      email: "",
      password: "",
      confirmPassword: "",
      firstName: "",
      lastName: "",
      username: "",
      phoneNumber: "",
      role: defaultRole,
      referralCode: defaultReferralCode,
    },
  });

  const [usernameStatus, setUsernameStatus] = useState<UsernameStatus>("idle");
  const [usernameMessage, setUsernameMessage] = useState<string>("");
  const usernameCheckTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const checkUsernameAvailability = useCallback(async (username: string) => {
    if (usernameCheckTimeoutRef.current) {
      clearTimeout(usernameCheckTimeoutRef.current);
    }
    
    if (!username || username.length < 3) {
      setUsernameStatus("idle");
      setUsernameMessage("");
      return;
    }
    
    if (username.length > 30) {
      setUsernameStatus("invalid");
      setUsernameMessage("Username must be at most 30 characters");
      return;
    }
    
    if (!/^[a-zA-Z0-9_]+$/.test(username)) {
      setUsernameStatus("invalid");
      setUsernameMessage("Only letters, numbers, and underscores allowed");
      return;
    }
    
    setUsernameStatus("checking");
    setUsernameMessage("Checking availability...");
    
    usernameCheckTimeoutRef.current = setTimeout(async () => {
      try {
        const response = await fetch(`/api/auth/check-username/${encodeURIComponent(username.toLowerCase())}`);
        const data = await response.json();
        
        if (response.ok) {
          if (data.available) {
            setUsernameStatus("available");
            setUsernameMessage("Username is available");
          } else {
            setUsernameStatus("taken");
            setUsernameMessage(data.message || "Username is already taken");
          }
        } else {
          setUsernameStatus("invalid");
          setUsernameMessage(data.message || "Error checking username");
        }
      } catch (error) {
        setUsernameStatus("idle");
        setUsernameMessage("");
        console.error("Error checking username:", error);
      }
    }, 500);
  }, []);
  
  useEffect(() => {
    return () => {
      if (usernameCheckTimeoutRef.current) {
        clearTimeout(usernameCheckTimeoutRef.current);
      }
    };
  }, []);
  
  useEffect(() => {
    if (open && defaultRole) {
      form.setValue("role", defaultRole);
    }
  }, [open, defaultRole, form]);

  useEffect(() => {
    if (open && defaultReferralCode) {
      form.setValue("referralCode", defaultReferralCode);
    }
  }, [open, defaultReferralCode, form]);

  const signUpMutation = useMutation({
    mutationFn: async (data: SignUpFormData) => {
      const response = await apiRequest("POST", "/api/auth/register", data);
      return response.json();
    },
    onSuccess: (_, variables) => {
      toast({
        title: "Account created!",
        description: "Check your email for the verification code.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      onSuccess(variables.email);
      form.reset();
    },
    onError: (error: any) => {
      toast({
        title: "Sign up failed",
        description: error.message || "Unable to create account. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: SignUpFormData) => {
    signUpMutation.mutate(data);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <FormField
            control={form.control}
            name="firstName"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-sm">First Name</FormLabel>
                <FormControl>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      placeholder="John"
                      className="pl-10"
                      data-testid="input-signup-firstname"
                      {...field}
                    />
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="lastName"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-sm">Last Name</FormLabel>
                <FormControl>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      placeholder="Doe"
                      className="pl-10"
                      data-testid="input-signup-lastname"
                      {...field}
                    />
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-sm">Email</FormLabel>
              <FormControl>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    type="email"
                    placeholder="you@eksu.edu.ng"
                    className="pl-10"
                    data-testid="input-signup-email"
                    {...field}
                  />
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="username"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-sm">Username</FormLabel>
              <FormControl>
                <div className="relative">
                  <AtSign className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="johndoe123"
                    className={`pl-10 pr-10 ${
                      usernameStatus === "available" 
                        ? "border-green-500 focus-visible:ring-green-500" 
                        : usernameStatus === "taken" || usernameStatus === "invalid"
                        ? "border-red-500 focus-visible:ring-red-500"
                        : ""
                    }`}
                    data-testid="input-signup-username"
                    {...field}
                    onChange={(e) => {
                      field.onChange(e);
                      checkUsernameAvailability(e.target.value);
                    }}
                  />
                  <div className="absolute right-3 top-1/2 -translate-y-1/2">
                    {usernameStatus === "checking" && (
                      <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" data-testid="icon-username-checking" />
                    )}
                    {usernameStatus === "available" && (
                      <CheckCircle2 className="h-4 w-4 text-green-500" data-testid="icon-username-available" />
                    )}
                    {(usernameStatus === "taken" || usernameStatus === "invalid") && (
                      <X className="h-4 w-4 text-red-500" data-testid="icon-username-taken" />
                    )}
                  </div>
                </div>
              </FormControl>
              {usernameMessage && usernameStatus !== "idle" && (
                <p className={`text-xs mt-1 ${
                  usernameStatus === "available" 
                    ? "text-green-600 dark:text-green-400" 
                    : usernameStatus === "checking"
                    ? "text-muted-foreground"
                    : "text-red-600 dark:text-red-400"
                }`} data-testid="text-username-status">
                  {usernameMessage}
                </p>
              )}
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="phoneNumber"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-sm">Phone <span className="text-muted-foreground font-normal">(Optional)</span></FormLabel>
              <FormControl>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    type="tel"
                    placeholder="+234 XXX XXX XXXX"
                    className="pl-10"
                    data-testid="input-signup-phone"
                    {...field}
                  />
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="role"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-sm font-medium">Role</FormLabel>
              <FormControl>
                <RadioGroup
                  onValueChange={field.onChange}
                  value={field.value}
                  className="flex flex-wrap gap-2"
                >
                  <div className="flex-1 min-w-[100px]">
                    <RadioGroupItem
                      value="buyer"
                      id="role-buyer"
                      className="peer sr-only"
                      data-testid="radio-role-buyer"
                    />
                    <label
                      htmlFor="role-buyer"
                      className="flex items-center gap-2 rounded-md border-2 border-muted bg-popover px-3 py-2 cursor-pointer transition-all peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/5 [&:has([data-state=checked])]:border-primary [&:has([data-state=checked])]:bg-primary/5"
                    >
                      <ShoppingCart className="h-4 w-4 text-blue-600 dark:text-blue-400 shrink-0" />
                      <span className="text-sm font-medium">Buyer</span>
                      {field.value === "buyer" && (
                        <Check className="h-3 w-3 text-primary ml-auto" />
                      )}
                    </label>
                  </div>
                  <div className="flex-1 min-w-[100px]">
                    <RadioGroupItem
                      value="seller"
                      id="role-seller"
                      className="peer sr-only"
                      data-testid="radio-role-seller"
                    />
                    <label
                      htmlFor="role-seller"
                      className="flex items-center gap-2 rounded-md border-2 border-muted bg-popover px-3 py-2 cursor-pointer transition-all peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/5 [&:has([data-state=checked])]:border-primary [&:has([data-state=checked])]:bg-primary/5"
                    >
                      <Store className="h-4 w-4 text-green-600 dark:text-green-400 shrink-0" />
                      <span className="text-sm font-medium">Seller</span>
                      {field.value === "seller" && (
                        <Check className="h-3 w-3 text-primary ml-auto" />
                      )}
                    </label>
                  </div>
                </RadioGroup>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-sm">Password</FormLabel>
              <FormControl>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    type={showPassword ? "text" : "password"}
                    placeholder="Strong password required"
                    className="pl-10 pr-10"
                    data-testid="input-signup-password"
                    {...field}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                    data-testid="button-toggle-signup-password"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </FormControl>
              <PasswordStrengthIndicator password={field.value} />
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="confirmPassword"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-sm">Confirm Password</FormLabel>
              <FormControl>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Re-enter your password"
                    className="pl-10 pr-10"
                    data-testid="input-signup-confirm-password"
                    {...field}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                    data-testid="button-toggle-confirm-password"
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="referralCode"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-sm">
                Referral Code <span className="text-muted-foreground font-normal">(Optional)</span>
              </FormLabel>
              <FormControl>
                <div className="relative">
                  <Gift className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Friend's code for bonus"
                    className="pl-10"
                    data-testid="input-signup-referral-code"
                    {...field}
                  />
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button
          type="submit"
          className="w-full"
          disabled={signUpMutation.isPending}
          data-testid="button-signup-submit"
        >
          {signUpMutation.isPending ? "Creating account..." : "Create Account"}
        </Button>
      </form>
    </Form>
  );
}
