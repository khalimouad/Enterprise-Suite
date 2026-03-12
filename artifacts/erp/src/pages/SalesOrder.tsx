import React from "react";
import { useGetSalesOrder, useUpdateSalesOrderStatus } from "@workspace/api-client-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, CheckCircle, FileText, XCircle, ChevronRight } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useLocation, useRoute, Link } from "wouter";

const statusColors: Record<string, string> = {
  draft: "bg-blue-50 text-blue-700 border-blue-200",
  confirmed: "bg-green-50 text-green-700 border-green-200",
  invoiced: "bg-purple-50 text-purple-700 border-purple-200",
  cancelled: "bg-red-50 text-red-700 border-red-200",
};

export default function SalesOrderPage() {
  const [, params] = useRoute("/sales/:id");
  const id = parseInt(params?.id || "0");
  const { data: order, isLoading } = useGetSalesOrder(id) as any;
  const statusMutation = useUpdateSalesOrderStatus();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [, navigate] = useLocation();

  const changeStatus = (status: string) => {
    statusMutation.mutate(
      { id, data: { status } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: [`/api/sales-orders/${id}`] });
          queryClient.invalidateQueries({ queryKey: ["/api/sales-orders"] });
          toast({ title: `Status updated to ${status}` });
        },
      }
    );
  };

  if (isLoading) return <div className="flex items-center justify-center h-64 text-muted-foreground">Loading...</div>;
  if (!order) return <div className="flex items-center justify-center h-64 text-muted-foreground">Order not found</div>;

  const lines = order.lines || [];

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0" onClick={() => navigate("/sales")}>
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <nav className="flex items-center gap-1.5 text-sm min-w-0">
            <Link href="/sales" className="text-muted-foreground hover:text-foreground transition-colors">
              Sales
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-muted-foreground/50 shrink-0" />
            <span className="font-semibold text-foreground truncate">{order.number}</span>
          </nav>
          <Badge className={`${statusColors[order.status] || "bg-muted"} border capitalize font-medium ml-2 shrink-0`}>
            {order.status}
          </Badge>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {order.status === "draft" && (
            <Button size="sm" onClick={() => changeStatus("confirmed")} className="bg-green-600 hover:bg-green-700 h-8 text-[13px]">
              <CheckCircle className="w-3.5 h-3.5 mr-1.5" />Confirm
            </Button>
          )}
          {order.status === "confirmed" && (
            <Button size="sm" onClick={() => changeStatus("invoiced")} className="bg-purple-600 hover:bg-purple-700 h-8 text-[13px]">
              <FileText className="w-3.5 h-3.5 mr-1.5" />Invoice
            </Button>
          )}
          {order.status !== "cancelled" && (
            <Button size="sm" variant="outline" onClick={() => changeStatus("cancelled")} className="text-destructive border-destructive/30 hover:bg-destructive/5 h-8 text-[13px]">
              <XCircle className="w-3.5 h-3.5 mr-1.5" />Cancel
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Order Details</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div><span className="text-[11px] uppercase tracking-wider text-muted-foreground block mb-1">Order #</span><span className="font-mono font-semibold">{order.number}</span></div>
                <div><span className="text-[11px] uppercase tracking-wider text-muted-foreground block mb-1">Date</span><span>{new Date(order.date).toLocaleDateString("fr-FR")}</span></div>
                <div><span className="text-[11px] uppercase tracking-wider text-muted-foreground block mb-1">Due Date</span><span>{order.dueDate ? new Date(order.dueDate).toLocaleDateString("fr-FR") : "-"}</span></div>
                <div><span className="text-[11px] uppercase tracking-wider text-muted-foreground block mb-1">Customer</span><span className="font-medium">{order.customerName || "-"}</span></div>
              </div>
              {order.notes && <div className="mt-4 p-3 bg-muted/50 rounded-lg text-sm text-muted-foreground">{order.notes}</div>}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3"><CardTitle className="text-base">Line Items</CardTitle></CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm min-w-[500px]">
                  <thead className="bg-muted/50">
                    <tr>
                      <th className="text-left p-3 text-[11px] uppercase tracking-wider font-semibold text-muted-foreground">#</th>
                      <th className="text-left p-3 text-[11px] uppercase tracking-wider font-semibold text-muted-foreground">Description</th>
                      <th className="text-right p-3 text-[11px] uppercase tracking-wider font-semibold text-muted-foreground">Qty</th>
                      <th className="text-right p-3 text-[11px] uppercase tracking-wider font-semibold text-muted-foreground">Unit Price</th>
                      <th className="text-right p-3 text-[11px] uppercase tracking-wider font-semibold text-muted-foreground">Tax %</th>
                      <th className="text-right p-3 text-[11px] uppercase tracking-wider font-semibold text-muted-foreground">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody>
                    {lines.map((line: any, idx: number) => (
                      <tr key={line.id} className="border-t hover:bg-muted/30 transition-colors">
                        <td className="p-3 text-muted-foreground">{idx + 1}</td>
                        <td className="p-3">{line.description || "-"}</td>
                        <td className="p-3 text-right tabular-nums">{line.qty}</td>
                        <td className="p-3 text-right tabular-nums">{line.unitPrice.toLocaleString("fr-MA", { style: "currency", currency: "MAD" })}</td>
                        <td className="p-3 text-right tabular-nums">{line.taxRate}%</td>
                        <td className="p-3 text-right font-medium tabular-nums">{line.subtotal.toLocaleString("fr-MA", { style: "currency", currency: "MAD" })}</td>
                      </tr>
                    ))}
                    {lines.length === 0 && (
                      <tr><td colSpan={6} className="p-6 text-center text-muted-foreground">No line items</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader className="pb-3"><CardTitle className="text-base">Totals</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between text-sm"><span className="text-muted-foreground">Subtotal HT</span><span className="font-medium tabular-nums">{order.totalHT.toLocaleString("fr-MA", { style: "currency", currency: "MAD" })}</span></div>
              <div className="flex justify-between text-sm"><span className="text-muted-foreground">Tax</span><span className="font-medium tabular-nums">{order.totalTax.toLocaleString("fr-MA", { style: "currency", currency: "MAD" })}</span></div>
              <div className="flex justify-between text-lg font-bold border-t pt-3"><span>Total TTC</span><span className="text-primary tabular-nums">{order.totalTTC.toLocaleString("fr-MA", { style: "currency", currency: "MAD" })}</span></div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3"><CardTitle className="text-base">Customer</CardTitle></CardHeader>
            <CardContent>
              <p className="font-semibold">{order.customerName || "Unknown"}</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
