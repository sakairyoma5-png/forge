import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";
import { ArrowLeft, Building2, Check, Loader2 } from "lucide-react";

const formSchema = z.object({
  companyName: z.string().min(2, "Company name is required"),
  companyEmail: z.string().email("Valid email required"),
  companyWebsite: z.string().url("Valid URL required").optional().or(z.literal("")),
  companyLogo: z.string().optional().or(z.literal("")),
  offeringType: z.string().min(1, "Select a type"),
  title: z.string().min(3, "Title must be at least 3 characters"),
  description: z.string().min(20, "Description must be at least 20 characters"),
  location: z.string().optional().or(z.literal("")),
  isRemote: z.boolean().default(false),
  careerFields: z.array(z.string()).min(1, "Select at least one career field"),
  requirements: z.string().optional().or(z.literal("")),
  applicationUrl: z.string().url("Valid URL required").optional().or(z.literal("")),
  subscriptionTier: z.string().min(1, "Select a subscription"),
  expiresAt: z.string().optional().or(z.literal("")),
});

type FormData = z.infer<typeof formSchema>;

const CAREER_FIELDS = [
  "tech", "finance", "startup", "creative", "leadership", "social",
  "engineering", "healthcare", "law", "education", "media", "consulting"
];

export default function CompanyRegister() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [selectedFields, setSelectedFields] = useState<string[]>([]);

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      companyName: "",
      companyEmail: "",
      companyWebsite: "",
      companyLogo: "",
      offeringType: "",
      title: "",
      description: "",
      location: "",
      isRemote: false,
      careerFields: [],
      requirements: "",
      applicationUrl: "",
      subscriptionTier: "",
      expiresAt: "",
    },
  });

  const mutation = useMutation({
    mutationFn: async (data: FormData) => {
      const payload = {
        ...data,
        companyWebsite: data.companyWebsite || null,
        companyLogo: data.companyLogo || null,
        location: data.location || null,
        requirements: data.requirements || null,
        applicationUrl: data.applicationUrl || null,
        expiresAt: data.expiresAt ? new Date(data.expiresAt).toISOString() : null,
      };
      const res = await apiRequest("POST", "/api/offerings", payload);
      return res.json();
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Your offering has been registered." });
      navigate("/");
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  const toggleField = (field: string) => {
    const newFields = selectedFields.includes(field)
      ? selectedFields.filter(f => f !== field)
      : [...selectedFields, field];
    setSelectedFields(newFields);
    form.setValue("careerFields", newFields, { shouldValidate: true });
  };

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-3xl mx-auto px-6">
        <div className="flex items-center gap-4 mb-8 flex-wrap">
          <Link href="/">
            <Button variant="ghost" size="icon" data-testid="button-back">
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </Link>
          <div>
            <h1 className="font-serif text-2xl font-bold">Register Your Opportunity</h1>
            <p className="text-sm text-muted-foreground">List internships, courses, or programs for career seekers</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {[
            { tier: "monthly", price: "$49", period: "/month", features: ["Standard listing", "AI-matched recommendations", "Analytics dashboard"] },
            { tier: "annual", price: "$399", period: "/year", features: ["Priority listing", "AI-matched recommendations", "Advanced analytics", "Featured placement", "Save 32%"] },
          ].map((plan) => (
            <Card
              key={plan.tier}
              className={`p-5 cursor-pointer transition-all ${form.watch("subscriptionTier") === plan.tier ? "ring-2 ring-primary" : ""}`}
              onClick={() => form.setValue("subscriptionTier", plan.tier, { shouldValidate: true })}
              data-testid={`card-plan-${plan.tier}`}
            >
              <h3 className="font-semibold capitalize mb-1">{plan.tier}</h3>
              <div className="mb-3">
                <span className="text-2xl font-bold">{plan.price}</span>
                <span className="text-sm text-muted-foreground">{plan.period}</span>
              </div>
              <ul className="space-y-1.5">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Check className="w-3 h-3 text-primary flex-shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>
            </Card>
          ))}
          <Card className="p-5 flex flex-col justify-center text-center">
            <Building2 className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">
              AI recommends your offerings to users whose interests align with your career fields
            </p>
          </Card>
        </div>

        <Card className="p-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit((data) => mutation.mutate(data))} className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField control={form.control} name="companyName" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Company Name</FormLabel>
                    <FormControl><Input {...field} data-testid="input-company-name" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="companyEmail" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl><Input type="email" {...field} data-testid="input-company-email" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField control={form.control} name="companyWebsite" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Website (optional)</FormLabel>
                    <FormControl><Input {...field} placeholder="https://" data-testid="input-company-website" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="offeringType" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Offering Type</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-offering-type">
                          <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="internship">Internship</SelectItem>
                        <SelectItem value="course">Course</SelectItem>
                        <SelectItem value="program">Program</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>

              <FormField control={form.control} name="title" render={({ field }) => (
                <FormItem>
                  <FormLabel>Offering Title</FormLabel>
                  <FormControl><Input {...field} placeholder="e.g., Software Engineering Internship" data-testid="input-title" /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />

              <FormField control={form.control} name="description" render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl><Textarea {...field} rows={4} placeholder="Describe the opportunity..." data-testid="input-description" /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField control={form.control} name="location" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Location (optional)</FormLabel>
                    <FormControl><Input {...field} placeholder="City, Country" data-testid="input-location" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="isRemote" render={({ field }) => (
                  <FormItem className="flex items-center gap-3 pt-8">
                    <FormControl>
                      <Switch checked={field.value} onCheckedChange={field.onChange} data-testid="switch-remote" />
                    </FormControl>
                    <FormLabel className="!mt-0">Remote friendly</FormLabel>
                  </FormItem>
                )} />
              </div>

              <FormField control={form.control} name="careerFields" render={() => (
                <FormItem>
                  <FormLabel>Career Fields</FormLabel>
                  <div className="flex flex-wrap gap-2">
                    {CAREER_FIELDS.map((field) => (
                      <Badge
                        key={field}
                        variant={selectedFields.includes(field) ? "default" : "outline"}
                        className="cursor-pointer capitalize toggle-elevate"
                        onClick={() => toggleField(field)}
                        data-testid={`badge-field-${field}`}
                      >
                        {field}
                      </Badge>
                    ))}
                  </div>
                  <FormMessage />
                </FormItem>
              )} />

              <FormField control={form.control} name="applicationUrl" render={({ field }) => (
                <FormItem>
                  <FormLabel>Application URL (optional)</FormLabel>
                  <FormControl><Input {...field} placeholder="https://..." data-testid="input-application-url" /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />

              <FormField control={form.control} name="requirements" render={({ field }) => (
                <FormItem>
                  <FormLabel>Requirements (optional)</FormLabel>
                  <FormControl><Textarea {...field} rows={3} placeholder="Skills, qualifications..." data-testid="input-requirements" /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />

              <FormField control={form.control} name="subscriptionTier" render={() => (
                <FormItem>
                  <FormMessage />
                </FormItem>
              )} />

              <Button type="submit" disabled={mutation.isPending} className="w-full" data-testid="button-submit">
                {mutation.isPending ? (
                  <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Registering...</>
                ) : (
                  "Register Offering"
                )}
              </Button>
            </form>
          </Form>
        </Card>
      </div>
    </div>
  );
}
