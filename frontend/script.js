/**
 * Moroccan Dev Insights 2026 - Frontend professionnel
 * Gère l'affichage, les interactions et la communication avec l'API.
 * Inclut 10 visualisations avancées avec Chart.js
 */

class App {
    translations = {
        fr: {
            overview: 'Aperçu',
            data: 'Données',
            contribute: 'Contribuer',
            insights: 'Insights',
            visualizations: 'Visualisations',
            share: 'Partager',
            export: 'Exporter',
            translate: 'Traduire en anglais',
            toggleTheme: 'Basculer le mode sombre',
            shareReport: 'Partager le rapport',
            exportData: 'Exporter les données',
        },
        en: {
            overview: 'Overview',
            data: 'Data',
            contribute: 'Contribute',
            insights: 'Insights',
            visualizations: 'Visualizations',
            share: 'Share',
            export: 'Export',
            translate: 'Translate to French',
            toggleTheme: 'Toggle dark mode',
            shareReport: 'Share report',
            exportData: 'Export data',
        }
    };

    openContributor(e) {
        const id = e.target.dataset.id;
        const person = this.contributors[id];

        if (!person) return;

        this.contributorImg.src = person.img;
        this.contributorName.textContent = person.name;
        this.contributorRole.textContent = person.role;
        this.contributorDesc.textContent = person.desc;

        this.contributorModal.classList.remove("hidden");
        this.contributorModal.classList.add("show");
        console.log("CLICKED", id, person);
    }
    
    constructor() {
        this.apiBase = 'http://localhost:3000/api';
        this.allResponses = [];
        this.editingId = null;
        this.currentLanguage = localStorage.getItem('language') || 'fr';
        
        // Stockage des instances de graphiques pour les détruire avant recréation
        this.charts = {};

        this.contributors = {
        1: {    
            name: "Mohammed Radouane",
            role: "Backend Developer & Data Analyst",
            desc: "Focused on backend development, setting up the server and database, and also performed data mining to extract insights from the collected responses.",
            img: "/frontend/assets/radouane.jpeg"
        },
        2: {
            name: "Adam Benazza",
            role: "Report Writer",
            desc: "Worked on compiling and writing the project report, documenting the methodology, results, and conclusions in a professional and comprehensive manner.",
            img: "/frontend/assets/adam.jpeg"
        },
        3: {
            name: "Anas Zyad",
            role: "Questionnaire Designer",
            desc: "Took charge of creating the project’s questionnaire form, ensuring that all questions were clear, relevant, and structured to collect meaningful data for analysis.",
            img: "/frontend/assets/anas.jpeg"
        },
        4: {
            name: "Yasser Abdelmoumen",
            role: "Video Producer & Editor",
            desc: "Managed the creation of the project video, including shooting, editing, and finalizing the video to effectively showcase the project.",
            img: "/frontend/assets/yasser.jpeg"
        },
        5: {
            name: "Rida Dandane",
            role: "Presentation Designer",
            desc: "Designed and prepared the project presentation, organizing content in a clear and engaging way for the audience.",
            img: "/frontend/assets/rida.jpeg"
        },
        6: {
            name: "Abdennour El Amrani",
            role: "Frontend Developer & Team Leader",
            desc: "Acted as the group leader, coordinating tasks and timelines, while also handling the frontend development to create a user-friendly and visually appealing interface, deploying and hosting the project",
            img: "/frontend/assets/me.jpg"
        },
        7: {
            name: "Najib Ward",
            role: "Technical Liaison",
            desc: "Maintained contact with experienced engineers, gathering expert advice and technical guidance to improve the project’s quality and feasibility.",
            img: "/frontend/assets/najib.jpeg"
        }
        };

        this.init();
    }

    async init() {
        this.cacheDOM();
        this.attachEvents();
        this.initTheme();
        this.initLanguage();
        await this.loadResponses();
        this.populateCompanyFilter();
    }

    cacheDOM() {
        this.navLinks = document.querySelectorAll('.nav-link');
        this.sections = document.querySelectorAll('.section-container');
        this.heroTotal = document.getElementById('hero-total');
        this.keyFindings = document.getElementById('keyFindings');
        this.dashboardStats = document.getElementById('dashboard-stats');
        this.insightsCards = document.getElementById('insightsCards');
        this.responsesList = document.getElementById('responses-list');
        this.levelFilter = document.getElementById('level-filter');
        this.companyFilter = document.getElementById('company-filter');
        this.searchInput = document.getElementById('search-input');
        this.form = document.getElementById('response-form');
        this.submitBtn = this.form.querySelector('.btn-primary');
        this.modal = document.getElementById('responseModal');
        this.modalBody = document.getElementById('modal-body');
        this.closeModalBtn = document.querySelector('.close-modal');
        this.themeToggle = document.getElementById('themeToggle');
        this.shareBtn = document.getElementById('shareInsights');
        this.exportBtn = document.getElementById('exportData');
        this.translateBtn = document.getElementById('translateBtn');
        this.toastContainer = document.getElementById('toastContainer');

        this.contributorModal = document.getElementById("contributorModal");
        this.contributorImg = document.getElementById("contributor-img");
        this.contributorName = document.getElementById("contributor-name");
        this.contributorRole = document.getElementById("contributor-role");
        this.contributorDesc = document.getElementById("contributor-desc");
        this.closeContributorModal = document.getElementById("closeContributorModal");

    }

