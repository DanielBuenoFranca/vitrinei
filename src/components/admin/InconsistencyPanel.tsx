// @resumo: Painel admin de Inconsistências de cadastro: detecta e corrige prestadores, serviços e produtos com dados faltando (providers, dynamic_services, dynamic_products).
import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { AlertTriangle, CheckCircle2, Pencil, Trash2, Loader2, Sparkles, ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface Provider {
  id: number; name: string; type: string; segment: string[];
  phone: string | null; email: string | null; address: string | null; city: string | null;
  distance: string; rating: number; active: boolean; cpf_cnpj: string | null;
  created_at: string;
  user_id?: string | null;
}

interface DynamicService {
  id: number; service_id: number; name: string; segment: string;
  provider: string; provider_id: number | null; price: number; rating: number;
  distance: string; time: string; products: string[]; created_at: string;
  labor_cost?: number; linked_product_ids?: number[];
}

interface DynamicProduct {
  id: number; product_id: number; name: string; price: number;
  provider: string; provider_id: number | null; stock_type: string;
  rating: number; distance: string; tags: string[]; related_service_ids: number[];
  created_at: string;
}

interface Segment {
  id: number; name: string;
}

interface UserRole {
  user_id: string;
  role: string;
}

interface Issue {
  id: string;
  type: 'error' | 'warning';
  entity: 'Prestador' | 'Serviço' | 'Produto';
  entityId: number;
  entityName: string;
  message: string;
  action: 'edit' | 'delete' | 'auto_fix';
  tab: string;
  fieldName?: string;
  autoFixAction?: () => Promise<void>;
}

interface InconsistencyPanelProps {
  providers: Provider[];
  services: DynamicService[];
  products: DynamicProduct[];
  segments: Segment[];
  userRoles?: UserRole[];
  onEditProvider: (p: Provider, field?: string) => void;
  onEditService: (s: DynamicService, field?: string) => void;
  onEditProduct: (p: DynamicProduct, field?: string) => void;
  onDeleteService: (id: number) => void;
  onDeleteProduct: (id: number) => void;
  onRefresh?: () => void;
}

export function InconsistencyPanel({
  providers, services, products, segments, userRoles = [],
  onEditProvider, onEditService, onEditProduct,
  onDeleteService, onDeleteProduct, onRefresh
}: InconsistencyPanelProps) {
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' }>({ key: 'type', direction: 'asc' });
  const segmentNames = new Set(segments.map(s => s.name));
  const providerIds = new Set(providers.map(p => p.id));
  const providerNames = new Set(providers.map(p => p.name));

  const issues: Issue[] = [];

  // Providers issues
  providers.forEach(p => {
    if (p.user_id) {
      const isPrivileged = userRoles.some(r => r.user_id === p.user_id && ['admin', 'master'].includes(r.role));
      if (isPrivileged) {
        issues.push({ 
          id: `admin-store-${p.id}`,
          type: 'error', 
          entity: 'Prestador', 
          entityId: p.id, 
          entityName: p.name, 
          message: 'Usuário Admin/Master não pode ter loja pessoal. Remova o vínculo de prestador.', 
          action: 'auto_fix', 
          tab: 'providers',
          fieldName: 'adminLevel',
          autoFixAction: async () => {
            const { error } = await supabase.from('providers').update({ user_id: null }).eq('id', p.id);
            if (error) throw error;
            if (onRefresh) onRefresh();
          }
        });
      }
    }

    if (!p.segment || p.segment.length === 0) {
      issues.push({ 
        id: `provider-no-segment-${p.id}`,
        type: 'error', 
        entity: 'Prestador', 
        entityId: p.id, 
        entityName: p.name, 
        message: 'Sem segmento vinculado. É obrigatório selecionar ao menos um segmento.', 
        action: 'auto_fix', 
        tab: 'providers', 
        fieldName: 'segments',
        autoFixAction: async () => {
          const defaultSeg = segments.find(s => s.name === 'Negócio')?.name || segments[0]?.name || 'Geral';
          const { error } = await supabase.from('providers').update({ segment: [defaultSeg] }).eq('id', p.id);
          if (error) throw error;
          if (onRefresh) onRefresh();
        }
      });
    } else {
      p.segment.forEach((seg, sIdx) => {
        if (!segmentNames.has(seg)) {
          const parts = seg.split(/\s+/).filter(part => segmentNames.has(part));
          const hasFix = parts.length > 0;
          issues.push({ 
            id: `provider-invalid-segment-${p.id}-${sIdx}`,
            type: 'warning', 
            entity: 'Prestador', 
            entityId: p.id, 
            entityName: p.name, 
            message: `Segmento "${seg}" não existe no cadastro`, 
            action: hasFix ? 'auto_fix' : 'edit', 
            tab: 'providers', 
            fieldName: 'segments',
            autoFixAction: hasFix ? async () => {
              const newSegments = Array.from(new Set([
                ...p.segment.filter(s => s !== seg),
                ...parts
              ]));
              const { error } = await supabase.from('providers').update({ segment: newSegments }).eq('id', p.id);
              if (error) throw error;
              if (onRefresh) onRefresh();
            } : undefined
          });
        }
      });
    }

    if (!p.cpf_cnpj) {
      issues.push({ 
        id: `provider-no-cpf-${p.id}`,
        type: 'warning', 
        entity: 'Prestador', 
        entityId: p.id, 
        entityName: p.name, 
        message: 'Sem CPF/CNPJ cadastrado. Marcar como ISENTO ou informar documento.', 
        action: 'auto_fix', 
        tab: 'providers', 
        fieldName: 'cpfCnpj',
        autoFixAction: async () => {
          const { error } = await supabase.from('providers').update({ cpf_cnpj: 'ISENTO' }).eq('id', p.id);
          if (error) throw error;
          if (onRefresh) onRefresh();
        }
      });
    }

    if (!p.phone && !p.email) {
      issues.push({ id: `provider-no-contact-${p.id}`, type: 'warning', entity: 'Prestador', entityId: p.id, entityName: p.name, message: 'Sem telefone e sem email', action: 'edit', tab: 'providers', fieldName: 'phone' });
    }
  });

  // Services issues
  services.forEach(s => {
    if (!s.provider_id || !providerIds.has(s.provider_id)) {
      if (!providerNames.has(s.provider)) {
        issues.push({ id: `service-no-provider-${s.id}`, type: 'error', entity: 'Serviço', entityId: s.id, entityName: s.name, message: `Prestador "${s.provider}" não encontrado na base`, action: 'edit', tab: 'services', fieldName: 'provider' });
      }
    }
    if (!s.segment) {
      issues.push({ 
        id: `service-no-segment-${s.id}`,
        type: 'error', 
        entity: 'Serviço', 
        entityId: s.id, 
        entityName: s.name, 
        message: 'Sem segmento definido. É obrigatório vincular a um segmento.', 
        action: 'auto_fix', 
        tab: 'services', 
        fieldName: 'segment',
        autoFixAction: async () => {
          const prov = providers.find(p => p.id === s.provider_id);
          const defaultSeg = (prov?.segment && prov.segment.length > 0) 
            ? prov.segment[0] 
            : (segments.find(seg => seg.name === 'Negócio')?.name || segments[0]?.name || 'Geral');
          const { error } = await supabase.from('dynamic_services').update({ segment: defaultSeg }).eq('id', s.id);
          if (error) throw error;
          if (onRefresh) onRefresh();
        }
      });
    } else if (!segmentNames.has(s.segment)) {
      issues.push({ id: `service-invalid-segment-${s.id}`, type: 'warning', entity: 'Serviço', entityId: s.id, entityName: s.name, message: `Segmento "${s.segment}" não existe no cadastro`, action: 'edit', tab: 'services', fieldName: 'segment' });
    }
    if (s.price <= 0) {
      issues.push({ id: `service-invalid-price-${s.id}`, type: 'warning', entity: 'Serviço', entityId: s.id, entityName: s.name, message: 'Preço zerado ou negativo', action: 'edit', tab: 'services', fieldName: 'labor_cost' });
    }
    if (s.provider_id && !providerIds.has(s.provider_id)) {
      issues.push({ id: `service-orphan-${s.id}`, type: 'error', entity: 'Serviço', entityId: s.id, entityName: s.name, message: `provider_id=${s.provider_id} não existe (prestador excluído?)`, action: 'delete', tab: 'services' });
    }
  });

  // Products issues
  products.forEach(p => {
    if (!p.provider_id || !providerIds.has(p.provider_id)) {
      if (!providerNames.has(p.provider)) {
        issues.push({ id: `product-no-provider-${p.id}`, type: 'error', entity: 'Produto', entityId: p.id, entityName: p.name, message: `Prestador "${p.provider}" não encontrado na base`, action: 'edit', tab: 'products', fieldName: 'provider' });
      }
    }
    if (!p.tags || p.tags.length === 0) {
      issues.push({ 
        id: `product-no-tags-${p.id}`,
        type: 'warning', 
        entity: 'Produto', 
        entityId: p.id, 
        entityName: p.name, 
        message: 'Sem tags (dificulta busca)', 
        action: 'auto_fix', 
        tab: 'products', 
        fieldName: 'tags',
        autoFixAction: async () => {
          const prov = providers.find(prov => prov.id === p.provider_id);
          const defaultTags = prov?.segment && prov.segment.length > 0 ? prov.segment : ['Geral'];
          const { error } = await supabase.from('dynamic_products').update({ tags: defaultTags }).eq('id', p.id);
          if (error) throw error;
          if (onRefresh) onRefresh();
        }
      });
    }
    if (p.price <= 0) {
      issues.push({ id: `product-invalid-price-${p.id}`, type: 'warning', entity: 'Produto', entityId: p.id, entityName: p.name, message: 'Preço zerado ou negativo', action: 'edit', tab: 'products', fieldName: 'price' });
    }
    if (p.provider_id && !providerIds.has(p.provider_id)) {
      issues.push({ id: `product-orphan-${p.id}`, type: 'error', entity: 'Produto', entityId: p.id, entityName: p.name, message: `provider_id=${p.provider_id} não existe (prestador excluído?)`, action: 'delete', tab: 'products' });
    }
  });

  const errors = issues.filter(i => i.type === 'error');
  const warnings = issues.filter(i => i.type === 'warning');

  const [fixingId, setFixingId] = useState<string | null>(null);

  const handleAction = async (issue: Issue) => {
    if (issue.action === 'auto_fix' && issue.autoFixAction) {
      setFixingId(issue.id);
      try {
        await issue.autoFixAction();
        toast.success(`Correção automática aplicada para: ${issue.entityName}`);
      } catch (error: any) {
        toast.error(`Falha na correção automática: ${error.message}`);
      } finally {
        setFixingId(null);
      }
      return;
    }

    if (issue.entity === 'Prestador') {
      const p = providers.find(x => x.id === issue.entityId);
      if (p) onEditProvider(p, issue.fieldName);
    } else if (issue.entity === 'Serviço') {
      if (issue.action === 'delete') {
        onDeleteService(issue.entityId);
      } else {
        const s = services.find(x => x.id === issue.entityId);
        if (s) onEditService(s, issue.fieldName);
      }
    } else if (issue.entity === 'Produto') {
      if (issue.action === 'delete') {
        onDeleteProduct(issue.entityId);
      } else {
        const p = products.find(x => x.id === issue.entityId);
        if (p) onEditProduct(p, issue.fieldName);
      }
    }
  };

  const handleSort = (key: string) => {
    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc',
    }));
  };

  const SortIcon = ({ column }: { column: string }) => {
    if (sortConfig.key !== column) return <ArrowUpDown className="ml-1 h-3 w-3 opacity-30" />;
    return sortConfig.direction === 'asc' ? <ArrowUp className="ml-1 h-3 w-3" /> : <ArrowDown className="ml-1 h-3 w-3" />;
  };

  const sortedIssues = [...issues].sort((a, b) => {
    const aVal = String(a[sortConfig.key as keyof Issue] || '');
    const bVal = String(b[sortConfig.key as keyof Issue] || '');
    
    const modifier = sortConfig.direction === 'asc' ? 1 : -1;
    return aVal.localeCompare(bVal) * modifier;
  });

  if (issues.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <CheckCircle2 className="w-10 h-10 text-green-500 mx-auto mb-3" />
          <p className="font-semibold text-foreground">Nenhuma inconsistência encontrada</p>
          <p className="text-sm text-muted-foreground mt-1">Todos os relacionamentos e dados estão válidos.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-destructive" />
          Inconsistências Detectadas
        </CardTitle>
        <CardDescription>
          {errors.length} erro(s) crítico(s) e {warnings.length} aviso(s) encontrados nos cadastros.
        </CardDescription>
      </CardHeader>
      <CardContent className="p-0 overflow-hidden">
        <div className="flex items-center gap-4 px-6 py-2 border-t bg-muted/20">
          <span className="text-[10px] font-bold uppercase text-muted-foreground">Ordenar por:</span>
          <button onClick={() => handleSort('type')} className="flex items-center text-[10px] font-bold hover:text-primary transition-colors">
            Tipo <SortIcon column="type" />
          </button>
          <button onClick={() => handleSort('entity')} className="flex items-center text-[10px] font-bold hover:text-primary transition-colors">
            Entidade <SortIcon column="entity" />
          </button>
          <button onClick={() => handleSort('entityName')} className="flex items-center text-[10px] font-bold hover:text-primary transition-colors">
            Nome <SortIcon column="entityName" />
          </button>
        </div>
        <div className="admin-scroll-area max-h-[60vh] p-6 pt-2 space-y-2 border-t">
        {sortedIssues.map((issue) => (
          <div
            key={issue.id}
            className={`flex items-center gap-3 p-3 rounded-lg border ${
              issue.type === 'error'
                ? 'border-destructive/30 bg-destructive/5'
                : 'border-yellow-500/30 bg-yellow-500/5'
            }`}
          >
            <AlertTriangle className={`h-4 w-4 flex-shrink-0 ${
              issue.type === 'error' ? 'text-destructive' : 'text-yellow-500'
            }`} />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <Badge variant={issue.type === 'error' ? 'destructive' : 'secondary'} className="text-[10px]">
                  {issue.entity}
                </Badge>
                <span className="text-sm font-medium text-foreground truncate">{issue.entityName}</span>
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">{issue.message}</p>
            </div>
            <Button
              variant={issue.action === 'delete' ? 'destructive' : issue.action === 'auto_fix' ? 'default' : 'outline'}
              size="sm"
              className="flex-shrink-0 gap-1 text-xs h-7"
              onClick={() => handleAction(issue)}
              disabled={fixingId === issue.id}
            >
              {fixingId === issue.id ? (
                <><Loader2 className="w-3 h-3 animate-spin" /> Processando</>
              ) : issue.action === 'delete' ? (
                <><Trash2 className="w-3 h-3" /> Excluir</>
              ) : issue.action === 'auto_fix' ? (
                <><Sparkles className="w-3 h-3" /> Auto-Corrigir</>
              ) : (
                <><Pencil className="w-3 h-3" /> Corrigir</>
              )}
            </Button>
          </div>
        ))}
        </div>
      </CardContent>
    </Card>
  );
}