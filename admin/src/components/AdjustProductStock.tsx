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
  Form, FormControl, FormField, FormItem, FormLabel, FormMessage,
} from "./ui/form";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { ScrollArea } from "./ui/scroll-area";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Separator } from "./ui/separator";
import { Search } from "lucide-react";

/* ====== Schema theo UC003 ====== */
const AdjustSchema = z.object({
  barcode: z.string().regex(/^\d{13}$/, "Mã vạch phải gồm đúng 13 chữ số."),
  newStock: z.number({ invalid_type_error: "Số lượng phải là số." }).int().min(0, "Số lượng >= 0."),
  reason: z.string().min(1, "Lí do là bắt buộc."),
});
type AdjustValues = z.infer<typeof AdjustSchema>;

/* ====== DEMO fetch – thay bằng API của bạn ====== */
async function demoFetchProductByBarcode(barcode: string): Promise<{
  name: string;
  currentStock: number;
}> {
  // ví dụ: const res = await fetch(`/api/products/${barcode}`); return await res.json();
  return new Promise((res) =>
    setTimeout(() => res({ name: "DVD Mưa đỏ", currentStock: 7 }), 400)
  );
}

/* ====== Utils ====== */
const numberInputProps = (field: any) => ({
  ...field,
  type: "number",
  onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
    field.onChange(e.target.value === "" ? undefined : Number(e.target.value)),
});
const nowVN = () => {
  const n = new Date();
  const dd = String(n.getDate()).padStart(2, "0");
  const mm = String(n.getMonth() + 1).padStart(2, "0");
  const yyyy = n.getFullYear();
  const hh = String(n.getHours()).padStart(2, "0");
  const mi = String(n.getMinutes()).padStart(2, "0");
  const ss = String(n.getSeconds()).padStart(2, "0");
  return `${dd}/${mm}/${yyyy} ${hh}:${mi}:${ss}`;
};

const AdjustProductStock = () => {
  const form = useForm<AdjustValues>({
    resolver: zodResolver(AdjustSchema),
    mode: "onBlur",
    defaultValues: { barcode: "", newStock: undefined as unknown as number, reason: "" },
  });

  const [loading, setLoading] = React.useState(false);
  const [product, setProduct] = React.useState<{ name: string; currentStock: number } | null>(null);

  const onLoadProduct = async () => {
    const barcode = form.getValues("barcode");
    if (!/^\d{13}$/.test(barcode)) {
      form.setError("barcode", { message: "Nhập mã vạch 13 số để tải." });
      return;
    }
    setLoading(true);
    try {
      const p = await demoFetchProductByBarcode(barcode);
      setProduct(p);
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (values: AdjustValues) => {
    // Bắt buộc phải biết sản phẩm (tên) để hiển thị output B
    let prod = product;
    if (!prod) {
      prod = await demoFetchProductByBarcode(values.barcode);
      setProduct(prod);
    }

    const payload = {
      barcode: values.barcode,
      newStock: values.newStock,
      reason: values.reason,
      at: new Date().toISOString(),
    };

    // TODO: gọi API thật
    // await fetch(`/api/products/${values.barcode}/stock`, { method: "PUT", body: JSON.stringify(payload) })

    console.log("ADJUST STOCK payload:", payload);
    alert(
      `Cập nhật tồn kho thành công!\n\n` +
      `Tên sản phẩm: ${prod.name}\n` +
      `Trạng thái: Đã cập nhật số lượng\n` +
      `Thời gian: ${nowVN()}`
    );
    form.reset(); setProduct(null);
  };

  return (
    <SheetContent side="right" className="w-full sm:max-w-md p-0 overflow-hidden h-[100dvh]">
      <div className="flex h-full min-h-0 flex-col">
        {/* Header sticky */}
        <div className="sticky top-0 z-30 px-6 pt-5 pb-4 border-b bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <SheetHeader className="mb-1">
            <SheetTitle>Adjust Product Stock</SheetTitle>
            <SheetDescription>Chỉnh sửa số lượng tồn kho thủ công cho sản phẩm.</SheetDescription>
          </SheetHeader>

          {/* Thanh tải sản phẩm bằng mã vạch */}
          <div className="mt-3 grid grid-cols-12 gap-2">
            <div className="col-span-7">
              <Input
                placeholder="Nhập mã vạch 13 số…"
                {...form.register("barcode")}
                className="h-10"
              />
            </div>
            <div className="col-span-5">
              <Button type="button" className="w-full cursor-pointer" onClick={onLoadProduct} disabled={loading}>
                <Search className="mr-2 h-4 w-4" />
                {loading ? "Đang tải…" : "Tải sản phẩm"}
              </Button>
            </div>
          </div>
        </div>

        {/* Body scroll */}
        <ScrollArea className="flex-1 min-h-0 px-6 py-6">
          {/* Thông tin tóm tắt sản phẩm */}
          {product && (
            <Card className="mb-6">
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Thông tin sản phẩm</CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-sm text-muted-foreground">Tên sản phẩm</div>
                  <div className="font-medium">{product.name}</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Tồn kho hiện tại</div>
                  <div className="font-medium">{product.currentStock}</div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Form cập nhật */}
          <Form {...form}>
            <form className="space-y-6" onSubmit={form.handleSubmit(onSubmit)}>
              <Card className="border-muted">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Cập nhật số lượng</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-1 gap-5">
                  <FormField
                    control={form.control}
                    name="newStock"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Số lượng tồn kho mới</FormLabel>
                        <FormControl>
                          <Input className="h-10" {...numberInputProps(field)} placeholder="Ví dụ: 12" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="reason"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Lí do</FormLabel>
                        <FormControl>
                          <Input className="h-10" {...field} placeholder="Ví dụ: Ẩm mốc do mưa lớn, dột nhà." />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>
              <Separator />
            </form>
          </Form>
        </ScrollArea>

        {/* Footer sticky */}
        <div className="sticky bottom-0 z-30 px-6 py-4 border-t bg-background flex items-center justify-between">
          <Button
            type="button"
            variant="secondary"
            className="cursor-pointer"
            onClick={() => { form.reset(); setProduct(null); }}
          >
            Xóa dữ liệu
          </Button>
          <Button
            type="button"
            className="cursor-pointer"
            onClick={form.handleSubmit(onSubmit)}
          >
            Cập nhật
          </Button>
        </div>
      </div>
    </SheetContent>
  );
};

export default AdjustProductStock;
