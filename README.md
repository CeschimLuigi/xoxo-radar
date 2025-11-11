# XOXO — Radar de Vibes (React + Vite)

Aplicação web que mostra “hotspots” de vibes em tempo real no mapa (Leaflet), com dados persistidos no Firebase Firestore. Interface moderna com React e Tailwind.

### Tecnologias
- React 19 + Vite
- Tailwind CSS
- Leaflet
- Firebase (Firestore)
- Lucide Icons

## Como rodar
1. Instale as dependências:
   ```bash
   npm install
   ```
2. Crie o arquivo `.env` na raiz (veja o modelo em `.env.example`).
3. Rode o ambiente de desenvolvimento:
   ```bash
   npm run dev
   ```
4. Build de produção:
   ```bash
   npm run build
   ```
5. Preview do build:
   ```bash
   npm run preview
   ```

## Estrutura principal
- `src/App.jsx`: UI/UX da aplicação, mapa, filtros, formulário e integração com Firestore.
- `public/`: assets públicos.
- `vite.config.js`: configuração do Vite.

## Scripts
- `npm run dev`: ambiente de desenvolvimento
- `npm run build`: build de produção
- `npm run preview`: preview do build
- `npm run lint`: lint do projeto

## Notas de implementação
- O `firebaseConfig` agora usa `import.meta.env.VITE_*` em `src/App.jsx`.
- Listener em tempo real do Firestore com `onSnapshot`.
- Fallback para dados locais se Firestore estiver indisponível.

## Licença
Uso educacional/demonstração. Ajuste conforme sua necessidade.
