import type { ResearchOutput } from './types'

export interface TemplateFile {
  path: string
  content: string
}

function htmlTemplate(config: ResearchOutput): string {
  const { brand } = config
  const featuresHtml = brand.features
    .map(
      (f) => `
    <div class="feature-card">
      <h3>${f.title}</h3>
      <p>${f.description}</p>
    </div>`,
    )
    .join('')

  const pricingHtml = brand.pricing
    .map(
      (tier) => `
    <div class="pricing-card">
      <h3>${tier.name}</h3>
      <div class="price">$${tier.price}<span>/mo</span></div>
      <ul>
        ${tier.features.map((f) => `<li>✓ ${f}</li>`).join('')}
      </ul>
      <a href="#" class="cta-btn">${brand.cta_text}</a>
    </div>`,
    )
    .join('')

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${brand.name} — ${brand.tagline}</title>
  <meta name="description" content="${brand.description}" />
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: #0a0a0b;
      color: #fafafa;
      line-height: 1.6;
    }
    .container { max-width: 1100px; margin: 0 auto; padding: 0 24px; }
    header {
      display: flex; justify-content: space-between; align-items: center;
      padding: 20px 0; border-bottom: 1px solid #1f1f23;
    }
    .logo { font-size: 1.25rem; font-weight: 700; color: ${brand.primary_color}; }
    nav a {
      margin-left: 24px; color: #a1a1aa; text-decoration: none; font-size: 0.875rem;
    }
    nav a:hover { color: #fafafa; }
    .hero {
      text-align: center; padding: 100px 0 80px;
    }
    .hero h1 {
      font-size: 3rem; font-weight: 800; margin-bottom: 16px;
      background: linear-gradient(to right, #fafafa, ${brand.primary_color});
      -webkit-background-clip: text; -webkit-text-fill-color: transparent;
    }
    .hero p {
      font-size: 1.125rem; color: #a1a1aa; max-width: 600px; margin: 0 auto 32px;
    }
    .hero-btn {
      display: inline-block; padding: 14px 32px;
      background: ${brand.primary_color}; color: white;
      border-radius: 8px; text-decoration: none; font-weight: 600;
      transition: opacity 0.2s;
    }
    .hero-btn:hover { opacity: 0.9; }
    .features {
      padding: 80px 0; border-top: 1px solid #1f1f23;
    }
    .features h2, .pricing h2 {
      text-align: center; font-size: 2rem; margin-bottom: 48px;
    }
    .grid {
      display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 24px;
    }
    .feature-card {
      padding: 24px; border: 1px solid #1f1f23; border-radius: 12px;
      background: #121214;
    }
    .feature-card h3 { margin-bottom: 8px; font-size: 1.125rem; }
    .feature-card p { color: #a1a1aa; font-size: 0.875rem; }
    .pricing {
      padding: 80px 0; border-top: 1px solid #1f1f23;
    }
    .pricing-grid {
      display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 24px; max-width: 700px; margin: 0 auto;
    }
    .pricing-card {
      padding: 32px; border: 1px solid #1f1f23; border-radius: 12px;
      background: #121214; text-align: center;
    }
    .price {
      font-size: 2.5rem; font-weight: 800; margin: 16px 0;
    }
    .price span {
      font-size: 1rem; font-weight: 400; color: #a1a1aa;
    }
    .pricing-card ul {
      list-style: none; margin: 24px 0; text-align: left;
    }
    .pricing-card li {
      padding: 8px 0; font-size: 0.875rem; color: #a1a1aa;
    }
    .cta-btn {
      display: block; padding: 12px; border-radius: 8px;
      background: ${brand.primary_color}; color: white;
      text-decoration: none; font-weight: 600; transition: opacity 0.2s;
    }
    .cta-btn:hover { opacity: 0.9; }
    footer {
      text-align: center; padding: 40px 0; border-top: 1px solid #1f1f23;
      color: #52525b; font-size: 0.875rem;
    }
    @media (max-width: 640px) {
      .hero h1 { font-size: 2rem; }
      nav a { margin-left: 16px; }
    }
  </style>
</head>
<body>
  <div class="container">
    <header>
      <div class="logo">${brand.name}</div>
      <nav>
        <a href="#features">Features</a>
        <a href="#pricing">Pricing</a>
      </nav>
    </header>

    <section class="hero">
      <h1>${brand.tagline}</h1>
      <p>${brand.description}</p>
      <a href="#" class="hero-btn">${brand.cta_text}</a>
    </section>

    <section id="features" class="features">
      <h2>Everything you need</h2>
      <div class="grid">${featuresHtml}</div>
    </section>

    <section id="pricing" class="pricing">
      <h2>Simple pricing</h2>
      <div class="pricing-grid">${pricingHtml}</div>
    </section>

    <footer>
      <p>&copy; ${new Date().getFullYear()} ${brand.name}. All rights reserved.</p>
    </footer>
  </div>
</body>
</html>`
}

export function generateSiteFiles(config: ResearchOutput): TemplateFile[] {
  return [
    {
      path: 'index.html',
      content: htmlTemplate(config),
    },
  ]
}
