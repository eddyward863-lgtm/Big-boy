import { IdCard, ArrowLeft } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { useStudentVerification } from "./hooks";
import {
  VerificationStatus,
  VerificationForm,
  BenefitsSection,
  LoadingSkeleton,
} from "./components";

export default function StudentVerificationPage() {
  const {
    verification,
    isLoading,
    submitVerification,
    isSubmitting,
  } = useStudentVerification();

  const hasExistingVerification = verification && verification.status;

  return (
    <div className="container mx-auto max-w-2xl px-4 py-6 pb-24">
      <div className="mb-6">
        <Link href="/settings">
          <Button 
            variant="ghost" 
            size="sm" 
            className="mb-2 -ml-2"
            data-testid="button-back-to-settings"
          >
            <ArrowLeft className="h-4 w-4 mr-1" />
            Back to Settings
          </Button>
        </Link>
        <div className="flex items-center gap-2 mb-1">
          <IdCard className="h-6 w-6 text-primary" />
          <h1 className="text-2xl font-bold" data-testid="text-page-title">
            Student ID Verification
          </h1>
        </div>
        <p className="text-muted-foreground" data-testid="text-page-description">
          Verify your EKSU student status to unlock exclusive features and build trust
        </p>
      </div>

      {isLoading ? (
        <LoadingSkeleton />
      ) : (
        <div className="space-y-6">
          {hasExistingVerification ? (
            <>
              <VerificationStatus verification={verification} />
              
              {verification.status === "rejected" && (
                <VerificationForm
                  onSubmit={submitVerification}
                  isSubmitting={isSubmitting}
                />
              )}
            </>
          ) : (
            <VerificationForm
              onSubmit={submitVerification}
              isSubmitting={isSubmitting}
            />
          )}

          <BenefitsSection />
        </div>
      )}
    </div>
  );
}
