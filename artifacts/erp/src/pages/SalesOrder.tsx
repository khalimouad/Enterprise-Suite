import React from "react";
import { useGetSalesOrder, useUpdateSalesOrderStatus } from "@workspace/api-client-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/shared";
import { ArrowLeft, BarChart3, CheckCircle, FileText, XCircle } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useLocation, useRoute } from "wouter";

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
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate("/sales")}><ArrowLeft className="w-5 h-5" /></Button>
        <PageHeader
          title={`Sales Order ${order.number}`}
          subtitle={`Created ${new Date(order.createdAt).toLocaleDateString("fr-FR")}`}
          icon={BarChart3}
          breadcrumbs={[{ label: "Sales", href: "/sales" }, { label: order.number }]}
          actions={
            <div className="flex items-center gap-2">
              {order.status === "draft" && (
                <Button onClick={() => changeStatus("confirmed")} className="bg-green-600 hover:bg-green-700">
                  <CheckCircle className="w-4 h-4 mr-2" />Confirm
                </Button>
              )}
              {order.status === "confirmed" && (
                <Button onClick={() => changeStatus("invoiced")} className="bg-purple-600 hover:bg-purple-700">
                  <FileText className="w-4 h-4 mr-2" />Mark Invoiced
                </Button>
              )}
              {order.status !== "cancelled" && (
                <Button variant="outline" onClick={() => changeStatus("cancelled")} className="text-destructive border-destructive/30 hover:bg-destructive/5">
                  <XCircle className="w-4 h-4 mr-2" />Cancel
                </Button>
              )}
            </div>
          }
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base">Order Details</CardTitle>
              <Badge className={`${statusColors[order.status] || "bg-muted"} border capitalize font-medium`}>
                {order.status}
              </Badge>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div><span className="text-muted-foreground block mb-1">Order #</span><span className="font-mono font-semibold">{order.number}</span></div>
                <div><span className="text-muted-foreground block mb-1">Date</span><span>{new Date(order.date).toLocaleDateString("fr-FR")}</span></div>
                <div><span className="text-muted-foreground block mb-1">Due Date</span><span>{order.dueDate ? new Date(order.dueDate).toLocaleDateString("fr-FR") : "-"}</span></div>
                <div><span className="text-muted-foreground block mb-1">Customer</span><span className="font-medium">{order.customerName || "-"}</span></div>
              </div>
              {order.notes && <div className="mt-4 p-3 bg-muted/50 rounded-lg text-sm text-muted-foreground">{order.notes}</div>}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base">Line Items</CardTitle></CardHeader>
            <CardContent className="p-0">
              <table className="w-full text-sm">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="text-left p-3 font-medium">#</th>
                    <th className="text-left p-3 font-medium">Description</th>
                    <th className="text-right p-3 font-medium">Qty</th>
                    <th className="text-right p-3 font-medium">Unit Price</th>
                    <th className="text-right p-3 font-medium">Tax %</th>
                    <th className="text-right p-3 font-medium">Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  {lines.map((line: any, idx: number) => (
                    <tr key={line.id} className="border-t">
                      <td className="p-3 text-muted-foreground">{idx + 1}</td>
                      <td className="p-3">{line.description || "-"}</td>
                      <td className="p-3 text-right">{line.qty}</td>
                      <td className="p-3 text-right">{line.unitPrice.toLocaleString("fr-MA", { style: "currency", currency: "MAD" })}</td>
                      <td className="p-3 text-right">{line.taxRate}%</td>
                      <td className="p-3 text-right font-medium">{line.subtotal.toLocaleString("fr-MA", { style: "currency", currency: "MAD" })}</td>
                    </tr>
                  ))}
                  {lines.length === 0 && (
                    <tr><td colSpan={6} className="p-6 text-center text-muted-foreground">No line items</td></tr>
                  )}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle className="text-base">Totals</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between text-sm"><span className="text-muted-foreground">Subtotal HT</span><span className="font-medium">{order.totalHT.toLocaleString("fr-MA", { style: "currency", currency: "MAD" })}</span></div>
              <div className="flex justify-between text-sm"><span className="text-muted-foreground">Tax</span><span className="font-medium">{order.totalTax.toLocaleString("fr-MA", { style: "currency", currency: "MAD" })}</span></div>
              <div className="flex justify-between text-lg font-bold border-t pt-3"><span>Total TTC</span><span className="text-primary">{order.totalTTC.toLocaleString("fr-MA", { style: "currency", currency: "MAD" })}</span></div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base">Customer</CardTitle></CardHeader>
            <CardContent>
              <p className="font-semibold">{order.customerName || "Unknown"}</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
