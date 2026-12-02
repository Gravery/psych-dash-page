// psychdash — site de apresentação
// Busca a release mais recente no GitHub e aponta os botões de download
// direto para o instalador .exe, mostrando a versão publicada.

const REPO = 'Gravery/psych-dash';
const RELEASES_PAGE = `https://github.com/${REPO}/releases/latest`;
const API_URL = `https://api.github.com/repos/${REPO}/releases/latest`;
const CACHE_KEY = 'psychdash:latest-release';
const CACHE_TTL = 10 * 60 * 1000; // a API sem autenticação permite 60 consultas/hora por IP

const readCache = () => {
  try {
    const raw = sessionStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const { at, data } = JSON.parse(raw);
    return Date.now() - at < CACHE_TTL ? data : null;
  } catch {
    return null;
  }
};

const writeCache = (data) => {
  try {
    sessionStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), data }));
  } catch {
    /* armazenamento indisponível: segue sem cache */
  }
};

/** Retorna { version, url, fileName, size, publishedAt } ou null. */
const fetchLatestRelease = async () => {
  const cached = readCache();
  if (cached) return cached;

  const res = await fetch(API_URL, { headers: { Accept: 'application/vnd.github+json' } });
  if (!res.ok) throw new Error(`GitHub respondeu ${res.status}`);
  const release = await res.json();

  // O CI publica o instalador NSIS ("PsychDash Setup X.Y.Z.exe"); ignora o .blockmap.
  const asset = (release.assets || []).find((a) => /\.exe$/i.test(a.name));
  const data = {
    version: String(release.tag_name || release.name || '').replace(/^v/i, ''),
    url: asset ? asset.browser_download_url : release.html_url || RELEASES_PAGE,
    fileName: asset ? asset.name : null,
    size: asset ? asset.size : null,
    publishedAt: release.published_at || null,
  };
  writeCache(data);
  return data;
};

const formatSize = (bytes) => `${(bytes / (1024 * 1024)).toLocaleString('pt-BR', { maximumFractionDigits: 0 })} MB`;
const formatDate = (iso) => new Date(iso).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' });

const applyRelease = (data) => {
  document.querySelectorAll('[data-download]').forEach((a) => {
    a.href = data.url;
    if (data.fileName) {
      a.setAttribute('download', data.fileName);
      a.setAttribute('aria-label', `${a.textContent.trim()}, versão ${data.version}, ${formatSize(data.size)}`);
    }
  });

  if (data.version) {
    document.querySelectorAll('[data-version]').forEach((el) => { el.textContent = data.version; });
    document.querySelectorAll('[data-version-badge]').forEach((el) => { el.hidden = false; });
  }

  const details = [
    data.fileName,
    data.size ? formatSize(data.size) : null,
    data.publishedAt ? `publicada em ${formatDate(data.publishedAt)}` : null,
  ].filter(Boolean).join(' · ');

  document.querySelectorAll('[data-asset-info]').forEach((el) => { el.textContent = details; });
  document.querySelectorAll('[data-version-line]').forEach((el) => {
    el.textContent = data.version ? `Versão ${data.version} · instalador .exe para Windows` : 'Instalador .exe para Windows';
  });
};

const showFallback = () => {
  // Sem acesso à API (limite, rede, nenhuma release): os botões levam à página de releases.
  document.querySelectorAll('[data-asset-info]').forEach((el) => {
    el.textContent = 'O download abre a página de versões no GitHub.';
  });
};

fetchLatestRelease().then(applyRelease).catch((err) => {
  console.warn('Não foi possível obter a release mais recente:', err);
  showFallback();
});

// Revela as seções ao rolar a página
const reveals = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('in');
        io.unobserve(e.target);
        // depois de aparecer, o atraso não pode atrasar o hover
        setTimeout(() => { e.target.style.transitionDelay = ''; }, 1200);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
  reveals.forEach((el, i) => {
    el.style.transitionDelay = `${(i % 4) * 70}ms`;
    io.observe(el);
  });
} else {
  reveals.forEach((el) => el.classList.add('in'));
}
