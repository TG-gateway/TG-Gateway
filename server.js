require('dotenv').config();
const express = require('express');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, './')));

// Utility: Load Services
const getServices = () => {
    try {
        const data = fs.readFileSync(path.join(__dirname, 'services.json'), 'utf8');
        return JSON.parse(data);
    } catch (err) {
        console.error('Error reading services.json:', err);
        return [];
    }
};

// --- API ROUTES ---

// 1. Get All Services (for search)
app.get('/api/services', (req, res) => {
    try {
        const services = getServices();
        res.json(services);
    } catch (err) {
        res.status(500).json({ error: 'Failed to load services' });
    }
});

// 2. Get Services by Category
app.get('/api/services/category/:cat', (req, res) => {
    try {
        const category = req.params.cat.toLowerCase();
        const services = getServices();
        const filtered = services.filter(s => s.category.toLowerCase() === category);
        res.json(filtered);
    } catch (err) {
        res.status(500).json({ error: 'Failed to load category services' });
    }
});

// Start Server
app.listen(PORT, () => {
    console.log(`TG Gateway Backend (Simplified) running at http://localhost:${PORT}`);
});

// --- FEEDBACK STORAGE ---
const FEEDBACK_FILE = path.join(__dirname, 'feedbacks.json');

app.post('/api/feedback', (req, res) => {
    try {
        const { sentiment, category, message, email } = req.body;
        
        let feedbacks = [];
        if (fs.existsSync(FEEDBACK_FILE)) {
            const data = fs.readFileSync(FEEDBACK_FILE, 'utf8');
            feedbacks = JSON.parse(data || '[]');
        }

        const newFeedback = {
            id: Date.now().toString(),
            sentiment,
            category,
            message,
            email: email || 'Anonymous',
            timestamp: new Date().toISOString()
        };

        feedbacks.push(newFeedback);
        fs.writeFileSync(FEEDBACK_FILE, JSON.stringify(feedbacks, null, 2));

        res.status(201).json({ message: 'Feedback received' });
    } catch (err) {
        console.error('Feedback error:', err);
        res.status(500).json({ error: 'Failed to save feedback' });
    }
});

// --- GLOBAL SEARCH DATA ---
app.get('/api/services/search', (req, res) => {
    try {
        const services = getServices(); // Flat array
        
        // Friendly mapping for categories
        const categoryMap = {
            'education': 'Education Services',
            'income_tax': 'Income Tax Services',
            'municipal': 'Municipal Services',
            'land_records': 'Land Records',
            'registrations': 'Registrations & Stamps',
            'aadhaar': 'Aadhaar Services',
            'scholarships': 'Scholarships',
            'residentials': 'Residential Services',
            'transport': 'Transport Services',
            'electricity': 'Electricity Bills',
            'agriculture': 'Agriculture Services'
        };

        // Add categoryName to each service
        const processedServices = services.map(s => ({
            ...s,
            categoryName: categoryMap[s.category] || s.category,
            categoryId: s.category
        }));

        res.json(processedServices);
    } catch (err) {
        console.error('Search data error:', err);
        res.status(500).json({ error: 'Failed to load search data' });
    }
});
