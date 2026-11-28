# @resumo: Imagem Docker do frontend em 4 estágios: deps, dev (Vite com hot reload na 8080), build (VITE_* por ARG) e prod (nginx servindo dist com fallback SPA).
# Uso: veja docker-compose.yml e `npm run local:up`.

FROM node:20-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
# --ignore-scripts: o `prepare` roda `git config` (sem git na imagem) e o postinstall da CLI do Supabase baixa um binário inútil aqui.
RUN npm ci --ignore-scripts

# Desenvolvimento: código vem por bind mount (docker-compose.yml). As VITE_* vêm do env_file em runtime.
FROM deps AS dev
ENV NODE_ENV=development
# Configs (vite, tsconfig, tailwind...) ficam na imagem; src/ e public/ são sobrepostos por bind mount.
COPY . .
EXPOSE 8080
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0", "--port", "8080"]

# Build estático. As VITE_* entram no bundle em tempo de build, por isso são ARG.
FROM deps AS build
ARG VITE_SUPABASE_URL
ARG VITE_SUPABASE_PUBLISHABLE_KEY
ARG VITE_SUPABASE_PROJECT_ID=local
COPY . .
RUN npm run build

# Produção/preview: só arquivos estáticos.
FROM nginx:1.27-alpine AS prod
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
