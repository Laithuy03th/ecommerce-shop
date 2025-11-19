"use client";

import * as React from "react";
import {
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "./ui/form";
import { Input } from "./ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "./ui/button";
import { Textarea } from "./ui/textarea";
import { ScrollArea } from "./ui/scroll-area";
import { Badge } from "./ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Separator } from "./ui/separator";
import { X, Search } from "lucide-react";

/* ---------------- utils ---------------- */
const cx = (...c: Array<string | false | undefined | null>) =>
  c.filter(Boolean).join(" ");
const PRODUCT_TYPES = ["Sách", "Báo", "CD", "DVD"] as const;
const CONDITIONS = ["Mới", "Đã qua sử dụng"] as const;

const isValidDDMMYYYY = (v: string) => {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(v);
  if (!m) return false;
  const [_, dd, mm, yyyy] = m;
  const d = Number(dd),
    mth = Number(mm),
    y = Number(yyyy);
  const dt = new Date(y, mth - 1, d);
  return (
    dt.getFullYear() === y &&
    dt.getMonth() === mth - 1 &&
    dt.getDate() === d
  );
};

const numberInputProps = (field: any) => ({
  ...field,
  type: "number",
  onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
    field.onChange(e.target.value === "" ? undefined : Number(e.target.value)),
});

/* ---------------- schemas (giống AddProduct) ---------------- */
const CommonSchema = z
  .object({
    barcode: z.string().regex(/^\d{13}$/, "Mã vạch phải gồm đúng 13 chữ số."),
    name: z.string().min(1, "Tên sản phẩm là bắt buộc."),
    basePrice: z
      .number({ invalid_type_error: "Giá gốc phải là số." })
      .positive(),
    currentPrice: z
      .number({ invalid_type_error: "Giá hiện tại phải là số." })
      .positive(),
    condition: z.enum(CONDITIONS, { required_error: "Hiện trạng là bắt buộc." }),
    color: z.string().min(1, "Màu sắc là bắt buộc."),
    length: z
      .number({ invalid_type_error: "Chiều dài phải là số." })
      .positive(),
    width: z
      .number({ invalid_type_error: "Chiều rộng phải là số." })
      .positive(),
    height: z
      .number({ invalid_type_error: "Chiều cao phải là số." })
      .positive(),
    weight: z
      .number({ invalid_type_error: "Trọng lượng phải là số." })
      .positive(),
    type: z.enum(PRODUCT_TYPES, {
      required_error: "Loại sản phẩm là bắt buộc.",
    }),
    shortDescription: z.string().min(1).max(200),
    description: z.string().min(1),
  })
  .refine(
    (d) =>
      d.currentPrice >= 0.3 * d.basePrice &&
      d.currentPrice <= 1.5 * d.basePrice,
    {
      message: "Giá hiện tại phải trong khoảng 30%–150% giá gốc.",
      path: ["currentPrice"],
    }
  );

const BookSchema = z.object({
  authors: z.array(z.string().min(1)).min(1, "Cần ít nhất 1 tác giả."),
  coverType: z.enum(["Bìa cứng", "Bìa giấy"]),
  publisher: z.string().min(1),
  publishDate: z.string().refine(isValidDDMMYYYY, "dd/mm/yyyy hợp lệ."),
  pages: z
    .number({ invalid_type_error: "Số trang phải là số." })
    .int()
    .positive(),
  language: z.string().min(1),
  genres: z.array(z.string().min(1)).min(1, "Chọn ít nhất 1 thể loại."),
});
const NewspaperSchema = z.object({
  editorInChief: z.string().min(1),
  publisher: z.string().min(1),
  publishDate: z.string().refine(isValidDDMMYYYY, "dd/mm/yyyy hợp lệ."),
  issueNumber: z
    .number({ invalid_type_error: "Số phát hành phải là số." })
    .int()
    .positive(),
  frequency: z.string().min(1),
  issn: z.string().min(1),
  language: z.string().min(1),
  categories: z.array(z.string().min(1)).min(1),
});
const CDTrackSchema = z.object({
  name: z.string().min(1),
  duration: z
    .number({ invalid_type_error: "Thời lượng là số." })
    .int()
    .positive(),
});
const CDSchema = z
  .object({
    collection: z.string().optional(),
    album: z.string().optional(),
    author: z.string().min(1),
    label: z.string().min(1),
    tracks: z.array(CDTrackSchema).min(1),
    genres: z.array(z.string().min(1)).min(1),
    publishDate: z.string().refine(isValidDDMMYYYY, "dd/mm/yyyy hợp lệ."),
  })
  .refine(
    (d) =>
      (d.collection ?? "").trim() !== "" || (d.album ?? "").trim() !== "",
    {
      message: "Cần *Bộ sưu tập* hoặc *Album* (ít nhất một).",
      path: ["collection"],
    }
  );
const DVDSchema = z.object({
  discType: z.string().min(1),
  director: z.string().min(1),
  durationMinutes: z
    .number({ invalid_type_error: "Thời lượng là số." })
    .int()
    .positive(),
  studio: z.string().min(1),
  language: z.string().min(1),
  subtitle: z.string().min(1),
  publishDate: z.string().refine(isValidDDMMYYYY, "dd/mm/yyyy hợp lệ."),
  genres: z.array(z.string().min(1)).min(1),
});

type ProductType = (typeof PRODUCT_TYPES)[number];
const DetailsSchemas: Record<ProductType, z.ZodTypeAny> = {
  Sách: BookSchema,
  Báo: NewspaperSchema,
  CD: CDSchema,
  DVD: DVDSchema,
};

/* ---------------- small components ---------------- */
function TagInput({
  value,
  onChange,
  placeholder,
}: {
  value: string[];
  onChange: (v: string[]) => void;
  placeholder?: string;
}) {
  const [draft, setDraft] = React.useState("");
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        {(value || []).map((t, i) => (
          <Badge key={i} variant="secondary" className="gap-1">
            {t}
            <button
              aria-label="remove"
              type="button"
              onClick={() => onChange(value.filter((_, idx) => idx !== i))}
            >
              <X className="h-3 w-3" />
            </button>
          </Badge>
        ))}
      </div>
      <Input
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        placeholder={placeholder ?? "Nhập và nhấn Enter"}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            const v = draft.trim();
            if (v) onChange([...(value || []), v]);
            setDraft("");
          }
        }}
      />
    </div>
  );
}

