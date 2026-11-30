// @resumo: Gera docs/design-app/tokens.css a partir de mobile-tokens.json (fonte unica dos tokens do app mobile) e confere o contraste AA dos pares de cor; sai com erro se algum falhar.
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const pasta = join(raiz, 'docs', 'design-app')
const t = JSON.parse(readFileSync(join(pasta, 'mobile-tokens.json'), 'utf8'))

// ── contraste WCAG ──
const lum = (h) => {
  const c = [1, 3, 5]
    .map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
}
const razao = (a, b) => {
  const x = lum(a)
  const y = lum(b)
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)
}

// [cor, sobre, minimo]: 4.5 para texto, 3 para bordas de campo
const pares = [
  ['texto', 'fundo', 4.5], ['texto', 'superficie', 4.5],
  ['textoSuave', 'fundo', 4.5], ['textoSuave', 'superficie', 4.5],
  ['sobrePrimaria', 'primaria', 4.5], ['sobreDestaque', 'destaque', 4.5],
  ['sobrePerigo', 'perigo', 4.5], ['primaria', 'fundo', 4.5],
  ['perigo', 'fundo', 4.5], ['sucesso', 'fundo', 4.5], ['aviso', 'fundo', 4.5],
  ['destaque', 'fundo', 4.5], ['bordaForte', 'fundo', 3], ['bordaForte', 'superficie', 3],
]
let falhas = 0
for (const [nome, tema] of Object.entries(t.temas)) {
  for (const [a, b, min] of pares) {
    const v = razao(tema.cor[a], tema.cor[b])
    const ok = v >= min
    if (!ok) falhas++
    if (process.argv.includes('--verbose') || !ok) {
      console.log(`${nome.padEnd(10)} ${`${a}/${b}`.padEnd(28)} ${v.toFixed(2)} ${ok ? 'ok' : `FALHA (min ${min})`}`)
    }
  }
}

// ── tokens.css ──
const kebab = (s) => s.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`)
let css = '/* Gerado por scripts/design/gerar-tokens.mjs a partir de mobile-tokens.json. Nao edite a mao. */\n'
for (const [nome, tema] of Object.entries(t.temas)) {
  const sel = nome === 'espacial' ? ':root,\n[data-theme="espacial"]' : `[data-theme="${nome}"]`
  css += `${sel} {\n`
  for (const [k, v] of Object.entries(tema.cor)) css += `  --c-${kebab(k)}: ${v};\n`
  css += '}\n'
}
css += ':root {\n'
for (const [k, v] of Object.entries(t.espaco)) css += `  --s-${k}: ${v}px;\n`
for (const [k, v] of Object.entries(t.raio)) css += `  --r-${k}: ${v}px;\n`
for (const [k, v] of Object.entries(t.tipografia.escala)) {
  css += `  --t-${kebab(k)}-size: ${v.tamanho}px;\n  --t-${kebab(k)}-line: ${v.linha}px;\n`
  css += `  --t-${kebab(k)}-weight: ${v.peso === 'negrito' ? 700 : 400};\n`
}
css += `  --toque-min: ${t.alvoToque.minimo}px;\n`
css += '  --font: "Plus Jakarta Sans", system-ui, sans-serif;\n}\n'
writeFileSync(join(pasta, 'tokens.css'), css)

console.log(falhas ? `Contraste: ${falhas} par(es) abaixo do minimo.` : 'Contraste AA: todos os pares passam.')
console.log('tokens.css gerado.')
process.exit(falhas ? 1 : 0)
