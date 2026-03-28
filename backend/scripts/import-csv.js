const csv = require('csvtojson');
const fs = require('fs').promises;
const path = require('path');

// Chemins des fichiers
const csvFilePath = path.join(__dirname, '../data/Software_Engineering_Career_Insights_2026.csv');
const outputPath = path.join(__dirname, '../data/responses.json');

// Fonctions utilitaires
function mapLevel(role) {
    if (!role) return '';
    if (role.includes('Junior')) return 'Junior';
    if (role.includes('Mid-Level') || role.includes('Mid Level')) return 'Mid-level';
    if (role.includes('Senior') || role.includes('Tech Lead') || role.includes('Lead')) return 'Senior';
    return role;
}

function parseExperience(exp) {
    if (!exp) return 0;
    const match = exp.match(/(\d+)-(\d+)/);
    if (match) {
        return Math.round((parseInt(match[1]) + parseInt(match[2])) / 2);
    }
    const single = parseInt(exp);
    return isNaN(single) ? 0 : single;
}

function splitList(field) {
    if (!field) return [];
    // Gérer les cas où il y a des retours à la ligne dans le texte
    return field.split(';').map(s => s.replace(/\n/g, ' ').trim()).filter(Boolean);
}

function cleanField(value) {
    if (!value) return '';
    return value.replace(/\s+/g, ' ').trim();
}

async function convertToJson() {
    try {
        console.log('📄 Lecture du fichier CSV...');
        console.log(`📁 Chemin: ${csvFilePath}`);
        
        const jsonArray = await csv().fromFile(csvFilePath);
        console.log(`✅ ${jsonArray.length} lignes trouvées.`);

        // Filtrer les lignes vides
        const validRows = jsonArray.filter(row => 
            row.Horodateur && row.Horodateur.trim() !== '' && row['Current Role']
        );
        
        console.log(`📊 ${validRows.length} réponses valides.`);

        const responses = validRows.map((row, index) => {
            // Récupération sécurisée des champs
            const get = (key) => row[key] ? row[key].toString().trim() : '';
            
            // Champs multi-valeurs
            const programmingLanguages = splitList(get('Most Valuable Programming Languages (Select up to 3)'));
            const technicalSkills = splitList(get('Most Important Technical Skills in 2026'));
            const toolsStudents = splitList(get('Tools Students Should Master'));
            const hiringDomains = splitList(get('Which domains are currently hiring the most in your region? (Select up to 3)'));
            const competitiveDomains = splitList(get('Which domains are the most competitive for junior engineers?'));
            const underSuppliedSkills = splitList(get('Which skills are currently under-supplied in the market?'));

            return {
                id: index + 1,
                timestamp: get('Horodateur'),
                level: mapLevel(get('Current Role')),
                company_type: cleanField(get('Company Type')),
                country: cleanField(get('Country')),
                years_experience: parseExperience(get('Years of Experience')),
                
                // Champs principaux
                programming_language: programmingLanguages[0] || '',
                programming_languages: programmingLanguages,
                technical_skills: technicalSkills,
                tools_students: toolsStudents,
                student_advice: cleanField(get('Advice for Students Entering the Market')),
                job_market_2026: cleanField(get('In your opinion, is the software job market in 2026:')),
                
                // Nouveaux champs enrichis
                recruiters_prioritize: cleanField(get('What Do Recruiters Prioritize Most?')),
                cv_standout: cleanField(get('What Makes a CV Stand Out?')),
                common_mistakes: cleanField(get('Common Mistakes Junior Candidates Make')),
                hiring_domains: hiringDomains,
                competitive_domains: competitiveDomains,
                best_learning_companies: cleanField(get('What type of companies offer the best learning opportunities for juniors?')),
                market_opinion: cleanField(get('In your opinion, is the software job market in 2026:')),
                under_supplied_skills: underSuppliedSkills
            };
        });

        // Écriture du fichier JSON
        await fs.writeFile(outputPath, JSON.stringify({ responses }, null, 2));
        console.log(`✅ Fichier JSON généré avec succès : ${outputPath}`);
        console.log(`📊 ${responses.length} entrées au total.`);
        
        // Afficher un aperçu
        console.log('\n📋 Aperçu des 3 premières entrées :');
        console.log(JSON.stringify(responses.slice(0, 3), null, 2));
        
    } catch (error) {
        console.error('❌ Erreur lors de l\'import CSV :', error);
    }
}

convertToJson();