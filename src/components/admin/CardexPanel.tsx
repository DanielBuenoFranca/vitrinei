// @resumo: Painel Master Cardex: lista movimentações de estoque (stock_movements) com filtro e ordenação e cria Entrada de Estoque rápida por prestador, produto e custo unitário.
// CARDEX V2.1 — visão Master de movimentações + criação rápida de Entrada de Estoque.
import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { ClipboardList, RefreshCw, Search, Plus, Loader2, Trash2, PackagePlus, ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react";
import { toast } from "sonner";

type Movement = {
  id: string;
  provider_id: number;
  item_kind: string;
  item_id: number;
  item_name: string;
  movement_type: string;
  quantity_delta: number;
  balance_after: number | null;
  reference_label: string | null;
  unit_cost: number | null;
  created_at: string;
};

type EntryRow = {
  raw_name: string;
  matched_product_id: number | null;
  create_new: boolean;
  quantity: number;
  unit_cost: number;
  applied_price: number;
  apply_choice: "keep" | "custom";
  kind: "product" | "service";
};

export function CardexPanel() {
  const [rows, setRows] = useState<Movement[]>([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState("");
  const [providerFilter, setProviderFilter] = useState<string>("all");
  const [sortConfig, setSortConfig] = useState<{ key: keyof Movement | ""; direction: "asc" | "desc" }>({ key: "created_at", direction: "desc" });

  const [open, setOpen] = useState(false);
  const [providers, setProviders] = useState<{ id: number; name: string }[]>([]);
  const [products, setProducts] = useState<{ id: number; name: string; price: number; provider_id: number | null }[]>([]);
  const [providerId, setProviderId] = useState<string>("");
  const [docNumber, setDocNumber] = useState("");
  const [supplier, setSupplier] = useState("");
  const [items, setItems] = useState<EntryRow[]>([
    { raw_name: "", matched_product_id: null, create_new: true, quantity: 1, unit_cost: 0, applied_price: 0, apply_choice: "custom", kind: "product" },
  ]);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    const { data } = await supabase.from("stock_movements").select("*").order("created_at", { ascending: false }).limit(300);
    setRows((data || []) as any);
    setLoading(false);
  };
  const loadOptions = async () => {
    const [{ data: pv }, { data: pr }] = await Promise.all([
      supabase.from("providers").select("id, name").order("name").limit(500),
      supabase.from("dynamic_products").select("id, name, price, provider_id").order("name").limit(1000),
    ]);
    setProviders((pv as any) || []);
    setProducts((pr as any) || []);
  };
  useEffect(() => { load(); loadOptions(); }, []);

  const providerNameById = (id: number) => providers.find((p) => p.id === id)?.name || `#${id}`;

  const filtered = rows.filter((r) => {
    if (providerFilter !== "all" && String(r.provider_id) !== providerFilter) return false;
    if (!filter) return true;
    const q = filter.toLowerCase();
    return [r.item_name, r.reference_label, r.movement_type, providerNameById(r.provider_id)].some((v) => (v || "").toString().toLowerCase().includes(q));
  }).sort((a, b) => {
    if (!sortConfig.key) return 0;
    const aVal = a[sortConfig.key];
    const bVal = b[sortConfig.key];
    if (aVal === bVal) return 0;
    if (aVal === null || aVal === undefined) return 1;
    if (bVal === null || bVal === undefined) return -1;
    
    const modifier = sortConfig.direction === "asc" ? 1 : -1;
    if (typeof aVal === "string" && typeof bVal === "string") {
      return aVal.localeCompare(bVal) * modifier;
    }
    return (aVal < bVal ? -1 : 1) * modifier;
  });

  const handleSort = (key: keyof Movement) => {
    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === "asc" ? "desc" : "asc",
    }));
  };

  const SortIcon = ({ column }: { column: keyof Movement }) => {
    if (sortConfig.key !== column) return <ArrowUpDown className="ml-1 h-3 w-3 opacity-30" />;
    return sortConfig.direction === "asc" ? <ArrowUp className="ml-1 h-3 w-3" /> : <ArrowDown className="ml-1 h-3 w-3" />;
  };

  const addItemRow = () => setItems((it) => [...it, { raw_name: "", matched_product_id: null, create_new: true, quantity: 1, unit_cost: 0, applied_price: 0, apply_choice: "custom", kind: "product" }]);
  const removeItemRow = (idx: number) => setItems((it) => it.filter((_, i) => i !== idx));
  const updateItem = (idx: number, patch: Partial<EntryRow>) => setItems((it) => it.map((r, i) => (i === idx ? { ...r, ...patch } : r)));

  const submitEntry = async () => {
    const pid = Number(providerId);
    if (!pid) { toast.error("Selecione o prestador/fornecedor destino do estoque"); return; }
    const validItems = items.filter((i) => {
      if (i.kind === "service") return i.raw_name.trim() && i.applied_price > 0;
      return (i.create_new ? i.raw_name.trim() : i.matched_product_id) && i.quantity > 0;
    });
    if (!validItems.length) { toast.error("Adicione ao menos um item válido"); return; }

    setSaving(true);
    try {
      // Split: services go straight to dynamic_services + service_execution movement (no stock)
      const services = validItems.filter((i) => i.kind === "service");
      const products = validItems.filter((i) => i.kind === "product");

      // 1) Services: criar/atualizar dynamic_services e registrar service_execution
      const provName = providers.find((p) => p.id === pid)?.name || "";
      for (const s of services) {
        const { data: existing } = await supabase
          .from("dynamic_services")
          .select("id, service_id")
          .eq("provider_id", pid)
          .ilike("name", s.raw_name.trim())
          .maybeSingle();
        let svcId = existing?.id;
        if (!existing) {
          const { data: newSvc } = await supabase.from("dynamic_services").insert({
            service_id: Math.floor(Date.now() / 1000) + Math.floor(Math.random() * 1000),
            name: s.raw_name.trim(),
            provider: provName,
            provider_id: pid,
            segment: "Serviços",
            price: s.applied_price,
            labor_cost: s.unit_cost,
            unit: "hr",
            quantity: 0,
          } as any).select("id").single();
          svcId = newSvc?.id;
        } else {
          await supabase.from("dynamic_services").update({
            price: s.applied_price, labor_cost: s.unit_cost,
          }).eq("id", existing.id);
        }
        await supabase.from("stock_movements").insert({
          provider_id: pid,
          item_kind: "service",
          item_id: svcId || 0,
          item_name: s.raw_name.trim(),
          movement_type: "service_execution",
          quantity_delta: 0,
          balance_after: null,
          unit_cost: s.unit_cost,
          reference_label: docNumber ? `CARDEX Serviço: ${docNumber}` : "CARDEX Serviço",
        } as any);
      }

      // 2) Produtos: pipeline existente
      if (products.length > 0) {
        const total = products.reduce((s, i) => s + i.unit_cost * i.quantity, 0);
        const { data: entry, error: e1 } = await supabase
          .from("stock_entries")
          .insert({
            provider_id: pid,
            source_type: "manual",
            document_number: docNumber || null,
            supplier_name: supplier || null,
            total_amount: total,
          } as any)
          .select("id")
          .single();
        if (e1 || !entry) throw e1 || new Error("Falha ao criar entrada");

        const payload = products.map((i) => {
          const matched = i.matched_product_id ? (window as any).__none__ ?? null : null;
          return {
            entry_id: entry.id,
            raw_name: i.create_new ? i.raw_name.trim() : (i.raw_name.trim() || ""),
            matched_product_id: i.create_new ? null : i.matched_product_id,
            create_new: i.create_new,
            quantity: i.quantity,
            unit_cost: i.unit_cost,
            current_price: 0,
            suggested_price: i.applied_price || i.unit_cost,
            applied_price: i.applied_price || i.unit_cost,
            apply_choice: i.apply_choice,
            unit: "un",
          };
        });

        const { error: e2 } = await supabase.from("stock_entry_items").insert(payload as any);
        if (e2) throw e2;
        const { error: e3 } = await (supabase.rpc as any)("apply_stock_entry", { _entry_id: entry.id });
        if (e3) throw e3;
      }

      toast.success("Movimentações aplicadas com sucesso.");
      setOpen(false);
      setItems([{ raw_name: "", matched_product_id: null, create_new: true, quantity: 1, unit_cost: 0, applied_price: 0, apply_choice: "custom", kind: "product" }]);
      setDocNumber(""); setSupplier("");
      await Promise.all([load(), loadOptions()]);
    } catch (err: any) {
      toast.error("Erro ao aplicar entrada: " + (err?.message || "desconhecido"));
    }
    setSaving(false);
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-3 flex-wrap">
        <div>
          <CardTitle className="text-base flex items-center gap-2"><ClipboardList className="h-4 w-4" /> CARDEX — Movimentações</CardTitle>
          <CardDescription>Auditoria granular + entrada manual de estoque (RPC <code>apply_stock_entry</code>).</CardDescription>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Select value={providerFilter} onValueChange={setProviderFilter}>
            <SelectTrigger className="h-8 w-[180px] text-xs"><SelectValue placeholder="Loja" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas as lojas</SelectItem>
              {providers.map((p) => <SelectItem key={p.id} value={String(p.id)}>{p.name}</SelectItem>)}
            </SelectContent>
          </Select>
          <div className="relative">
            <Search className="h-3 w-3 absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Filtrar..." className="pl-7 h-8 w-48" />
          </div>
          <Button size="sm" variant="default" onClick={() => setOpen(true)}>
            <Plus className="h-3 w-3 mr-1" /> Nova Entrada
          </Button>
          <Button size="sm" variant="outline" onClick={load} disabled={loading}>
            <RefreshCw className={`h-3 w-3 mr-1 ${loading ? "animate-spin" : ""}`} /> Atualizar
          </Button>
        </div>
      </CardHeader>
      <CardContent className="p-0 overflow-hidden">
        <Table wrapperClassName="admin-scroll-area max-h-[60vh] border-t">
          <TableHeader className="sticky top-0 z-10 bg-background shadow-sm">
            <TableRow>
              <TableHead className="cursor-pointer hover:bg-muted/50" onClick={() => handleSort("created_at")}>
                <div className="flex items-center">Data <SortIcon column="created_at" /></div>
              </TableHead>
              <TableHead className="cursor-pointer hover:bg-muted/50" onClick={() => handleSort("provider_id")}>
                <div className="flex items-center">Loja <SortIcon column="provider_id" /></div>
              </TableHead>
              <TableHead className="cursor-pointer hover:bg-muted/50" onClick={() => handleSort("item_name")}>
                <div className="flex items-center">Item <SortIcon column="item_name" /></div>
              </TableHead>
              <TableHead className="cursor-pointer hover:bg-muted/50" onClick={() => handleSort("movement_type")}>
                <div className="flex items-center">Tipo <SortIcon column="movement_type" /></div>
              </TableHead>
              <TableHead className="text-right cursor-pointer hover:bg-muted/50" onClick={() => handleSort("quantity_delta")}>
                <div className="flex items-center justify-end">Δ Qtd <SortIcon column="quantity_delta" /></div>
              </TableHead>
              <TableHead className="text-right cursor-pointer hover:bg-muted/50" onClick={() => handleSort("balance_after")}>
                <div className="flex items-center justify-end">Saldo <SortIcon column="balance_after" /></div>
              </TableHead>
              <TableHead className="text-right cursor-pointer hover:bg-muted/50" onClick={() => handleSort("unit_cost")}>
                <div className="flex items-center justify-end">Custo Un. <SortIcon column="unit_cost" /></div>
              </TableHead>
              <TableHead className="cursor-pointer hover:bg-muted/50" onClick={() => handleSort("reference_label")}>
                <div className="flex items-center">Referência <SortIcon column="reference_label" /></div>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((r) => (
              <TableRow key={r.id}>
                <TableCell className="text-xs whitespace-nowrap">{new Date(r.created_at).toLocaleString("pt-BR")}</TableCell>
                <TableCell className="text-xs">
                  <Badge variant="secondary" className="text-[10px]">{providerNameById(r.provider_id)}</Badge>
                </TableCell>
                <TableCell className="text-xs">
                  <div className="font-medium">{r.item_name}</div>
                  <div className="text-[10px] text-muted-foreground">{r.item_kind} #{r.item_id}</div>
                </TableCell>
                <TableCell><Badge variant="outline" className="text-[10px]">{r.movement_type}</Badge></TableCell>
                <TableCell className={`text-right tabular-nums text-xs ${r.quantity_delta < 0 ? "text-destructive" : "text-emerald-600"}`}>
                  {r.quantity_delta > 0 ? "+" : ""}{r.quantity_delta}
                </TableCell>
                <TableCell className="text-right tabular-nums text-xs">{r.balance_after ?? "—"}</TableCell>
                <TableCell className="text-right tabular-nums text-xs">{r.unit_cost ? `R$ ${Number(r.unit_cost).toFixed(2)}` : "—"}</TableCell>
                <TableCell className="text-xs text-muted-foreground truncate max-w-[280px]">{r.reference_label || "—"}</TableCell>
              </TableRow>
            ))}
            {filtered.length === 0 && !loading && (
              <TableRow><TableCell colSpan={8} className="text-center text-sm text-muted-foreground py-8">Nenhuma movimentação encontrada.</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><PackagePlus className="h-4 w-4" /> Nova Entrada de Estoque</DialogTitle>
            <DialogDescription>Registra entrada manual; cria/atualiza produtos e dispara movimento auditável no CARDEX.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <div className="sm:col-span-1">
                <label className="text-[11px] font-medium block mb-1">Prestador destino *</label>
                <Select value={providerId} onValueChange={setProviderId}>
                  <SelectTrigger className="h-9"><SelectValue placeholder="Selecione" /></SelectTrigger>
                  <SelectContent>
                    {providers.map((p) => <SelectItem key={p.id} value={String(p.id)}>{p.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-[11px] font-medium block mb-1">Nº documento</label>
                <Input value={docNumber} onChange={(e) => setDocNumber(e.target.value)} placeholder="NF/Pedido" className="h-9" />
              </div>
              <div>
                <label className="text-[11px] font-medium block mb-1">Fornecedor</label>
                <Input value={supplier} onChange={(e) => setSupplier(e.target.value)} placeholder="Quem entregou" className="h-9" />
              </div>
            </div>

            <div className="border rounded-md">
              <div className="grid grid-cols-12 gap-1 px-2 py-1.5 bg-muted/40 text-[10px] font-semibold uppercase">
                <div className="col-span-2">Tipo</div>
                <div className="col-span-3">Item</div>
                <div className="col-span-2">Qtd</div>
                <div className="col-span-2">Custo / M.O.</div>
                <div className="col-span-2">Preço venda</div>
                <div className="col-span-1"></div>
              </div>
              {items.map((it, idx) => {
                const isService = it.kind === "service";
                return (
                <div key={idx} className="grid grid-cols-12 gap-1 px-2 py-1.5 border-t items-center">
                  <div className="col-span-2">
                    <Select value={it.kind} onValueChange={(v) => updateItem(idx, { kind: v as "product" | "service" })}>
                      <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="product">Produto</SelectItem>
                        <SelectItem value="service">Serviço</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="col-span-3">
                    {it.create_new || isService ? (
                      <Input
                        value={it.raw_name}
                        onChange={(e) => updateItem(idx, { raw_name: e.target.value })}
                        placeholder={isService ? "Nome do serviço" : "Nome do produto novo"}
                        className="h-8"
                      />
                    ) : (
                      <Select value={it.matched_product_id ? String(it.matched_product_id) : ""} onValueChange={(v) => updateItem(idx, { matched_product_id: Number(v) })}>
                        <SelectTrigger className="h-8"><SelectValue placeholder="Selecione" /></SelectTrigger>
                        <SelectContent>
                          {products
                            .filter((p) => !providerId || !p.provider_id || p.provider_id === Number(providerId))
                            .slice(0, 200)
                            .map((p) => <SelectItem key={p.id} value={String(p.id)}>{p.name}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    )}
                    {!isService && (
                      <button type="button" onClick={() => updateItem(idx, { create_new: !it.create_new })} className="text-[10px] text-primary mt-0.5">
                        {it.create_new ? "↪ usar produto existente" : "↪ criar novo produto"}
                      </button>
                    )}
                  </div>
                  <div className="col-span-2">
                    {isService ? (
                      <span className="text-[10px] text-muted-foreground">— sem estoque —</span>
                    ) : (
                      <Input type="number" min={1} value={it.quantity} onChange={(e) => updateItem(idx, { quantity: Number(e.target.value) })} className="h-8" />
                    )}
                  </div>
                  <div className="col-span-2"><Input type="number" step="0.01" min={0} value={it.unit_cost} onChange={(e) => updateItem(idx, { unit_cost: Number(e.target.value) })} className="h-8" placeholder={isService ? "M.O." : "custo"} /></div>
                  <div className="col-span-2"><Input type="number" step="0.01" min={0} value={it.applied_price} onChange={(e) => updateItem(idx, { applied_price: Number(e.target.value) })} className="h-8" /></div>
                  <div className="col-span-1 text-right">
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => removeItemRow(idx)} disabled={items.length <= 1}>
                      <Trash2 className="h-3 w-3 text-destructive" />
                    </Button>
                  </div>
                </div>
                );
              })}
              <div className="px-2 py-1.5 border-t">
                <Button size="sm" variant="outline" onClick={addItemRow}><Plus className="h-3 w-3 mr-1" /> Adicionar item</Button>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancelar</Button>
            <Button onClick={submitEntry} disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 mr-1 animate-spin" />} Aplicar Entrada
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
