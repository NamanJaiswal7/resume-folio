/**
 * Resume Portfolio - Application Logic
 * 
 * Clean ES6+ JavaScript for rendering resume data from JSON.
 * All content including SEO is dynamically generated from resume.json.
 */

const Resume = {
  /**
   * Initialize the application
   */
  async init() {
    try {
      const data = await this.loadData();
      this.applyTheme(data.meta?.theme);
      this.injectSEO(data);
      this.render(data);
      this.setCurrentYear();
      this.initThemeToggle();
      this.initIcons();
    } catch (error) {
      console.error('Failed to initialize resume:', error);
      this.showError();
    }
  },

  /**
   * Load resume data from JSON file
   */
  async loadData() {
    const response = await fetch('./data/resume.json');
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: Failed to load resume data`);
    }
    return response.json();
  },

  /**
   * Inject all SEO meta tags dynamically
   */
  injectSEO(data) {
    const { meta, header, about, skills } = data;
    const name = header?.name || 'Portfolio';
    const roles = header?.roles?.join(', ') || header?.title || '';
    const description = about?.summary?.substring(0, 160) || '';
    const siteUrl = meta?.siteUrl || window.location.origin;
    const ogImage = meta?.ogImage ? `${siteUrl}${meta.ogImage}` : '';
    const twitterHandle = meta?.twitterHandle || '';
    const keywords = [
      name,
      ...(header?.roles || []),
      ...(skills?.primary || []),
      header?.location
    ].filter(Boolean).join(', ');

    // Page title
    const title = `${name} | ${roles}`;
    document.title = title;

    // Helper to set/create meta tags
    const setMeta = (name, content, property = false) => {
      if (!content) return;
      const attr = property ? 'property' : 'name';
      let el = document.querySelector(`meta[${attr}="${name}"]`);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, name);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    // Primary meta tags
    setMeta('title', title);
    setMeta('description', description);
    setMeta('keywords', keywords);
    setMeta('author', name);
    setMeta('language', meta?.language || 'en');

    // Open Graph
    setMeta('og:type', 'website', true);
    setMeta('og:url', siteUrl, true);
    setMeta('og:title', title, true);
    setMeta('og:description', description, true);
    setMeta('og:image', ogImage, true);
    setMeta('og:site_name', `${name} Portfolio`, true);

    // Twitter Card
    setMeta('twitter:card', 'summary_large_image');
    setMeta('twitter:url', siteUrl);
    setMeta('twitter:title', title);
    setMeta('twitter:description', description);
    setMeta('twitter:image', ogImage);
    if (twitterHandle) {
      setMeta('twitter:creator', twitterHandle);
    }

    // Canonical URL
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', siteUrl);

    // Theme color
    setMeta('theme-color', '#6366f1');

    // Inject JSON-LD structured data
    this.injectStructuredData(data);

    // Update HTML lang attribute
    document.documentElement.lang = meta?.language || 'en';
  },

  /**
   * Inject JSON-LD structured data for rich snippets
   */
  injectStructuredData(data) {
    const { meta, header, about, skills, education } = data;
    const siteUrl = meta?.siteUrl || window.location.origin;

    // Person schema
    const personSchema = {
      '@context': 'https://schema.org',
      '@type': 'Person',
      name: header?.name,
      url: siteUrl,
      image: header?.photo,
      jobTitle: header?.roles?.[0] || header?.title,
      description: about?.summary,
      knowsAbout: skills?.primary || [],
      sameAs: Object.values(header?.social || {}).filter(Boolean),
      address: header?.location ? {
        '@type': 'PostalAddress',
        addressLocality: header.location
      } : undefined,
      alumniOf: education?.map(edu => ({
        '@type': 'CollegeOrUniversity',
        name: edu.institution
      })) || []
    };

    // WebSite schema
    const websiteSchema = {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: `${header?.name} Portfolio`,
      url: siteUrl,
      description: about?.summary,
      author: {
        '@type': 'Person',
        name: header?.name
      }
    };

    // Remove existing and inject new
    document.querySelectorAll('script[type="application/ld+json"]').forEach(el => el.remove());

    const injectSchema = (schema) => {
      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.textContent = JSON.stringify(schema, null, 0);
      document.head.appendChild(script);
    };

    injectSchema(personSchema);
    injectSchema(websiteSchema);
  },

  /**
   * Apply theme based on configuration or saved preference
   */
  applyTheme(defaultTheme = 'light') {
    const savedTheme = localStorage.getItem('theme') || defaultTheme;
    document.documentElement.setAttribute('data-theme', savedTheme);
  },

  /**
   * Initialize theme toggle functionality
   */
  initThemeToggle() {
    const toggle = document.getElementById('theme-toggle');
    if (!toggle) return;

    toggle.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme');
      const next = current === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem('theme', next);
      this.initIcons();
    });
  },

  /**
   * Initialize Lucide icons
   */
  initIcons() {
    if (typeof lucide !== 'undefined') {
      lucide.createIcons();
    }
  },

  /**
   * Render all sections
   */
  render(data) {
    this.renderHeader(data.header);
    this.renderAbout(data.about);
    this.renderExperience(data.experience);
    this.renderProjects(data.projects);
    this.renderSkills(data.skills);
    this.renderEducation(data.education);
    this.renderFooter(data.header);
  },

  /**
   * Render hero/header section
   */
  renderHeader(header) {
    if (!header) return;

    const { name, title, roles, tagline, photo, location, email, phone, social } = header;

    // Photo
    const photoEl = document.getElementById('hero-photo');
    if (photoEl && photo) {
      photoEl.innerHTML = `<img src="${this.escapeHtml(photo)}" alt="${this.escapeHtml(name)}" class="hero__photo">`;
    }

    // Name
    this.setTextContent('hero-name', name);

    // Roles (supports both single title and array of roles)
    const titleEl = document.getElementById('hero-title');
    if (titleEl) {
      if (roles && Array.isArray(roles)) {
        titleEl.innerHTML = roles.map(r => `<span class="hero__role">${this.escapeHtml(r)}</span>`).join('<span class="hero__role-separator">•</span>');
      } else if (title) {
        titleEl.textContent = title;
      }
    }

    // Tagline
    this.setTextContent('hero-tagline', tagline);

    // Contact info
    const contactEl = document.getElementById('hero-contact');
    if (contactEl) {
      const contactItems = [];
      if (location) contactItems.push(this.createContactItem('map-pin', location));
      if (email) contactItems.push(this.createContactItem('mail', email, `mailto:${email}`));
      if (phone) contactItems.push(this.createContactItem('phone', phone, `tel:${phone}`));
      contactEl.innerHTML = contactItems.join('');
    }

    // Social links
    const socialEl = document.getElementById('hero-social');
    if (socialEl && social) {
      socialEl.innerHTML = this.createSocialLinks(social);
    }
  },

  /**
   * Create contact item HTML with Lucide icons
   */
  createContactItem(icon, text, href = null) {
    const iconHtml = `<i data-lucide="${icon}"></i>`;
    if (href) {
      return `<a href="${href}" class="hero__contact-item">${iconHtml} ${this.escapeHtml(text)}</a>`;
    }
    return `<span class="hero__contact-item">${iconHtml} ${this.escapeHtml(text)}</span>`;
  },

  /**
   * Create social links HTML with Lucide icons
   */
  createSocialLinks(social) {
    const iconMap = {
      linkedin: 'linkedin',
      github: 'github',
      twitter: 'twitter',
      website: 'globe'
    };

    return Object.entries(social)
      .filter(([_, url]) => url)
      .map(([platform, url]) => `
        <a href="${url}" target="_blank" rel="noopener noreferrer" class="hero__social-link" aria-label="${platform}">
          <i data-lucide="${iconMap[platform] || 'link'}"></i>
        </a>
      `).join('');
  },

  /**
   * Render about section
   */
  renderAbout(about) {
    if (!about?.summary) return;
    this.setTextContent('about-content', about.summary);
  },

  /**
   * Render experience section
   */
  renderExperience(experience) {
    if (!experience?.length) return;

    const container = document.getElementById('experience-list');
    if (!container) return;

    container.innerHTML = experience.map(exp => `
      <article class="experience-item">
        <header class="experience-item__header">
          <h3 class="experience-item__role">${this.escapeHtml(exp.role)}</h3>
          <p class="experience-item__company">${this.escapeHtml(exp.company)}</p>
          <div class="experience-item__meta">
            ${exp.location ? `<span class="experience-item__meta-item"><i data-lucide="map-pin"></i> ${this.escapeHtml(exp.location)}</span>` : ''}
            ${exp.duration ? `<span class="experience-item__meta-item"><i data-lucide="calendar"></i> ${this.escapeHtml(exp.duration)}</span>` : ''}
          </div>
        </header>
        ${exp.highlights?.length ? `
          <ul class="experience-item__highlights">
            ${exp.highlights.map(h => `<li>${this.escapeHtml(h)}</li>`).join('')}
          </ul>
        ` : ''}
      </article>
    `).join('');
  },

  /**
   * Render projects section
   */
  renderProjects(projects) {
    if (!projects?.length) return;

    const container = document.getElementById('projects-list');
    if (!container) return;

    container.innerHTML = projects.map(project => `
      <article class="project-card">
        <header class="project-card__header">
          <h3 class="project-card__name">${this.escapeHtml(project.name)}</h3>
          ${project.link ? `
            <a href="${project.link}" target="_blank" rel="noopener noreferrer" class="project-card__link" aria-label="View project">
              <i data-lucide="external-link"></i>
            </a>
          ` : ''}
        </header>
        <p class="project-card__description">${this.escapeHtml(project.description)}</p>
        ${project.tech?.length ? `
          <div class="project-card__tech">
            ${project.tech.map(t => `<span class="project-card__tech-tag">${this.escapeHtml(t)}</span>`).join('')}
          </div>
        ` : ''}
      </article>
    `).join('');
  },

  /**
   * Render skills section
   */
  renderSkills(skills) {
    if (!skills) return;

    const container = document.getElementById('skills-content');
    if (!container) return;

    const groups = [];

    if (skills.primary?.length) {
      groups.push(`
        <div class="skills-group">
          <h3 class="skills-group__title">Primary</h3>
          <div class="skills-group__list">
            ${skills.primary.map(s => `<span class="skill-tag skill-tag--primary">${this.escapeHtml(s)}</span>`).join('')}
          </div>
        </div>
      `);
    }

    if (skills.secondary?.length) {
      groups.push(`
        <div class="skills-group">
          <h3 class="skills-group__title">Secondary</h3>
          <div class="skills-group__list">
            ${skills.secondary.map(s => `<span class="skill-tag">${this.escapeHtml(s)}</span>`).join('')}
          </div>
        </div>
      `);
    }

    container.innerHTML = groups.join('');
  },

  /**
   * Render education section
   */
  renderEducation(education) {
    if (!education?.length) return;

    const container = document.getElementById('education-list');
    if (!container) return;

    container.innerHTML = education.map(edu => `
      <article class="education-item">
        <h3 class="education-item__degree">${this.escapeHtml(edu.degree)}</h3>
        <p class="education-item__institution">${this.escapeHtml(edu.institution)}</p>
        <p class="education-item__year"><i data-lucide="calendar"></i> ${this.escapeHtml(edu.year)}</p>
        ${edu.achievements?.length ? `
          <ul class="education-item__achievements">
            ${edu.achievements.map(a => `<li><i data-lucide="check-circle-2"></i> ${this.escapeHtml(a)}</li>`).join('')}
          </ul>
        ` : ''}
      </article>
    `).join('');
  },

  /**
   * Render footer with dynamic name
   */
  renderFooter(header) {
    const footer = document.getElementById('footer');
    if (footer && header?.name) {
      footer.innerHTML = `<p>© <span id="current-year">${new Date().getFullYear()}</span> ${this.escapeHtml(header.name)} • Built with <i data-lucide="heart" class="footer__heart"></i></p>`;
    }
  },

  /**
   * Set current year in footer
   */
  setCurrentYear() {
    const yearEl = document.getElementById('current-year');
    if (yearEl) {
      yearEl.textContent = new Date().getFullYear();
    }
  },

  /**
   * Utility: Set text content by ID
   */
  setTextContent(id, text) {
    const el = document.getElementById(id);
    if (el && text) {
      el.textContent = text;
    }
  },

  /**
   * Utility: Escape HTML to prevent XSS
   */
  escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  },

  /**
   * Show error message
   */
  showError() {
    const container = document.querySelector('.container');
    if (container) {
      container.innerHTML = `
        <div style="text-align: center; padding: 4rem 1rem;">
          <h1 style="color: #ef4444; margin-bottom: 1rem;">⚠️ Unable to load resume</h1>
          <p style="color: #6b7280;">Please ensure <code>data/resume.json</code> exists and is valid JSON.</p>
        </div>
      `;
    }
  }
};

// Initialize on DOM ready
document.addEventListener('DOMContentLoaded', () => Resume.init());