function TrackEditor({
  value,
  onChange,
}: {
  value: { name: string; duration: number }[];
  onChange: (v: { name: string; duration: number }[]) => void;
}) {
  const add = () => onChange([...(value || []), { name: "", duration: 0 }]);
  const update = (
    i: number,
    next: Partial<{ name: string; duration: number }>
  ) => {
    const arr = [...(value || [])];
    arr[i] = { ...arr[i], ...next } as any;
    onChange(arr);
  };
  const remove = (i: number) =>
    onChange((value || []).filter((_, idx) => idx !== i));
  return (
    <div className="space-y-3">
      {(value || []).map((t, i) => (
        <div key={i} className="grid grid-cols-12 gap-3">
          <div className="col-span-7">
            <Input
              placeholder={`Tên track #${i + 1}`}
              value={t.name}
              onChange={(e) => update(i, { name: e.target.value })}
            />
          </div>
          <div className="col-span-3">
            <Input
              type="number"
              placeholder="Thời lượng (s)"
              value={t.duration ?? ""}
              onChange={(e) =>
                update(i, {
                  duration:
                    e.target.value === ""
                      ? (undefined as any)
                      : Number(e.target.value),
                })
              }
            />
          </div>
          <div className="col-span-2">
            <Button
              type="button"
              variant="destructive"
              className="w-full cursor-pointer"
              onClick={() => remove(i)}
            >
              Xóa
            </Button>
          </div>
        </div>
      ))}
      <Button
        type="button"
        variant="secondary"
        className="cursor-pointer"
        onClick={add}
      >
        Thêm track
      </Button>
    </div>
  );
}

