import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useLocation } from "wouter";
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
import { Building2, Check, Loader2 } from "lucide-react";

const formSchema = z.object({
  companyName: z.string().min(2, "企業名は必須です"),
  companyEmail: z.string().email("有効なメールアドレスを入力してください"),
  companyWebsite: z.string().url("有効なURLを入力してください").optional().or(z.literal("")),
  companyLogo: z.string().optional().or(z.literal("")),
  offeringType: z.string().min(1, "種別を選択してください"),
  title: z.string().min(3, "タイトルは3文字以上で入力してください"),
  description: z.string().min(20, "説明は20文字以上で入力してください"),
  location: z.string().optional().or(z.literal("")),
  isRemote: z.boolean().default(false),
  careerFields: z.array(z.string()).min(1, "少なくとも1つのキャリア分野を選択してください"),
  requirements: z.string().optional().or(z.literal("")),
  applicationUrl: z.string().url("有効なURLを入力してください").optional().or(z.literal("")),
  subscriptionTier: z.string().min(1, "プランを選択してください"),
  expiresAt: z.string().optional().or(z.literal("")),
});

type FormData = z.infer<typeof formSchema>;

const CAREER_FIELDS = [
  "tech", "finance", "startup", "creative", "leadership", "social",
  "engineering", "healthcare", "law", "education", "media", "consulting"
];

const CAREER_FIELD_LABELS: Record<string, string> = {
  tech: "テクノロジー",
  finance: "ファイナンス",
  startup: "スタートアップ",
  creative: "クリエイティブ",
  leadership: "リーダーシップ",
  social: "ソーシャル",
  engineering: "エンジニアリング",
  healthcare: "ヘルスケア",
  law: "法律",
  education: "教育",
  media: "メディア",
  consulting: "コンサルティング",
};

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
      toast({ title: "登録完了", description: "企業情報が登録されました。" });
      navigate("/");
    },
    onError: (err: Error) => {
      toast({ title: "エラー", description: err.message, variant: "destructive" });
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
    <div className="p-6">
      <div className="max-w-3xl mx-auto">
        <div className="mb-8">
          <h1 className="font-serif text-2xl font-bold" data-testid="text-page-title">企業の機会を登録する</h1>
          <p className="text-sm text-muted-foreground mt-1">インターンシップ、コース、プログラムをキャリア探索者に公開しましょう</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          {[
            { tier: "monthly", name: "月額プラン", price: "¥4,900", period: "/月", features: ["スタンダード掲載", "AIマッチング推薦", "分析ダッシュボード"] },
            { tier: "annual", name: "年額プラン", price: "¥39,900", period: "/年", features: ["優先掲載", "AIマッチング推薦", "高度な分析", "注目枠への掲載", "32%お得"] },
          ].map((plan) => (
            <Card
              key={plan.tier}
              className={`p-5 cursor-pointer transition-all ${form.watch("subscriptionTier") === plan.tier ? "ring-2 ring-primary" : ""}`}
              onClick={() => form.setValue("subscriptionTier", plan.tier, { shouldValidate: true })}
              data-testid={`card-plan-${plan.tier}`}
            >
              <h3 className="font-semibold mb-1" data-testid={`text-plan-name-${plan.tier}`}>{plan.name}</h3>
              <div className="mb-3">
                <span className="text-2xl font-bold" data-testid={`text-plan-price-${plan.tier}`}>{plan.price}</span>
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
              AIがあなたの機会を、興味がマッチするユーザーにおすすめします
            </p>
          </Card>
        </div>

        <Card className="p-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit((data) => mutation.mutate(data))} className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField control={form.control} name="companyName" render={({ field }) => (
                  <FormItem>
                    <FormLabel>企業名</FormLabel>
                    <FormControl><Input {...field} data-testid="input-company-name" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="companyEmail" render={({ field }) => (
                  <FormItem>
                    <FormLabel>メールアドレス</FormLabel>
                    <FormControl><Input type="email" {...field} data-testid="input-company-email" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField control={form.control} name="companyWebsite" render={({ field }) => (
                  <FormItem>
                    <FormLabel>ウェブサイト（任意）</FormLabel>
                    <FormControl><Input {...field} placeholder="https://" data-testid="input-company-website" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="offeringType" render={({ field }) => (
                  <FormItem>
                    <FormLabel>種別</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-offering-type">
                          <SelectValue placeholder="種別を選択" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="internship">インターンシップ</SelectItem>
                        <SelectItem value="course">コース</SelectItem>
                        <SelectItem value="program">プログラム</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>

              <FormField control={form.control} name="title" render={({ field }) => (
                <FormItem>
                  <FormLabel>タイトル</FormLabel>
                  <FormControl><Input {...field} placeholder="例: ソフトウェアエンジニアインターン" data-testid="input-title" /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />

              <FormField control={form.control} name="description" render={({ field }) => (
                <FormItem>
                  <FormLabel>説明</FormLabel>
                  <FormControl><Textarea {...field} rows={4} placeholder="機会の詳細を入力してください..." data-testid="input-description" /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField control={form.control} name="location" render={({ field }) => (
                  <FormItem>
                    <FormLabel>勤務地（任意）</FormLabel>
                    <FormControl><Input {...field} placeholder="都市名、国名" data-testid="input-location" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="isRemote" render={({ field }) => (
                  <FormItem className="flex items-center gap-3 pt-8">
                    <FormControl>
                      <Switch checked={field.value} onCheckedChange={field.onChange} data-testid="switch-remote" />
                    </FormControl>
                    <FormLabel className="!mt-0">リモートワーク対応</FormLabel>
                  </FormItem>
                )} />
              </div>

              <FormField control={form.control} name="careerFields" render={() => (
                <FormItem>
                  <FormLabel>キャリア分野</FormLabel>
                  <div className="flex flex-wrap gap-2">
                    {CAREER_FIELDS.map((field) => (
                      <Badge
                        key={field}
                        variant={selectedFields.includes(field) ? "default" : "outline"}
                        className="cursor-pointer toggle-elevate"
                        onClick={() => toggleField(field)}
                        data-testid={`badge-field-${field}`}
                      >
                        {CAREER_FIELD_LABELS[field] || field}
                      </Badge>
                    ))}
                  </div>
                  <FormMessage />
                </FormItem>
              )} />

              <FormField control={form.control} name="applicationUrl" render={({ field }) => (
                <FormItem>
                  <FormLabel>応募URL（任意）</FormLabel>
                  <FormControl><Input {...field} placeholder="https://..." data-testid="input-application-url" /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />

              <FormField control={form.control} name="requirements" render={({ field }) => (
                <FormItem>
                  <FormLabel>応募要件（任意）</FormLabel>
                  <FormControl><Textarea {...field} rows={3} placeholder="必要なスキル、資格など..." data-testid="input-requirements" /></FormControl>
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
                  <><Loader2 className="w-4 h-4 mr-2 animate-spin" />登録中...</>
                ) : (
                  "登録する"
                )}
              </Button>
            </form>
          </Form>
        </Card>
      </div>
    </div>
  );
}
