# Portfólio — Carlos Eduardo Pereira Alexandre

Portfólio pessoal estático em arquitetura modular orientada a dados (`data/portfolio.json`), pronto para publicação direta no **GitHub Pages** sem etapa de build.

## Estrutura do projeto

```text
portfolio/
├── index.html          # Estrutura semântica e modal lightbox (<dialog>)
├── .nojekyll           # Desativa processamento Jekyll no GitHub Pages
├── data/
│   └── portfolio.json  # Único ponto de edição para textos, contatos e projetos
├── css/
│   ├── tokens.css      # Paleta Floresta & Latão, tipografia e espaçamentos
│   ├── base.css        # Reset, acessibilidade, foco e animações
│   ├── sections.css    # Header, Hero, Projetos, Sobre e Contato
│   └── components.css  # Stage, carrossel, acordeão e lightbox integrado
├── js/
│   ├── main.js         # Inicialização e scroll reveal
│   ├── render.js       # Hidratação segura do DOM via portfolio.json
│   ├── carousel.js     # Controle de slides e swipe
│   ├── lightbox.js     # Lightbox acessível com teclado (← → Esc)
│   └── grid-canvas.js  # Grade arquitetônica interativa do Hero
└── media/              # Foto de perfil e imagens/prints dos projetos
```

## Como atualizar seu conteúdo depois

1. **Trocar sua foto:** salve sua foto em `media/` (ex.: `media/carlos.jpg`) e atualize `hero.portrait.src` em `data/portfolio.json`.
2. **Trocar ou adicionar prints de projetos:** adicione os arquivos PNG/JPG/WebP em `media/` e atualize o array `slides` dentro de `projects` em `data/portfolio.json`.
3. **Adicionar um novo projeto:** basta duplicar um objeto no array `projects` em `data/portfolio.json` (suporta `"layout": "desktop"` e `"layout": "mobile"`).

## Como rodar localmente

Como o projeto utiliza ES Modules e `fetch('data/portfolio.json')`, rode um servidor estático local na pasta `portfolio/`:

```powershell
python -m http.server 5500
```

Depois acesse `http://localhost:5500`.

## Publicação no GitHub Pages

1. Crie um repositório público no GitHub (ex.: `portfolio` em `https://github.com/CarlosA84/portfolio`).
2. Conecte o remoto e faça o push da branch `main`:
   ```powershell
   git remote add origin https://github.com/CarlosA84/portfolio.git
   git push -u origin main
   ```
3. No GitHub, acesse **Settings → Pages → Build and deployment**:
   - **Source:** `Deploy from a branch`
   - **Branch:** `main` / `/ (root)` → **Save**
4. Em cerca de 1 minuto o portfólio estará no ar em `https://carlosa84.github.io/portfolio/`.