/* ---------------- main ---------------- */
type CommonValues = z.infer<typeof CommonSchema>;
type AnyDetails = z.infer<typeof BookSchema> &
  z.infer<typeof NewspaperSchema> &
  z.infer<typeof CDSchema> &
  z.infer<typeof DVDSchema>;

/** TODO: Thay bằng API thật của bạn */
async function demoFetchProductByBarcode(barcode: string): Promise<{
  common: CommonValues;
  details: AnyDetails;
}> {
  // DEMO data — bạn thay thế bằng fetch(`/api/products/${barcode}`)
  const common: CommonValues = {
    barcode,
    name: "DVD Mưa đỏ",
    basePrice: 120000,
    currentPrice: 135000,
    condition: "Mới",
    color: "Đỏ",
    length: 20,
    width: 20,
    height: 2.4,
    weight: 85,
    type: "DVD",
    shortDescription: "DVD lịch sử Việt Nam",
    description: "Mô tả đầy đủ về DVD Mưa đỏ...",
  } as any;

  const details: AnyDetails = {
    discType: "Blu-ray",
    director: "Đặng Thái Huyền",
    durationMinutes: 124,
    studio: "Điện ảnh Quân đội nhân dân",
    language: "Tiếng Việt",
    subtitle: "Tiếng Anh",
    publishDate: "22/08/2025",
    genres: ["Lịch sử", "Chiến tranh", "Chính kịch"],
  } as any;

  return new Promise((res) => setTimeout(() => res({ common, details }), 500));
}

