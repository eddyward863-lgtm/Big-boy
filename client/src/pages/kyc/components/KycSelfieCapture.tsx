import { useRef } from "react";
import { Camera, Upload, Loader2 } from "lucide-react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { SELFIE_TIPS, MAX_SELFIE_SIZE_BYTES } from "../constants";
import { validateSelfieFile, readFileAsDataUrl } from "../utils";
import { useToast } from "@/hooks/use-toast";

interface KycSelfieCaptureProps {
  selfiePreview: string | null;
  onSelfieChange: (file: File | null, preview: string | null) => void;
  onSubmit: () => void;
  isPending: boolean;
  hasSelfie: boolean;
}

export function KycSelfieCapture({
  selfiePreview,
  onSelfieChange,
  onSubmit,
  isPending,
  hasSelfie,
}: KycSelfieCaptureProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const error = validateSelfieFile(file, MAX_SELFIE_SIZE_BYTES);
    if (error) {
      toast({
        title: "File too large",
        description: error,
        variant: "destructive",
      });
      return;
    }

    try {
      const preview = await readFileAsDataUrl(file);
      onSelfieChange(file, preview);
    } catch {
      toast({
        title: "Error reading file",
        description: "Could not read the selected file",
        variant: "destructive",
      });
    }
  };

  const handleClearSelfie = (e: React.MouseEvent) => {
    e.stopPropagation();
    onSelfieChange(null, null);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Camera className="h-5 w-5 text-primary" />
          <CardTitle>Take a Selfie</CardTitle>
        </div>
        <CardDescription>
          Take a clear photo of your face for comparison with your NIN photo
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Alert>
          <Camera className="h-4 w-4" />
          <AlertTitle>Selfie Tips</AlertTitle>
          <AlertDescription>
            <ul className="list-disc pl-4 mt-2 text-sm">
              {SELFIE_TIPS.map((tip) => (
                <li key={tip}>{tip}</li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>

        <div
          className="flex flex-col items-center justify-center border-2 border-dashed rounded-lg p-8 cursor-pointer"
          onClick={() => fileInputRef.current?.click()}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            capture="user"
            className="hidden"
            onChange={handleFileChange}
            data-testid="input-selfie"
          />

          {selfiePreview ? (
            <div className="relative">
              <img
                src={selfiePreview}
                alt="Selfie preview"
                className="max-w-[200px] rounded-lg"
                loading="lazy"
              />
              <Button
                size="sm"
                variant="secondary"
                className="absolute -top-2 -right-2"
                onClick={handleClearSelfie}
              >
                Change
              </Button>
            </div>
          ) : (
            <>
              <Upload className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-sm text-muted-foreground text-center">
                Click to take a selfie or upload a photo
              </p>
            </>
          )}
        </div>
      </CardContent>
      <CardFooter>
        <Button
          className="w-full"
          disabled={!hasSelfie || isPending}
          onClick={onSubmit}
          data-testid="button-submit-selfie"
        >
          {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
          Submit for Verification
        </Button>
      </CardFooter>
    </Card>
  );
}