    attachEvents() {
        // Navigation
        this.navLinks.forEach(link => {
            link.addEventListener('click', (e) => this.handleNavClick(e, link));
        });

        // Formulaire
        this.form.addEventListener('submit', (e) => this.handleFormSubmit(e));

        // Filtres
        this.searchInput.addEventListener('input', () => this.filterResponses());
        this.levelFilter.addEventListener('change', () => this.filterResponses());
        if (this.companyFilter) {
            this.companyFilter.addEventListener('change', () => this.filterResponses());
        }

        // Partage, export et traduction
        this.shareBtn.addEventListener('click', () => this.shareInsights());
        if (this.exportBtn) {
            this.exportBtn.addEventListener('click', () => this.exportData());
        }
        if (this.translateBtn) {
            this.translateBtn.addEventListener('click', () => this.toggleLanguage());
        }

        // Modal
        this.closeModalBtn.addEventListener('click', () => this.closeModal());
        window.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) this.closeModal();
        });

        // Thème
        this.themeToggle.addEventListener('click', () => this.toggleTheme());

        // Gestion du hash de navigation
        if (window.location.hash) {
            const targetId = window.location.hash.substring(1);
            const targetLink = document.querySelector(`.nav-link[data-tab="${targetId}"]`);
            if (targetLink) targetLink.click();
        }

        // Contributors click
        document.querySelectorAll(".contributions-contributor-tag").forEach(span => {
            span.addEventListener("click", (e) => this.openContributor(e));
        });

        // Close contributor modal
            if (this.closeContributorModal) {
                this.closeContributorModal.addEventListener("click", () => {
                    this.contributorModal.classList.add("hidden");
                    this.contributorModal.classList.remove("show");
                });
            }

            // Click outside
            if (this.contributorModal) {
                this.contributorModal.addEventListener("click", (e) => {
                    if (e.target === this.contributorModal) {
                        this.contributorModal.classList.add("hidden");
                        this.contributorModal.classList.remove("show");
                    }
                });
            }

    }

    handleNavClick(e, link) {
        e.preventDefault();
        const targetId = link.getAttribute('data-tab');

        this.navLinks.forEach(l => l.classList.remove('active'));
        link.classList.add('active');

        this.sections.forEach(section => {
            section.classList.remove('active');
            if (section.id === targetId) section.classList.add('active');
        });

        window.location.hash = targetId;
        
        // Si on va vers les visualisations, on met à jour les graphiques
        if (targetId === 'visualizations' || targetId === 'insights') {
            setTimeout(() => this.updateAllCharts(), 100);
        }
    }

    // --- Chargement des données ---
    async loadResponses() {
        this.showLoading(true);
        try {
            const response = await fetch(`${this.apiBase}/responses`);
            if (!response.ok) throw new Error('Erreur chargement');
            const data = await response.json();
            this.allResponses = data.responses || [];
            this.updateUI();
            this.showToast(`✅ ${this.allResponses.length} réponses chargées`, 'success');
        } catch (error) {
            console.error(error);
            this.showToast('Erreur lors du chargement des données', 'error');
        } finally {
            this.showLoading(false);
        }
    }

    updateUI() {
        this.updateHeroTotal();
        this.updateKeyFindings();
        this.updateDashboardStats();
        this.updateInsightsCards();
        this.displayResponses();
        this.updateCharts();
        this.updateAllCharts(); // Met à jour les 10 visualisations
    }

    updateHeroTotal() {
        const total = this.allResponses.length;
        this.heroTotal.textContent = total + ' développeur' + (total > 1 ? 's' : '');
    }

    updateKeyFindings() {
        const total = this.allResponses.length;
        const juniors = this.allResponses.filter(r => r.level === 'Junior').length;
        const mid = this.allResponses.filter(r => r.level === 'Mid-level').length;
        const seniors = this.allResponses.filter(r => r.level === 'Senior').length;

        // Compétences les plus citées
        const skillsCount = {};
        this.allResponses.forEach(r => {
            if (Array.isArray(r.technical_skills)) {
                r.technical_skills.forEach(skill => {
                    skillsCount[skill] = (skillsCount[skill] || 0) + 1;
                });
            }
        });
        const topSkill = Object.entries(skillsCount).sort((a, b) => b[1] - a[1])[0]?.[0] || 'N/A';

        // Pays le plus représenté
        const countries = {};
        this.allResponses.forEach(r => {
            if (r.country) countries[r.country] = (countries[r.country] || 0) + 1;
        });
        const topCountry = Object.entries(countries).sort((a, b) => b[1] - a[1])[0]?.[0] || 'N/A';

        // Langage le plus populaire
        const langCount = {};
        this.allResponses.forEach(r => {
            if (Array.isArray(r.programming_languages)) {
                r.programming_languages.forEach(lang => {
                    langCount[lang] = (langCount[lang] || 0) + 1;
                });
            }
        });
        const topLang = Object.entries(langCount).sort((a, b) => b[1] - a[1])[0]?.[0] || 'N/A';

        this.keyFindings.innerHTML = `
            <div class="finding-card"><div class="finding-number">${total}</div><div class="finding-label">Réponses totales</div></div>
            <div class="finding-card"><div class="finding-number">${juniors}</div><div class="finding-label">Juniors</div></div>
            <div class="finding-card"><div class="finding-number">${mid}</div><div class="finding-label">Mid-level</div></div>
            <div class="finding-card"><div class="finding-number">${seniors}</div><div class="finding-label">Seniors</div></div>
            <div class="finding-card"><div class="finding-number">${topSkill}</div><div class="finding-label">Compétence phare</div></div>
            <div class="finding-card"><div class="finding-number">${topCountry}</div><div class="finding-label">Pays principal</div></div>
            <div class="finding-card"><div class="finding-number">${topLang}</div><div class="finding-label">Langage top</div></div>
        `;
    }

    updateDashboardStats() {
        const total = this.allResponses.length;
        const juniors = this.allResponses.filter(r => r.level === 'Junior').length;
        const mid = this.allResponses.filter(r => r.level === 'Mid-level').length;
        const seniors = this.allResponses.filter(r => r.level === 'Senior').length;
        const avgExp = this.allResponses.reduce((acc, r) => acc + (r.years_experience || 0), 0) / (total || 1);

        this.dashboardStats.innerHTML = `
            <div class="stat-card"><i class="fas fa-users"></i><div class="stat-info"><span class="stat-label">Total</span><span class="stat-value">${total}</span></div></div>
            <div class="stat-card"><i class="fas fa-user-graduate"></i><div class="stat-info"><span class="stat-label">Juniors</span><span class="stat-value">${juniors}</span></div></div>
            <div class="stat-card"><i class="fas fa-user-tie"></i><div class="stat-info"><span class="stat-label">Mid-level</span><span class="stat-value">${mid}</span></div></div>
            <div class="stat-card"><i class="fas fa-user-clock"></i><div class="stat-info"><span class="stat-label">Seniors</span><span class="stat-value">${seniors}</span></div></div>
            <div class="stat-card"><i class="fas fa-chart-line"></i><div class="stat-info"><span class="stat-label">Exp. moyenne</span><span class="stat-value">${avgExp.toFixed(1)} ans</span></div></div>
        `;
    }

    updateInsightsCards() {
        // Top compétences
        const skillsCount = this.countOccurrencesFromArray('technical_skills');
        const topSkills = Object.entries(skillsCount)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 7)
            .map(([skill, count]) => `<li><i class="fas fa-check-circle"></i> ${skill} (${count})</li>`)
            .join('');

        // Conseils étudiants (5 premiers uniques)
        const adviceSet = new Set();
        this.allResponses.forEach(r => { if (r.student_advice) adviceSet.add(r.student_advice); });
        const adviceList = Array.from(adviceSet).slice(0, 5)
            .map(advice => `<li><i class="fas fa-lightbulb"></i> ${advice.substring(0, 50)}${advice.length > 50 ? '...' : ''}</li>`)
            .join('');

        // Prédictions marché
        const marketList = this.allResponses
            .filter(r => r.job_market_2026)
            .slice(0, 5)
            .map(r => `<li><i class="fas fa-chart-line"></i> ${r.job_market_2026.substring(0, 40)}${r.job_market_2026.length > 40 ? '...' : ''}</li>`)
            .join('');

        // Erreurs fréquentes
        const mistakesList = this.allResponses
            .filter(r => r.common_mistakes)
            .slice(0, 3)
            .map(r => `<li><i class="fas fa-exclamation-triangle"></i> ${r.common_mistakes.substring(0, 50)}${r.common_mistakes.length > 50 ? '...' : ''}</li>`)
            .join('');

        this.insightsCards.innerHTML = `
            <div class="insight-card"><h3><i class="fas fa-star"></i> Top compétences</h3><ul>${topSkills || '<li>Aucune donnée</li>'}</ul></div>
            <div class="insight-card"><h3><i class="fas fa-lightbulb"></i> Conseils étudiants</h3><ul>${adviceList || '<li>Aucun conseil</li>'}</ul></div>
            <div class="insight-card"><h3><i class="fas fa-chart-line"></i> Marché 2026</h3><ul>${marketList || '<li>Aucune prédiction</li>'}</ul></div>
            <div class="insight-card"><h3><i class="fas fa-exclamation-triangle"></i> Erreurs fréquentes</h3><ul>${mistakesList || '<li>Non renseigné</li>'}</ul></div>
        `;
    }

    populateCompanyFilter() {
        if (!this.companyFilter) return;
        const companies = [...new Set(this.allResponses.map(r => r.company_type).filter(Boolean))];
        companies.sort().forEach(company => {
            const option = document.createElement('option');
            option.value = company;
            option.textContent = company;
            this.companyFilter.appendChild(option);
        });
    }

    displayResponses(responses = this.allResponses) {
        if (!responses.length) {
            this.responsesList.innerHTML = '<p class="no-data">Aucune réponse disponible</p>';
            return;
        }

        this.responsesList.innerHTML = responses.map(r => `
            <div class="response-card" data-id="${r.id}">
                <div class="response-header">
                    <span class="response-level">${r.level || 'Non spécifié'}</span>
                    <div class="response-actions">
                        <button class="view-btn" data-id="${r.id}" title="Voir détails"><i class="fas fa-eye"></i></button>
                        <button class="edit-btn" data-id="${r.id}" title="Modifier"><i class="fas fa-edit"></i></button>
                        <button class="delete-btn" data-id="${r.id}" title="Supprimer"><i class="fas fa-trash"></i></button>
                    </div>
                </div>
                <div class="response-details">
                    <p><i class="fas fa-building"></i> ${r.company_type || 'Non spécifié'}</p>
                    <p><i class="fas fa-map-marker-alt"></i> ${r.country || 'Non spécifié'}</p>
                    <p><i class="fas fa-briefcase"></i> ${r.years_experience || 0} ans</p>
                    <p><i class="fas fa-code"></i> ${r.programming_language || 'Non spécifié'}</p>
                </div>
            </div>
        `).join('');

        // Attacher les événements
        this.responsesList.querySelectorAll('.view-btn').forEach(btn => {
            btn.addEventListener('click', () => this.viewResponse(Number(btn.dataset.id)));
        });
        this.responsesList.querySelectorAll('.edit-btn').forEach(btn => {
            btn.addEventListener('click', () => this.editResponse(Number(btn.dataset.id)));
        });
        this.responsesList.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', () => this.deleteResponse(Number(btn.dataset.id)));
        });
    }

    filterResponses() {
        const searchTerm = this.searchInput.value.toLowerCase();
        const levelFilter = this.levelFilter.value;
        const companyFilter = this.companyFilter ? this.companyFilter.value : '';

        const filtered = this.allResponses.filter(r => {
            const matchesSearch = (r.company_type?.toLowerCase().includes(searchTerm)) ||
                                  (r.country?.toLowerCase().includes(searchTerm)) ||
                                  (r.programming_language?.toLowerCase().includes(searchTerm)) ||
                                  (Array.isArray(r.technical_skills) && r.technical_skills.some(s => s.toLowerCase().includes(searchTerm)));
            const matchesLevel = !levelFilter || r.level === levelFilter;
            const matchesCompany = !companyFilter || r.company_type === companyFilter;
            return matchesSearch && matchesLevel && matchesCompany;
        });

        this.displayResponses(filtered);
    }

    // --- Graphiques de base ---
    updateCharts() {
        this.updateLevelChart();
        this.updateCompanyChart();
        this.updateCountryChart();
    }

    updateLevelChart() {
        const levels = ['Junior', 'Mid-level', 'Senior'];
        const counts = levels.map(l => this.allResponses.filter(r => r.level === l).length);
        const total = this.allResponses.length || 1;
        const html = levels.map((l, i) => `
            <div class="chart-bar">
                <div class="chart-label"><span>${l}</span><span>${counts[i]} (${((counts[i]/total)*100).toFixed(1)}%)</span></div>
                <div class="chart-progress"><div class="chart-progress-bar" style="width: ${(counts[i]/total)*100}%"></div></div>
            </div>
        `).join('');
        document.getElementById('level-chart').innerHTML = html || '<p>Aucune donnée</p>';
    }

    updateCompanyChart() {
        const companies = this.countOccurrences('company_type');
        const sorted = Object.entries(companies).sort((a,b)=>b[1]-a[1]).slice(0,6);
        const total = this.allResponses.length || 1;
        const html = sorted.map(([c, count]) => `
            <div class="chart-bar">
                <div class="chart-label"><span>${c}</span><span>${count} (${((count/total)*100).toFixed(1)}%)</span></div>
                <div class="chart-progress"><div class="chart-progress-bar" style="width: ${(count/total)*100}%"></div></div>
            </div>
        `).join('');
        document.getElementById('company-chart').innerHTML = html || '<p>Aucune donnée</p>';
    }

    updateCountryChart() {
        const countries = this.countOccurrences('country');
        const sorted = Object.entries(countries).sort((a,b)=>b[1]-a[1]).slice(0,6);
        const total = this.allResponses.length || 1;
        const html = sorted.map(([c, count]) => `
            <div class="chart-bar">
                <div class="chart-label"><span>${c}</span><span>${count} (${((count/total)*100).toFixed(1)}%)</span></div>
                <div class="chart-progress"><div class="chart-progress-bar" style="width: ${(count/total)*100}%"></div></div>
            </div>
        `).join('');
        document.getElementById('country-chart').innerHTML = html || '<p>Aucune donnée</p>';
    }

    // --- 10 Visualisations avancées ---
    // --- 9 Visualisations avancées ---
    updateAllCharts() {
    this.updateLevelPieChart();
    this.updateCompanyDoughnutChart();
    this.updateCountryPieChart();
    this.updateSkillsRadarChart();
    this.updateLanguagesHorizontalBar();
    this.updateHiringWaterfall();
    this.updateLevelVsCompanyChart();
    this.updateUnderSuppliedGauge();
    this.updateBubbleChart();
    }
    // 1. Camembert des niveaux
    updateLevelPieChart() {
        const canvas = document.getElementById('level-pie-chart');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        
        this.destroyChart('levelPie');
        
        const levels = {
            'Junior': this.allResponses.filter(r => r.level === 'Junior').length,
            'Mid-level': this.allResponses.filter(r => r.level === 'Mid-level').length,
            'Senior': this.allResponses.filter(r => r.level === 'Senior').length
        };
        
        this.charts.levelPie = new Chart(ctx, {
            type: 'pie',
            data: {
                labels: Object.keys(levels),
                datasets: [{
                    data: Object.values(levels),
                    backgroundColor: ['#FF6B6B', '#4ECDC4', '#45B7D1'],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: { position: 'bottom' },
                    tooltip: { callbacks: { label: (ctx) => `${ctx.label}: ${ctx.raw} (${((ctx.raw/this.allResponses.length)*100).toFixed(1)}%)` } }
                }
            }
        });
    }

    // 2. Anneau des types d'entreprises
    updateCompanyDoughnutChart() {
        const canvas = document.getElementById('company-doughnut');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        
        this.destroyChart('companyDoughnut');
        
        const companies = this.countOccurrences('company_type');
        const top5 = Object.entries(companies).sort((a,b) => b[1]-a[1]).slice(0,5);
        
        this.charts.companyDoughnut = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: top5.map(([c]) => c),
                datasets: [{
                    data: top5.map(([,count]) => count),
                    backgroundColor: ['#FFE66D', '#FF9F1C', '#2EC4B6', '#E71D36', '#011627'],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                cutout: '60%',
                plugins: { legend: { position: 'bottom' } }
            }
        });
    }

    // 3. Camembert des pays
    updateCountryPieChart() {
        const canvas = document.getElementById('country-pie-chart');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        
        this.destroyChart('countryPie');
        
        const countries = this.countOccurrences('country');
        const top5 = Object.entries(countries).sort((a,b) => b[1]-a[1]).slice(0,5);
        
        this.charts.countryPie = new Chart(ctx, {
            type: 'pie',
            data: {
                labels: top5.map(([c]) => c),
                datasets: [{
                    data: top5.map(([,count]) => count),
                    backgroundColor: ['#4361EE', '#3A0CA3', '#7209B7', '#F72585', '#4CC9F0']
                }]
            }
        });
    }

    // 4. Radar des compétences techniques
    updateSkillsRadarChart() {
        const canvas = document.getElementById('radar-chart');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        
        this.destroyChart('skillsRadar');
        
        const skills = ['JavaScript', 'Python', 'Java', 'Cloud', 'DevOps', 'AI/ML', 'Cybersecurity'];
        const counts = skills.map(s => 
            this.allResponses.filter(r => 
                JSON.stringify(r.technical_skills).toLowerCase().includes(s.toLowerCase())
            ).length
        );
        
        this.charts.skillsRadar = new Chart(ctx, {
            type: 'radar',
            data: {
                labels: skills,
                datasets: [{
                    label: 'Nombre de mentions',
                    data: counts,
                    backgroundColor: 'rgba(67, 97, 238, 0.2)',
                    borderColor: '#4361EE',
                    pointBackgroundColor: '#4361EE',
                    pointBorderColor: '#fff',
                    pointHoverBackgroundColor: '#fff',
                    pointHoverBorderColor: '#4361EE'
                }]
            },
            options: {
                responsive: true,
                plugins: { tooltip: { callbacks: { label: (ctx) => `${ctx.raw} développeurs` } } }
            }
        });
    }

    // 5. Barres horizontales des langages
    updateLanguagesHorizontalBar() {
        const canvas = document.getElementById('lang-horizontal');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        
        this.destroyChart('langHorizontal');
        
        const langs = this.countOccurrencesFromArray('programming_languages');
        const top7 = Object.entries(langs).sort((a,b) => b[1]-a[1]).slice(0,7);
        
        this.charts.langHorizontal = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: top7.map(([lang]) => lang),
                datasets: [{
                    label: 'Nombre de développeurs',
                    data: top7.map(([,count]) => count),
                    backgroundColor: '#7209B7',
                    borderRadius: 6
                }]
            },
            options: {
                indexAxis: 'y',
                responsive: true,
                plugins: { legend: { display: false } }
            }
        });
    }

    // 6. Timeline des réponses
   

    // 7. Graphique en cascade des domaines qui recrutent
    updateHiringWaterfall() {
        const canvas = document.getElementById('waterfall-chart');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        
        this.destroyChart('waterfall');
        
        const domains = this.countOccurrencesFromArray('hiring_domains');
        const top = Object.entries(domains).sort((a,b) => b[1]-a[1]).slice(0,7);
        
        this.charts.waterfall = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: top.map(([d]) => d),
                datasets: [{
                    label: 'Mentions',
                    data: top.map(([,c]) => c),
                    backgroundColor: top.map((_,i) => i === 0 ? '#06D6A0' : '#118AB2')
                }]
            }
        });
    }

    // 8. Barres groupées (Niveau vs Entreprise)
    updateLevelVsCompanyChart() {
        const canvas = document.getElementById('grouped-bar');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        
        this.destroyChart('groupedBar');
        
        const companies = [...new Set(this.allResponses.map(r => r.company_type))].filter(Boolean).slice(0, 4);
        const levels = ['Junior', 'Mid-level', 'Senior'];
        
        const datasets = levels.map((level, idx) => ({
            label: level,
            data: companies.map(c => 
                this.allResponses.filter(r => r.company_type === c && r.level === level).length
            ),
            backgroundColor: ['#FF9F1C', '#2EC4B6', '#E71D36'][idx]
        }));
        
        this.charts.groupedBar = new Chart(ctx, {
            type: 'bar',
            data: { labels: companies, datasets },
            options: { responsive: true }
        });
    }

    // 9. Camembert des avis sur le marché
    
    // 10. Jauge des compétences sous-évaluées (doughnut à demi-cercle)
    updateUnderSuppliedGauge() {
        const canvas = document.getElementById('gauge-chart');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        
        this.destroyChart('gauge');
        
        const skills = this.countOccurrencesFromArray('under_supplied_skills');
        const top = Object.entries(skills).sort((a,b) => b[1]-a[1]).slice(0,3);
        
        if (top.length === 0) {
            canvas.parentElement.innerHTML += '<p class="no-data">Pas de données</p>';
            return;
        }
        
        this.charts.gauge = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: top.map(([s]) => s),
                datasets: [{
                    data: top.map(([,c]) => c),
                    backgroundColor: ['#E63946', '#F4A261', '#2A9D8F'],
                    borderWidth: 0,
                    circumference: 180,
                    rotation: 270
                }]
            },
            options: {
                cutout: '70%',
                responsive: true,
                plugins: { legend: { position: 'bottom' } }
            }
        });
    }

    // Bonus 1: Bulles (Expérience vs Compétences)
    updateBubbleChart() {
        const canvas = document.getElementById('bubble-chart');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        
        this.destroyChart('bubble');
        
        const bubbleData = this.allResponses.map(r => ({
            x: r.years_experience || 0,
            y: Array.isArray(r.technical_skills) ? r.technical_skills.length : 0,
            r: 8 + (Math.random() * 5),
            label: r.level
        })).slice(0, 20);
        
        this.charts.bubble = new Chart(ctx, {
            type: 'bubble',
            data: {
                datasets: [{
                    label: 'Profil',
                    data: bubbleData,
                    backgroundColor: 'rgba(67, 97, 238, 0.6)'
                }]
            },
            options: {
                scales: {
                    x: { title: { display: true, text: 'Années d\'expérience' } },
                    y: { title: { display: true, text: 'Nombre de compétences' } }
                }
            }
        });
    }

    // Bonus 2: Graphique de tendance
    

    destroyChart(name) {
        if (this.charts[name]) {
            this.charts[name].destroy();
            delete this.charts[name];
        }
    }

    // --- Gestion du formulaire ---
    async handleFormSubmit(e) {
        e.preventDefault();

        if (!document.getElementById('level').value) {
            this.showToast('Le niveau est requis', 'error');
            return;
        }

        const formData = {
            level: document.getElementById('level').value,
            company_type: document.getElementById('company_type').value,
            country: document.getElementById('country').value,
            years_experience: parseInt(document.getElementById('years_experience').value) || 0,
            programming_language: document.getElementById('programming_language').value,
            technical_skills: this.splitInput(document.getElementById('technical_skills').value),
            tools_students: this.splitInput(document.getElementById('tools_students').value),
            student_advice: document.getElementById('student_advice').value,
            job_market_2026: document.getElementById('job_market_2026').value,
            programming_languages: this.splitInput(document.getElementById('programming_language').value)
        };

        try {
            let response;
            if (this.editingId) {
                response = await fetch(`${this.apiBase}/responses/${this.editingId}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(formData)
                });
            } else {
                response = await fetch(`${this.apiBase}/responses`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(formData)
                });
            }

            if (!response.ok) throw new Error('Erreur serveur');

            this.showToast(this.editingId ? '✅ Réponse mise à jour' : '✅ Réponse ajoutée', 'success');
            this.form.reset();
            this.editingId = null;
            this.submitBtn.innerHTML = '<i class="fas fa-plus-circle"></i> Ajouter ma réponse';

            await this.loadResponses();
            document.querySelector('.nav-link[data-tab="overview"]').click();

        } catch (error) {
            console.error(error);
            this.showToast('❌ Erreur lors de l\'enregistrement', 'error');
        }
    }

    splitInput(value) {
        return value ? value.split(',').map(s => s.trim()).filter(Boolean) : [];
    }

    // --- Actions CRUD ---
    viewResponse(id) {
        const r = this.allResponses.find(r => r.id === id);
        if (!r) return;

        const details = Object.entries(r)
            .filter(([k]) => !['id', 'timestamp'].includes(k))
            .map(([k, v]) => {
                let display = v;
                if (Array.isArray(v)) display = v.map(item => `<span class="badge">${item}</span>`).join(' ');
                if (v === null || v === undefined || v === '') display = '<em>Non spécifié</em>';
                return `
                    <div class="detail-row">
                        <strong>${this.formatFieldName(k)}:</strong>
                        <span>${display}</span>
                    </div>
                `;
            }).join('');

        this.modalBody.innerHTML = `<h2>Détails de la réponse #${r.id}</h2>${details}`;
        this.modal.style.display = 'block';
    }

    editResponse(id) {
        const r = this.allResponses.find(r => r.id === id);
        if (!r) return;

        document.getElementById('level').value = r.level || '';
        document.getElementById('company_type').value = r.company_type || '';
        document.getElementById('country').value = r.country || '';
        document.getElementById('years_experience').value = r.years_experience || '';
        document.getElementById('programming_language').value = r.programming_language || '';
        document.getElementById('technical_skills').value = Array.isArray(r.technical_skills) ? r.technical_skills.join(', ') : '';
        document.getElementById('tools_students').value = Array.isArray(r.tools_students) ? r.tools_students.join(', ') : '';
        document.getElementById('student_advice').value = r.student_advice || '';
        document.getElementById('job_market_2026').value = r.job_market_2026 || '';

        this.editingId = id;
        this.submitBtn.innerHTML = '<i class="fas fa-sync-alt"></i> Mettre à jour';
        document.querySelector('.nav-link[data-tab="add"]').click();
    }

    async deleteResponse(id) {
        if (!confirm('Supprimer cette réponse ?')) return;
        try {
            const response = await fetch(`${this.apiBase}/responses/${id}`, { method: 'DELETE' });
            if (!response.ok) throw new Error('Erreur suppression');
            this.showToast('🗑️ Réponse supprimée', 'success');
            await this.loadResponses();
        } catch (error) {
            console.error(error);
            this.showToast('❌ Erreur lors de la suppression', 'error');
        }
    }

    formatFieldName(field) {
        const map = {
            level: 'Niveau',
            company_type: 'Type d\'entreprise',
            country: 'Pays',
            years_experience: 'Années d\'expérience',
            programming_language: 'Langage principal',
            programming_languages: 'Langages',
            technical_skills: 'Compétences techniques',
            tools_students: 'Outils pour étudiants',
            student_advice: 'Conseils aux étudiants',
            job_market_2026: 'Prédiction marché 2026',
            recruiters_prioritize: 'Priorité recruteurs',
            cv_standout: 'CV remarquable',
            common_mistakes: 'Erreurs fréquentes',
            hiring_domains: 'Domaines qui recrutent',
            competitive_domains: 'Domaines compétitifs',
            best_learning_companies: 'Meilleures entreprises pour apprendre',
            market_opinion: 'Avis sur le marché',
            under_supplied_skills: 'Compétences sous-évaluées'
        };
        return map[field] || field.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
    }

    // --- Utilitaires ---
    countOccurrences(field) {
        const counts = {};
        this.allResponses.forEach(r => {
            const value = r[field];
            if (value && typeof value === 'string') {
                counts[value] = (counts[value] || 0) + 1;
            }
        });
        return counts;
    }

    countOccurrencesFromArray(field) {
        const counts = {};
        this.allResponses.forEach(r => {
            if (Array.isArray(r[field])) {
                r[field].forEach(item => {
                    if (item && typeof item === 'string') {
                        counts[item] = (counts[item] || 0) + 1;
                    }
                });
            }
        });
        return counts;
    }

    // --- Modal ---
    closeModal() {
        this.modal.style.display = 'none';
    }

    // --- Partage ---
    async shareInsights() {
        try {
            await navigator.clipboard.writeText(window.location.href);
            this.showToast('🔗 Lien copié dans le presse-papier', 'success');
        } catch {
            this.showToast('❌ Impossible de copier le lien', 'error');
        }
    }

    // --- Export CSV ---
    exportData() {
        if (this.allResponses.length === 0) {
            this.showToast('Aucune donnée à exporter', 'error');
            return;
        }

        const headers = ['ID', 'Niveau', 'Entreprise', 'Pays', 'Expérience', 'Langage', 'Compétences'];
        const rows = this.allResponses.map(r => [
            r.id,
            r.level || '',
            r.company_type || '',
            r.country || '',
            r.years_experience || 0,
            r.programming_language || '',
            Array.isArray(r.technical_skills) ? r.technical_skills.join(';') : ''
        ]);

        const csv = [headers.join(','), ...rows.map(row => row.map(cell => `"${cell}"`).join(','))].join('\n');
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', 'moroccan-dev-insights-export.csv');
        link.style.display = 'none';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        this.showToast('📥 Export CSV réussi', 'success');
    }

    // --- Thème ---
    initTheme() {
        const saved = localStorage.getItem('theme');
        if (saved === 'dark') {
            document.body.classList.add('dark-mode');
            this.themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
        } else {
            this.themeToggle.innerHTML = '<i class="fas fa-moon"></i>';
        }
    }

    toggleTheme() {
        document.body.classList.toggle('dark-mode');
        const isDark = document.body.classList.contains('dark-mode');
        this.themeToggle.innerHTML = isDark ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
        localStorage.setItem('theme', isDark ? 'dark' : 'light');
    }

    initLanguage() {
        const lang = this.currentLanguage;
        document.documentElement.lang = lang;
        this.updateLanguageButton();
    }

    toggleLanguage() {
        this.currentLanguage = this.currentLanguage === 'fr' ? 'en' : 'fr';
        localStorage.setItem('language', this.currentLanguage);
        document.documentElement.lang = this.currentLanguage;
        this.updateLanguageButton();
        this.updatePageTranslations();
        this.showToast(
            this.currentLanguage === 'en' ? 'Language changed to English' : 'Langue changée en français',
            'success'
        );
    }

    updateLanguageButton() {
        if (this.translateBtn) {
            const lang = this.currentLanguage;
            this.translateBtn.innerHTML = lang === 'en' 
                ? '<i class="fas fa-globe"></i> FR'
                : '<i class="fas fa-globe"></i> EN';
            this.translateBtn.title = this.translations[lang].translate;
        }
    }

    updatePageTranslations() {
        const lang = this.currentLanguage;
        const t = this.translations[lang];

        // Update nav links
        const navTabs = [
            { selector: '[data-tab="overview"]', key: 'overview' },
            { selector: '[data-tab="responses"]', key: 'data' },
            { selector: '[data-tab="add"]', key: 'contribute' },
            { selector: '[data-tab="insights"]', key: 'insights' },
            { selector: '[data-tab="visualizations"]', key: 'visualizations' }
        ];

        navTabs.forEach(tab => {
            const el = document.querySelector(tab.selector);
            if (el) {
                el.textContent = t[tab.key];
            }
        });

        // Update button labels and titles
        if (this.shareBtn) {
            this.shareBtn.innerHTML = `<i class="fas fa-share-alt"></i> ${t.share}`;
            this.shareBtn.title = t.shareReport;
        }
        if (this.exportBtn) {
            this.exportBtn.innerHTML = `<i class="fas fa-download"></i> ${t.export}`;
            this.exportBtn.title = t.exportData;
        }
        if (this.themeToggle) {
            this.themeToggle.title = t.toggleTheme;
        }
    }

    // --- Toast ---
    showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `
            <i class="fas ${type === 'success' ? 'fa-check-circle' : type === 'error' ? 'fa-exclamation-circle' : 'fa-info-circle'}"></i>
            <span>${message}</span>
        `;
        this.toastContainer.appendChild(toast);

        setTimeout(() => {
            toast.remove();
        }, 5000);
    }

    // --- Loading ---
    showLoading(show) {
        if (show) {
            document.body.classList.add('loading');
        } else {
            document.body.classList.remove('loading');
        }
    }
}

// Initialisation
document.addEventListener('DOMContentLoaded', () => {
    new App();
});