const UpdateProduct = () => {
  const [step, setStep] = React.useState<1 | 2>(1);
  const [selectedType, setSelectedType] = React.useState<ProductType | null>(
    null
  );
  const [loadedSnapshot, setLoadedSnapshot] = React.useState<{
    common: CommonValues;
    details: AnyDetails;
  } | null>(null);
  const [lookupCode, setLookupCode] = React.useState("");

  /* step 1 */
  const form1 = useForm<CommonValues>({
    resolver: zodResolver(CommonSchema),
    mode: "onBlur",
  });

  const toStep2 = async () => {
    const ok = await form1.trigger();
    if (!ok) return;
    setSelectedType(form1.getValues("type"));
    setStep(2);
  };

  /* step 2 */
  const DetailSchema = selectedType ? DetailsSchemas[selectedType] : z.any();
  const form2 = useForm<any>({
    resolver: zodResolver(DetailSchema),
    mode: "onBlur",
  });

  const submitAll = async (details: any) => {
    const common = form1.getValues();
    const payload = { ...common, details };
    console.log("UPDATE PRODUCT payload:", payload);
    alert("Cập nhật sản phẩm thành công! (Xem console)");
    setLoadedSnapshot(null);
    form2.reset();
    form1.reset();
    setStep(1);
    setSelectedType(null);
  };

  const loadProduct = async () => {
    if (!lookupCode || !/^\d{13}$/.test(lookupCode)) {
      alert("Nhập MÃ VẠCH 13 số để tải sản phẩm.");
      return;
    }
    const { common, details } = await demoFetchProductByBarcode(lookupCode);

    // set form values
    form1.reset(common);
    setSelectedType(common.type);
    form2.reset(details as any);
    setLoadedSnapshot({ common, details });
    setStep(1);
  };

  const restoreLoaded = () => {
    if (!loadedSnapshot) return;
    form1.reset(loadedSnapshot.common);
    setSelectedType(loadedSnapshot.common.type);
    form2.reset(loadedSnapshot.details as any);
  };

  return (
    <SheetContent
      side="right"
      className="w-full sm:max-w-2xl p-0 overflow-hidden h-[100dvh]"
    >
      <div className="flex h-full min-h-0 flex-col">
        {/* Header sticky */}
        <div className="sticky top-0 z-30 px-6 pt-5 pb-4 border-b bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <SheetHeader className="mb-1">
            <SheetTitle>
              {step === 1
                ? "Cập nhật sản phẩm – Bước 1/2"
                : "Cập nhật sản phẩm – Bước 2/2"}
            </SheetTitle>
            <SheetDescription>
              {step === 1
                ? "Tải sản phẩm theo mã vạch và chỉnh sửa thông tin cơ bản."
                : `Chỉnh sửa thuộc tính riêng theo loại: ${selectedType}`}
            </SheetDescription>
          </SheetHeader>

          {/* Thanh tải sản phẩm */}
          <div className="mt-3 grid grid-cols-12 gap-2">
            <div className="col-span-8 md:col-span-9">
              <Input
                value={lookupCode}
                onChange={(e) => setLookupCode(e.target.value)}
                placeholder="Nhập mã vạch 13 số để tải dữ liệu…"
                className="h-10"
              />
            </div>
            <div className="col-span-4 md:col-span-3 flex gap-2">
              <Button
                type="button"
                className="w-full cursor-pointer"
                onClick={loadProduct}
              >
                <Search className="mr-2 h-4 w-4" />
                Tải sản phẩm
              </Button>
              {loadedSnapshot && (
                <Button
                  type="button"
                  variant="secondary"
                  className="w-full cursor-pointer"
                  onClick={restoreLoaded}
                  title="Khôi phục dữ liệu đã tải"
                >
                  Khôi phục
                </Button>
              )}
            </div>
          </div>

          {/* Stepper */}
          <div className="mt-3 flex items-center gap-3 text-sm">
            <div
              className={cx(
                "flex items-center gap-2",
                step >= 1 ? "text-foreground" : "text-muted-foreground"
              )}
            >
              <span
                className={cx(
                  "grid place-items-center h-6 w-6 rounded-full border",
                  step >= 1
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-muted"
                )}
              >
                1
              </span>
              <span>Thông tin cơ bản</span>
            </div>
            <div className="h-[1px] flex-1 bg-border" />
            <div
              className={cx(
                "flex items-center gap-2",
                step === 2 ? "text-foreground" : "text-muted-foreground"
              )}
            >
              <span
                className={cx(
                  "grid place-items-center h-6 w-6 rounded-full border",
                  step === 2
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-muted"
                )}
              >
                2
              </span>
              <span>Thuộc tính riêng</span>
            </div>
          </div>
        </div>

        {/* Body scroll */}
        <ScrollArea className="flex-1 min-h-0 px-6 py-6">
          {step === 1 ? (
            <Form {...form1}>
              <form className="space-y-6">
                {/* Nhóm: Định danh */}
                <Card className="border-muted">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base">Định danh</CardTitle>
                  </CardHeader>
                  <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <FormField
                      control={form1.control}
                      name="barcode"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Mã vạch</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="8935217400157"
                              className="h-10"
                              {...field}
                            />
                          </FormControl>
                          <FormDescription>Xâu 13 chữ số.</FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form1.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Tên sản phẩm</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="VD: To Kill the Mockingbird"
                              className="h-10"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </CardContent>
                </Card>

                {/* Nhóm: Giá & Tình trạng */}
                <Card className="border-muted">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base">
                      Giá &amp; Tình trạng
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <FormField
                      control={form1.control}
                      name="basePrice"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Giá gốc</FormLabel>
                          <FormControl>
                            <Input
                              step="0.01"
                              className="h-10"
                              {...numberInputProps(field)}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form1.control}
                      name="currentPrice"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Giá hiện tại</FormLabel>
                          <FormControl>
                            <Input
                              step="0.01"
                              className="h-10"
                              {...numberInputProps(field)}
                            />
                          </FormControl>
                          <FormDescription>
                            30%–150% so với giá gốc.
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form1.control}
                      name="condition"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Hiện trạng</FormLabel>
                          <FormControl>
                            <Select
                              value={field.value}
                              onValueChange={field.onChange}
                            >
                              <SelectTrigger className="h-10">
                                <SelectValue placeholder="Chọn hiện trạng" />
                              </SelectTrigger>
                              <SelectContent>
                                {CONDITIONS.map((c) => (
                                  <SelectItem key={c} value={c}>
                                    {c}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form1.control}
                      name="color"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Màu sắc</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="VD: Đỏ"
                              className="h-10"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </CardContent>
                </Card>

                {/* Nhóm: Kích thước */}
                <Card className="border-muted">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base">
                      Kích thước &amp; Khối lượng
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <FormField
                      control={form1.control}
                      name="length"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Chiều dài (cm)</FormLabel>
                          <FormControl>
                            <Input
                              step="0.01"
                              className="h-10"
                              {...numberInputProps(field)}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form1.control}
                      name="width"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Chiều rộng (cm)</FormLabel>
                          <FormControl>
                            <Input
                              step="0.01"
                              className="h-10"
                              {...numberInputProps(field)}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form1.control}
                      name="height"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Chiều cao (cm)</FormLabel>
                          <FormControl>
                            <Input
                              step="0.01"
                              className="h-10"
                              {...numberInputProps(field)}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form1.control}
                      name="weight"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Trọng lượng (g)</FormLabel>
                          <FormControl>
                            <Input
                              step="0.01"
                              className="h-10"
                              {...numberInputProps(field)}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </CardContent>
                </Card>

                {/* Nhóm: Phân loại & mô tả */}
                <Card className="border-muted">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base">
                      Phân loại &amp; Mô tả
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-5">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      <FormField
                        control={form1.control}
                        name="type"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Loại sản phẩm</FormLabel>
                            <FormControl>
                              <Select
                                value={field.value}
                                onValueChange={(v) => {
                                  field.onChange(v);
                                  setSelectedType(v as ProductType);
                                }}
                              >
                                <SelectTrigger className="h-10">
                                  <SelectValue placeholder="Chọn loại sản phẩm" />
                                </SelectTrigger>
                                <SelectContent>
                                  {PRODUCT_TYPES.map((tp) => (
                                    <SelectItem key={tp} value={tp}>
                                      {tp}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form1.control}
                        name="shortDescription"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Mô tả ngắn</FormLabel>
                            <FormControl>
                              <Input
                                className="h-10"
                                placeholder="Tối đa 200 ký tự…"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    <FormField
                      control={form1.control}
                      name="description"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Mô tả</FormLabel>
                          <FormControl>
                            <Textarea rows={4} {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </CardContent>
                </Card>
              </form>
            </Form>
          ) : (
            /* STEP 2 */
            <Form {...form2}>
              <form
                className="space-y-6"
                onSubmit={form2.handleSubmit(submitAll)}
              >
                <Card className="border-muted">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base">
                      Thuộc tính riêng – {selectedType}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {/* SÁCH */}
                    {selectedType === "Sách" && (
                      <>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                          <FormField
                            control={form2.control}
                            name="authors"
                            render={({ field }) => (
                              <FormItem className="md:col-span-2">
                                <FormLabel>Tác giả</FormLabel>
                                <FormControl>
                                  <TagInput
                                    value={field.value || []}
                                    onChange={field.onChange}
                                    placeholder="Nhập tên và Enter"
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form2.control}
                            name="coverType"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Loại bìa</FormLabel>
                                <FormControl>
                                  <Select
                                    value={field.value}
                                    onValueChange={field.onChange}
                                  >
                                    <SelectTrigger className="h-10">
                                      <SelectValue placeholder="Chọn loại bìa" />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="Bìa cứng">
                                        Bìa cứng
                                      </SelectItem>
                                      <SelectItem value="Bìa giấy">
                                        Bìa giấy
                                      </SelectItem>
                                    </SelectContent>
                                  </Select>
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form2.control}
                            name="publisher"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Nhà xuất bản</FormLabel>
                                <FormControl>
                                  <Input className="h-10" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form2.control}
                            name="publishDate"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Ngày xuất bản</FormLabel>
                                <FormControl>
                                  <Input
                                    className="h-10"
                                    placeholder="dd/mm/yyyy"
                                    {...field}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form2.control}
                            name="pages"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Số trang</FormLabel>
                                <FormControl>
                                  <Input
                                    className="h-10"
                                    {...numberInputProps(field)}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form2.control}
                            name="language"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Ngôn ngữ</FormLabel>
                                <FormControl>
                                  <Input className="h-10" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form2.control}
                            name="genres"
                            render={({ field }) => (
                              <FormItem className="md:col-span-2">
                                <FormLabel>Thể loại</FormLabel>
                                <FormControl>
                                  <TagInput
                                    value={field.value || []}
                                    onChange={field.onChange}
                                    placeholder="Nhập thể loại và Enter"
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                      </>
                    )}

                    {/* BÁO */}
                    {selectedType === "Báo" && (
                      <>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                          <FormField
                            control={form2.control}
                            name="editorInChief"
                            render={({ field }) => (
                              <FormItem className="md:col-span-2">
                                <FormLabel>Tổng biên tập</FormLabel>
                                <FormControl>
                                  <Input className="h-10" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form2.control}
                            name="publisher"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Nhà xuất bản</FormLabel>
                                <FormControl>
                                  <Input className="h-10" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form2.control}
                            name="publishDate"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Ngày xuất bản</FormLabel>
                                <FormControl>
                                  <Input
                                    className="h-10"
                                    placeholder="dd/mm/yyyy"
                                    {...field}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form2.control}
                            name="issueNumber"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Số phát hành</FormLabel>
                                <FormControl>
                                  <Input
                                    className="h-10"
                                    {...numberInputProps(field)}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form2.control}
                            name="frequency"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Tần suất xuất bản</FormLabel>
                                <FormControl>
                                  <Input
                                    className="h-10"
                                    placeholder="VD: Hàng tháng"
                                    {...field}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form2.control}
                            name="issn"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>ISSN</FormLabel>
                                <FormControl>
                                  <Input className="h-10" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form2.control}
                            name="language"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Ngôn ngữ</FormLabel>
                                <FormControl>
                                  <Input className="h-10" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form2.control}
                            name="categories"
                            render={({ field }) => (
                              <FormItem className="md:col-span-2">
                                <FormLabel>Danh mục</FormLabel>
                                <FormControl>
                                  <TagInput
                                    value={field.value || []}
                                    onChange={field.onChange}
                                    placeholder="Nhập danh mục và Enter"
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                      </>
                    )}

                    {/* CD */}
                    {selectedType === "CD" && (
                      <>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                          <FormField
                            control={form2.control}
                            name="collection"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Bộ sưu tập</FormLabel>
                                <FormControl>
                                  <Input
                                    className="h-10"
                                    placeholder="(Để trống nếu có Album)"
                                    {...field}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form2.control}
                            name="album"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Album</FormLabel>
                                <FormControl>
                                  <Input
                                    className="h-10"
                                    placeholder="(Để trống nếu có Bộ sưu tập)"
                                    {...field}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form2.control}
                            name="author"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Nghệ sĩ / Tác giả</FormLabel>
                                <FormControl>
                                  <Input className="h-10" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form2.control}
                            name="label"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Hãng thu âm</FormLabel>
                                <FormControl>
                                  <Input className="h-10" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form2.control}
                            name="genres"
                            render={({ field }) => (
                              <FormItem className="md:col-span-2">
                                <FormLabel>Thể loại</FormLabel>
                                <FormControl>
                                  <TagInput
                                    value={field.value || []}
                                    onChange={field.onChange}
                                    placeholder='VD: "Pop", "R&B" – Enter để thêm'
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form2.control}
                            name="publishDate"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Ngày xuất bản</FormLabel>
                                <FormControl>
                                  <Input
                                    className="h-10"
                                    placeholder="dd/mm/yyyy"
                                    {...field}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <Separator className="my-1 md:col-span-2" />
                          <FormField
                            control={form2.control}
                            name="tracks"
                            render={({ field }) => (
                              <FormItem className="md:col-span-2">
                                <FormLabel>Danh sách track</FormLabel>
                                <FormControl>
                                  <TrackEditor
                                    value={field.value || []}
                                    onChange={field.onChange}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                      </>
                    )}

                    {/* DVD */}
                    {selectedType === "DVD" && (
                      <>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                          <FormField
                            control={form2.control}
                            name="discType"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Loại đĩa</FormLabel>
                                <FormControl>
                                  <Input
                                    className="h-10"
                                    placeholder="VD: Blu-ray"
                                    {...field}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form2.control}
                            name="director"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Đạo diễn</FormLabel>
                                <FormControl>
                                  <Input className="h-10" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form2.control}
                            name="durationMinutes"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Thời lượng (phút)</FormLabel>
                                <FormControl>
                                  <Input
                                    className="h-10"
                                    {...numberInputProps(field)}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form2.control}
                            name="studio"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Hãng phim</FormLabel>
                                <FormControl>
                                  <Input className="h-10" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form2.control}
                            name="language"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Ngôn ngữ</FormLabel>
                                <FormControl>
                                  <Input className="h-10" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form2.control}
                            name="subtitle"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Phụ đề</FormLabel>
                                <FormControl>
                                  <Input className="h-10" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form2.control}
                            name="publishDate"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Ngày xuất bản</FormLabel>
                                <FormControl>
                                  <Input
                                    className="h-10"
                                    placeholder="dd/mm/yyyy"
                                    {...field}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form2.control}
                            name="genres"
                            render={({ field }) => (
                              <FormItem className="md:col-span-2">
                                <FormLabel>Thể loại</FormLabel>
                                <FormControl>
                                  <TagInput
                                    value={field.value || []}
                                    onChange={field.onChange}
                                    placeholder="Nhập thể loại và Enter"
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                      </>
                    )}
                  </CardContent>
                </Card>
              </form>
            </Form>
          )}
        </ScrollArea>

        {/* Footer sticky */}
        <div className="sticky bottom-0 z-30 px-6 py-4 border-t bg-background flex items-center justify-between">
          {step === 1 ? (
            <>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  className="cursor-pointer"
                  onClick={() => form1.reset()}
                >
                  Xóa dữ liệu
                </Button>
                {loadedSnapshot && (
                  <Button
                    type="button"
                    variant="outline"
                    className="cursor-pointer"
                    onClick={restoreLoaded}
                  >
                    Khôi phục đã tải
                  </Button>
                )}
              </div>
              <Button
                type="button"
                className="cursor-pointer"
                onClick={toStep2}
              >
                Tiếp tục
              </Button>
            </>
          ) : (
            <>
              <Button
                type="button"
                variant="secondary"
                className="cursor-pointer"
                onClick={() => setStep(1)}
              >
                Quay lại
              </Button>
              <div className="flex gap-3">
                <Button
                  type="button"
                  variant="outline"
                  className="cursor-pointer"
                  onClick={() => form2.reset()}
                >
                  Xóa dữ liệu
                </Button>
                <Button
                  type="button"
                  className="cursor-pointer"
                  onClick={form2.handleSubmit(submitAll)}
                >
                  Cập nhật
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
    </SheetContent>
  );
};

export default UpdateProduct;
