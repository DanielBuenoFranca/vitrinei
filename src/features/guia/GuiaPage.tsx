// @resumo: Rota /guia: leva ao guia estático do projeto (public/guia/index.html) preservando ?query e #âncora (ex.: /guia#RN-115); sem Supabase.
import { useEffect } from "react";
import { useLocation } from "react-router-dom";

/** O guia é um site estático isolado (CSS/JS próprios): navegação completa, sem iframe,
 *  para as barras globais do app (carrinho, atenção, status) não ficarem por cima dele. */
const GuiaPage = () => {
  const { search, hash } = useLocation();
  const destino = `${import.meta.env.BASE_URL}guia/index.html${search}${hash}`;

  useEffect(() => {
    window.location.replace(destino);
  }, [destino]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background text-foreground">
      <p className="text-sm text-muted-foreground">
        Abrindo o guia do projeto…{" "}
        <a href={destino} className="text-primary underline hover:text-primary/90">
          Abrir agora
        </a>
      </p>
    </div>
  );
};

export default GuiaPage;
