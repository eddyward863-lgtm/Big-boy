import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ImageUploadField } from "./ImageUploadField";
import { Loader2, Send, IdCard } from "lucide-react";
import type { SubmitStudentVerification } from "@shared/schema";

const DEPARTMENTS = [
  "Computer Science",
  "Mathematics",
  "Physics",
  "Chemistry",
  "Biology",
  "Biochemistry",
  "Microbiology",
  "Statistics",
  "Economics",
  "Accounting",
  "Business Administration",
  "Banking and Finance",
  "Mass Communication",
  "Political Science",
  "Sociology",
  "Psychology",
  "History",
  "English",
  "Philosophy",
  "Religious Studies",
  "Law",
  "Medicine",
  "Nursing",
  "Pharmacy",
  "Engineering",
  "Education",
  "Agriculture",
  "Other",
];

const LEVELS = [
  "100 Level",
  "200 Level",
  "300 Level",
  "400 Level",
  "500 Level",
  "600 Level (Medicine)",
  "Postgraduate",
];

const verificationFormSchema = z.object({
  studentIdNumber: z.string().min(1, "Student ID number is required").max(50),
  department: z.string().min(1, "Please select your department"),
  level: z.string().min(1, "Please select your level"),
  frontImageUrl: z.string().min(1, "Front image of student ID is required"),
  backImageUrl: z.string().optional(),
  selfieUrl: z.string().min(1, "Selfie image is required"),
});

type VerificationFormData = z.infer<typeof verificationFormSchema>;

interface VerificationFormProps {
  onSubmit: (data: SubmitStudentVerification) => void;
  isSubmitting: boolean;
}

export function VerificationForm({ onSubmit, isSubmitting }: VerificationFormProps) {
  const form = useForm<VerificationFormData>({
    resolver: zodResolver(verificationFormSchema),
    defaultValues: {
      studentIdNumber: "",
      department: "",
      level: "",
      frontImageUrl: "",
      backImageUrl: "",
      selfieUrl: "",
    },
  });

  const handleSubmit = (data: VerificationFormData) => {
    onSubmit(data);
  };

  return (
    <Card data-testid="card-verification-form">
      <CardHeader>
        <CardTitle className="flex items-center gap-2" data-testid="text-form-title">
          <IdCard className="h-5 w-5 text-primary" />
          Student ID Verification
        </CardTitle>
        <CardDescription data-testid="text-form-description">
          Please provide your student information and upload clear photos of your student ID.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="studentIdNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Student ID Number</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="e.g., EKSU/2023/12345"
                      {...field}
                      data-testid="input-student-id-number"
                    />
                  </FormControl>
                  <FormDescription>
                    Enter your official EKSU matriculation/student ID number
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="department"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Department</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-department">
                          <SelectValue placeholder="Select department" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {DEPARTMENTS.map((dept) => (
                          <SelectItem key={dept} value={dept}>
                            {dept}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="level"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Level</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-level">
                          <SelectValue placeholder="Select level" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {LEVELS.map((level) => (
                          <SelectItem key={level} value={level}>
                            {level}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="space-y-4">
              <h3 className="text-sm font-medium">Upload Documents</h3>

              <FormField
                control={form.control}
                name="frontImageUrl"
                render={({ field }) => (
                  <FormItem>
                    <ImageUploadField
                      label="Front of Student ID"
                      description="Upload a clear photo of the front of your student ID card"
                      value={field.value}
                      onChange={field.onChange}
                      required
                      testId="front-image"
                    />
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="backImageUrl"
                render={({ field }) => (
                  <FormItem>
                    <ImageUploadField
                      label="Back of Student ID (Optional)"
                      description="Upload a photo of the back if it contains additional information"
                      value={field.value}
                      onChange={field.onChange}
                      testId="back-image"
                    />
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="selfieUrl"
                render={({ field }) => (
                  <FormItem>
                    <ImageUploadField
                      label="Selfie with Student ID"
                      description="Take a selfie while holding your student ID next to your face"
                      value={field.value}
                      onChange={field.onChange}
                      required
                      testId="selfie-image"
                    />
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="pt-4">
              <Button
                type="submit"
                className="w-full"
                disabled={isSubmitting}
                data-testid="button-submit-verification"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <Send className="mr-2 h-4 w-4" />
                    Submit Verification Request
                  </>
                )}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
