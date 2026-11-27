// @resumo: Painel Master de Leads: jornada indicação, cadastro, assinatura paga, primeira compra/venda e bônus liberado, com busca, abas, exportação e exclusão de leads (referrals).
// Painel Master de Leads — Jornada completa:
// Indicação → Cadastro → Assinatura paga → 1ª Compra/Venda → Bônus liberado.
import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import { TrendingUp, RefreshCw, Search, CheckCircle2, Circle, Link2, FileSpreadsheet, Trash2, Timer, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface Lead {
  id: string;
  referrer_id: string;
  referrer_name?: string;
  referred_id: string | null;
  referred_name: string | null;
  referred_email: string | null;
  referred_role: string | null;
  status: string;
  source: string;
  joined_at: string | null;
  created_at: string;
  expires_at: string | null;
  consumed_at: string | null;
  buyer_released: boolean;
  seller_released: boolean;
  bonus_released: boolean;
  total_paid: number;
  has_subscription: boolean;
  first_purchase_at: string | null;
  first_sale_at: string | null;
}

const Step = ({ done, label, sub }: { done: boolean; label: string; sub?: string | null }) => (
  <div className="flex items-center gap-1.5 min-w-0">
    {done ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" /> : <Circle className="w-3.5 h-3.5 text-muted-foreground shrink-0" />}
    <div className="min-w-0">
      <div className={`text-[11px] truncate ${done ? "text-foreground" : "text-muted-foreground"}`}>{label}</div>
      {sub && <div className="text-[9px] text-muted-foreground truncate">{sub}</div>}
    </div>
  </div>
);

// Formata "tempo restante" curto: 23h 12m, 45m, 12s, ou "expirado"
function formatRemaining(expiresAt: string | null, nowMs: number): { text: string; expired: boolean } {
  if (!expiresAt) return { text: "—", expired: false };
  const diff = new Date(expiresAt).getTime() - nowMs;
  if (diff <= 0) return { text: "expirado", expired: true };
  const h = Math.floor(diff / 3_600_000);
  const m = Math.floor((diff % 3_600_000) / 60_000);
  if (h >= 1) return { text: `${h}h ${m}m`, expired: false };
  const s = Math.floor((diff % 60_000) / 1000);
  if (m >= 1) return { text: `${m}m ${s}s`, expired: false };
  return { text: `${s}s`, expired: false };
}

export function LeadsJourneyPanel() {
  const [rows, setRows] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState("");
  const [sourceFilter, setSourceFilter] = useState<"all" | "link" | "import">("all");
  const [now, setNow] = useState(Date.now());
  const [expiring, setExpiring] = useState(false);

  // Tick every 30s to refresh countdowns
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(t);
  }, []);

  const load = async () => {
    setLoading(true);
    // Filtra fora os já expirados (status='expired') e os pendentes não consumidos cuja data já passou.
    const nowIso = new Date().toISOString();
    const { data: refs } = await supabase
      .from("referrals")
      .select("id, referrer_id, referred_id, referred_name, referred_email, referred_role, status, source, joined_at, created_at, expires_at, consumed_at, buyer_released, seller_released, bonus_released, total_paid")
      .neq("status", "expired")
      .order("created_at", { ascending: false })
      .limit(300);

    // Esconde também os "vencidos" no cliente (ainda não marcados como expired) que nunca viraram cadastro.
    const visibleRefs = (refs || []).filter((r: any) => {
      if (r.referred_id) return true; // já cadastrou — mantém histórico
      if (!r.expires_at) return true;
      return new Date(r.expires_at).getTime() > Date.now();
    });

    const list = visibleRefs as any[];
    const referrerIds = [...new Set(list.map((r) => r.referrer_id))];
    const referredIds = list.map((r) => r.referred_id).filter(Boolean) as string[];

    const [{ data: profiles }, { data: subs }, { data: txs }] = await Promise.all([
      supabase.from("profiles").select("user_id, display_name").in("user_id", referrerIds.length ? referrerIds : ["00000000-0000-0000-0000-000000000000"]),
      referredIds.length
        ? supabase.from("subscriptions").select("user_id, status").eq("status", "active").in("user_id", referredIds)
        : Promise.resolve({ data: [] as any[] }),
      referredIds.length
        ? supabase.from("wallet_transactions").select("user_id, type, created_at").in("user_id", referredIds).in("type", ["purchase", "sale_credit", "subscription_payment"])
        : Promise.resolve({ data: [] as any[] }),
    ]);

    const nameMap: Record<string, string> = {};
    (profiles || []).forEach((p: any) => { nameMap[p.user_id] = p.display_name || "Sem nome"; });
    const subSet = new Set((subs || []).map((s: any) => s.user_id));
    const firstByType: Record<string, { purchase?: string; sale?: string }> = {};
    (txs || []).forEach((t: any) => {
      const key = t.user_id;
      if (!firstByType[key]) firstByType[key] = {};
      if (t.type === "purchase" || t.type === "subscription_payment") {
        if (!firstByType[key].purchase || t.created_at < firstByType[key].purchase!) firstByType[key].purchase = t.created_at;
      } else if (t.type === "sale_credit") {
        if (!firstByType[key].sale || t.created_at < firstByType[key].sale!) firstByType[key].sale = t.created_at;
      }
    });

    const enriched: Lead[] = list.map((r) => ({
      ...r,
      referrer_name: nameMap[r.referrer_id] || r.referrer_id?.slice(0, 6) || "—",
      has_subscription: !!(r.referred_id && subSet.has(r.referred_id)),
      first_purchase_at: r.referred_id ? firstByType[r.referred_id]?.purchase ?? null : null,
      first_sale_at: r.referred_id ? firstByType[r.referred_id]?.sale ?? null : null,
    }));
    setRows(enriched);
    setNow(Date.now());
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const isUnconfirmed = (r: Lead) => !r.referred_id && !r.consumed_at;

  const expireOne = async (lead: Lead) => {
    const { error } = await supabase
      .from("referrals")
      .update({ status: "expired", expires_at: new Date().toISOString() })
      .eq("id", lead.id);
    if (error) {
      toast.error("Erro ao expirar convite: " + error.message);
      return;
    }
    toast.success(`Convite expirado. ${lead.referrer_name} pode gerar um novo link/chave.`);
    setRows((prev) => prev.filter((r) => r.id !== lead.id));
  };

  const expireAllPending = async () => {
    setExpiring(true);
    try {
      const ids = rows.filter(isUnconfirmed).map((r) => r.id);
      if (ids.length === 0) {
        toast.info("Não há convites pendentes para expirar.");
        return;
      }
      const { error } = await supabase
        .from("referrals")
        .update({ status: "expired", expires_at: new Date().toISOString() })
        .in("id", ids);
      if (error) throw error;
      toast.success(`${ids.length} convite(s) expirado(s). Os indicadores podem gerar novos links.`);
      setRows((prev) => prev.filter((r) => !ids.includes(r.id)));
    } catch (e: any) {
      toast.error("Erro: " + (e.message || "desconhecido"));
    } finally {
      setExpiring(false);
    }
  };

  const filtered = rows.filter((r) => {
    if (sourceFilter !== "all" && (r.source || "link") !== sourceFilter) return false;
    if (!filter) return true;
    const q = filter.toLowerCase();
    return [r.referred_name, r.referred_email, r.referrer_name, r.status].some((v) => (v || "").toString().toLowerCase().includes(q));
  });

  const pendingCount = rows.filter(isUnconfirmed).length;
  const fmt = (d: string | null) => (d ? new Date(d).toLocaleDateString("pt-BR") : null);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-3 flex-wrap">
        <div>
          <CardTitle className="text-base flex items-center gap-2"><TrendingUp className="h-4 w-4" /> Painel Master de Leads</CardTitle>
          <CardDescription>Jornada completa: Indicação → Cadastro → Assinatura paga → 1ª compra/venda → Bônus liberado. Convites expirados são removidos da lista.</CardDescription>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Tabs value={sourceFilter} onValueChange={(v) => setSourceFilter(v as any)}>
            <TabsList className="h-8">
              <TabsTrigger value="all" className="text-xs h-6">Todos</TabsTrigger>
              <TabsTrigger value="link" className="text-xs h-6"><Link2 className="h-3 w-3 mr-1" />Link</TabsTrigger>
              <TabsTrigger value="import" className="text-xs h-6"><FileSpreadsheet className="h-3 w-3 mr-1" />Importação</TabsTrigger>
            </TabsList>
          </Tabs>
          <div className="relative">
            <Search className="h-3 w-3 absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Filtrar..." className="pl-7 h-8 w-48" />
          </div>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button size="sm" variant="destructive" disabled={expiring || pendingCount === 0} aria-label="Expirar todos os convites pendentes">
                <Trash2 className="h-3 w-3 mr-1" /> Limpar pendentes ({pendingCount})
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Expirar todos os convites pendentes?</AlertDialogTitle>
                <AlertDialogDescription>
                  Isso invalidará {pendingCount} convite(s) não confirmado(s) (links, chaves, etc.). Os convidados não poderão mais usar esses convites. Os indicadores precisarão gerar novos convites para retomar a jornada e liberar bônus.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                <AlertDialogAction onClick={expireAllPending}>Expirar tudo</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
          <Button size="sm" variant="outline" onClick={load} disabled={loading} aria-label="Atualizar lista">
            <RefreshCw className={`h-3 w-3 mr-1 ${loading ? "animate-spin" : ""}`} /> Atualizar
          </Button>
        </div>
      </CardHeader>
      <CardContent className="p-0 overflow-hidden">
        <Table wrapperClassName="admin-scroll-area max-h-[65vh] border-t">
          <TableHeader className="sticky top-0 z-10 bg-background shadow-sm">
            <TableRow>
              <TableHead>Indicador</TableHead>
              <TableHead>Indicado</TableHead>
              <TableHead>Origem</TableHead>
              <TableHead>Perfil</TableHead>
              <TableHead>Expira em</TableHead>
              <TableHead className="min-w-[760px]">Jornada</TableHead>
              <TableHead className="text-right">Pago (R$)</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((r) => {
              const profileLabel = r.referred_role === "mixed" ? "Bônus Extra" : r.referred_role === "provider" ? "Prestador" : r.referred_role === "client" ? "Comprador" : (r.referred_role || "—");
              const isMixed = r.referred_role === "mixed" || r.referred_role === "provider";
              const unconfirmed = isUnconfirmed(r);
              const remaining = unconfirmed ? formatRemaining(r.expires_at, now) : { text: "—", expired: false };
              const isUrgent = unconfirmed && r.expires_at && (new Date(r.expires_at).getTime() - now) < 3_600_000;
              return (
                <TableRow key={r.id}>
                  <TableCell className="text-xs font-medium">{r.referrer_name}</TableCell>
                  <TableCell className="text-xs">
                    <div className="font-medium">{r.referred_name || "—"}</div>
                    <div className="text-[10px] text-muted-foreground">{r.referred_email || ""}</div>
                  </TableCell>
                  <TableCell>
                    {(r.source || "link") === "import" ? (
                      <Badge variant="outline" className="text-[9px] border-amber-500/50 text-amber-600 dark:text-amber-400"><FileSpreadsheet className="h-3 w-3 mr-1" />Importação</Badge>
                    ) : (
                      <Badge variant="outline" className="text-[9px] border-emerald-500/50 text-emerald-600 dark:text-emerald-400"><Link2 className="h-3 w-3 mr-1" />Link</Badge>
                    )}
                  </TableCell>
                  <TableCell><Badge variant="outline" className="text-[9px]">{profileLabel}</Badge></TableCell>
                  <TableCell>
                    {unconfirmed ? (
                      <Badge variant="outline" className={`text-[10px] gap-1 ${isUrgent ? "border-destructive/60 text-destructive" : "border-amber-500/50 text-amber-600 dark:text-amber-400"}`}>
                        {isUrgent ? <AlertCircle className="h-3 w-3" /> : <Timer className="h-3 w-3" />}
                        {remaining.text}
                      </Badge>
                    ) : (
                      <span className="text-[10px] text-muted-foreground">—</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-4 items-center min-w-[700px]">
                      <Step done={true} label="Indicação" sub={fmt(r.created_at)} />
                      <Step done={!!r.referred_id} label="Cadastro" sub={fmt(r.joined_at)} />
                      <Step done={r.has_subscription} label="Assinatura" sub={r.has_subscription ? "ativa" : null} />
                      <Step done={!!r.first_purchase_at || !!r.first_sale_at} label={isMixed ? "1ª compra/venda" : "1ª compra"} sub={fmt(r.first_purchase_at || r.first_sale_at)} />
                      {(r.source || "link") === "import" ? (
                        <Step done={false} label="Bônus liberado" sub="sem bônus (importação)" />
                      ) : (
                        <Step done={r.bonus_released || r.status === "activated"} label="Bônus liberado" sub={r.status} />
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="text-right tabular-nums text-xs">{Number(r.total_paid || 0).toFixed(2)}</TableCell>
                  <TableCell className="text-right">
                    {unconfirmed ? (
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button size="icon" variant="ghost" className="h-7 w-7 text-destructive" aria-label="Expirar este convite">
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Expirar este convite?</AlertDialogTitle>
                            <AlertDialogDescription>
                              O convite para <strong>{r.referred_name || r.referred_email || "este indicado"}</strong> será invalidado. {r.referrer_name} deverá gerar um novo convite para reabrir a jornada de bonificação.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancelar</AlertDialogCancel>
                            <AlertDialogAction onClick={() => expireOne(r)}>Expirar</AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    ) : (
                      <span className="text-[10px] text-muted-foreground">—</span>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
            {filtered.length === 0 && !loading && (
              <TableRow><TableCell colSpan={8} className="text-center text-sm text-muted-foreground py-8">Nenhum lead ativo encontrado.</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
