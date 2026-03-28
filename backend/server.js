const express = require('express');
const cors = require('cors');
const fs = require('fs').promises;
const path = require('path');

const app = express();
const PORT = 3000;
const DATA_FILE = path.join(__dirname, 'data/responses.json');

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Servir les fichiers statiques du frontend
app.use(express.static(path.join(__dirname, '../frontend')));

// Route pour la racine - sert index.html
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

// ===== ROUTES API =====

// GET toutes les réponses
app.get('/api/responses', async (req, res) => {
    try {
        console.log('📥 GET /api/responses - Lecture du fichier:', DATA_FILE);
        const data = await fs.readFile(DATA_FILE, 'utf8');
        res.json(JSON.parse(data));
    } catch (error) {
        console.error('❌ Erreur lecture fichier:', error);
        res.status(500).json({ error: 'Erreur serveur', details: error.message });
    }
});

// GET une réponse par ID
app.get('/api/responses/:id', async (req, res) => {
    try {
        const data = await fs.readFile(DATA_FILE, 'utf8');
        const jsonData = JSON.parse(data);
        const response = jsonData.responses.find(r => r.id === parseInt(req.params.id));
        
        if (response) {
            res.json(response);
        } else {
            res.status(404).json({ error: 'Réponse non trouvée' });
        }
    } catch (error) {
        console.error('❌ Erreur lecture fichier:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// POST nouvelle réponse
app.post('/api/responses', async (req, res) => {
    try {
        const data = await fs.readFile(DATA_FILE, 'utf8');
        const jsonData = JSON.parse(data);
        
        const newResponse = {
            id: jsonData.responses.length + 1,
            timestamp: new Date().toISOString(),
            ...req.body
        };
        
        jsonData.responses.push(newResponse);
        
        await fs.writeFile(DATA_FILE, JSON.stringify(jsonData, null, 2));
        res.status(201).json(newResponse);
    } catch (error) {
        console.error('❌ Erreur écriture fichier:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// PUT mise à jour
app.put('/api/responses/:id', async (req, res) => {
    try {
        const data = await fs.readFile(DATA_FILE, 'utf8');
        const jsonData = JSON.parse(data);
        const index = jsonData.responses.findIndex(r => r.id === parseInt(req.params.id));
        
        if (index !== -1) {
            jsonData.responses[index] = {
                ...jsonData.responses[index],
                ...req.body,
                id: parseInt(req.params.id)
            };
            
            await fs.writeFile(DATA_FILE, JSON.stringify(jsonData, null, 2));
            res.json(jsonData.responses[index]);
        } else {
            res.status(404).json({ error: 'Réponse non trouvée' });
        }
    } catch (error) {
        console.error('❌ Erreur mise à jour:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// DELETE suppression
app.delete('/api/responses/:id', async (req, res) => {
    try {
        const data = await fs.readFile(DATA_FILE, 'utf8');
        const jsonData = JSON.parse(data);
        const index = jsonData.responses.findIndex(r => r.id === parseInt(req.params.id));
        
        if (index !== -1) {
            jsonData.responses.splice(index, 1);
            await fs.writeFile(DATA_FILE, JSON.stringify(jsonData, null, 2));
            res.json({ message: 'Réponse supprimée avec succès' });
        } else {
            res.status(404).json({ error: 'Réponse non trouvée' });
        }
    } catch (error) {
        console.error('❌ Erreur suppression:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// Route pour les statistiques agrégées
app.get('/api/stats', async (req, res) => {
    try {
        const data = await fs.readFile(DATA_FILE, 'utf8');
        const { responses } = JSON.parse(data);
        
        // Compter les niveaux
        const levels = {
            Junior: responses.filter(r => r.level === 'Junior').length,
            'Mid-level': responses.filter(r => r.level === 'Mid-level').length,
            Senior: responses.filter(r => r.level === 'Senior').length
        };
        
        // Compter les types d'entreprises
        const companyTypes = {};
        responses.forEach(r => {
            if (r.company_type) {
                companyTypes[r.company_type] = (companyTypes[r.company_type] || 0) + 1;
            }
        });
        
        // Compter les pays
        const countries = {};
        responses.forEach(r => {
            if (r.country) {
                countries[r.country] = (countries[r.country] || 0) + 1;
            }
        });
        
        // Compter les langages de programmation
        const languages = {};
        responses.forEach(r => {
            if (Array.isArray(r.programming_languages)) {
                r.programming_languages.forEach(lang => {
                    languages[lang] = (languages[lang] || 0) + 1;
                });
            }
        });
        
        // Compter les domaines qui recrutent
        const hiringDomains = {};
        responses.forEach(r => {
            if (Array.isArray(r.hiring_domains)) {
                r.hiring_domains.forEach(domain => {
                    hiringDomains[domain] = (hiringDomains[domain] || 0) + 1;
                });
            }
        });
        
        res.json({
            total: responses.length,
            levels,
            companyTypes: Object.entries(companyTypes)
                .sort((a, b) => b[1] - a[1])
                .slice(0, 10)
                .reduce((obj, [key, value]) => ({ ...obj, [key]: value }), {}),
            countries: Object.entries(countries)
                .sort((a, b) => b[1] - a[1])
                .slice(0, 10)
                .reduce((obj, [key, value]) => ({ ...obj, [key]: value }), {}),
            languages: Object.entries(languages)
                .sort((a, b) => b[1] - a[1])
                .slice(0, 10)
                .reduce((obj, [key, value]) => ({ ...obj, [key]: value }), {}),
            hiringDomains: Object.entries(hiringDomains)
                .sort((a, b) => b[1] - a[1])
                .slice(0, 10)
                .reduce((obj, [key, value]) => ({ ...obj, [key]: value }), {})
        });
    } catch (error) {
        console.error('❌ Erreur stats:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// Redirection SPA (Single Page Application)
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

// Démarrage du serveur
app.listen(PORT, () => {
    console.log(`\n🚀 Serveur démarré sur http://localhost:${PORT}`);
    console.log(`📁 Frontend: ${path.join(__dirname, '../frontend')}`);
    console.log(`📁 Données: ${DATA_FILE}`);
    console.log(`\n📋 Routes API disponibles:`);
    console.log(`   GET  /api/responses`);
    console.log(`   GET  /api/responses/:id`);
    console.log(`   GET  /api/stats`);
    console.log(`   POST /api/responses`);
    console.log(`   PUT  /api/responses/:id`);
    console.log(`   DELETE /api/responses/:id`);
    console.log(`\n✅ Serveur prêt !\n`);
});