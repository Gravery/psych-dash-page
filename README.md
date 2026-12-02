# psychdash — site

Site de apresentação do [psychdash](https://github.com/Gravery/psych-dash), app de desktop para psicólogas e psicólogos.

HTML, CSS e JavaScript puros, sem build.

## Download sempre atualizado

`assets/main.js` consulta a API do GitHub (`/repos/Gravery/psych-dash/releases/latest`) quando a página abre:

- os botões com `data-download` passam a apontar direto para o instalador `.exe` da release mais recente;
- a versão (tag da release, sem o `v`) aparece onde houver `data-version` e `data-version-line`;
- nome, tamanho e data do arquivo aparecem em `data-asset-info`.

Se a API não responder (sem rede ou limite de 60 consultas por hora por IP), os botões continuam levando à página de releases. A resposta fica em cache na sessão por 10 minutos.

Para apontar para outro repositório, troque `REPO` no topo de `assets/main.js` e os `href` de fallback no `index.html`.

## Rodar localmente

```bash
python -m http.server 4173
```

Abra http://127.0.0.1:4173. Abrir o `index.html` direto do disco também funciona, mas alguns navegadores bloqueiam a consulta à API em `file://`.

## Publicar

O workflow `.github/workflows/pages.yml` publica no GitHub Pages a cada push na `main`. Ative em **Settings › Pages › Source: GitHub Actions**.
