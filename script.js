document.addEventListener('DOMContentLoaded', () => {
    // --- 1. Navigation & Dropdowns ---
    initNavigation();

    // --- 2. Activity & Notifications ---
    loadRecentActivityLocal();
    initNotificationDropdown();
    initNotifications();

    // --- 3. Support & Feedback & FAQs ---
    initSupportModal();
    initFaqModal();
    initFeedbackSystem();

    // --- 4. Global Search (Hero) ---
    initGlobalSearch();

    // --- 5. TG Sahayak Chatbot ---
    initChatbot();
});

// --- CORE MODULES ---

function initNavigation() {
    const categoriesToggle = document.getElementById('categories-toggle');
    const dropdownMenu = document.querySelector('.dropdown-menu');

    if (categoriesToggle && dropdownMenu) {
        categoriesToggle.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            dropdownMenu.classList.toggle('active');
        });

        document.addEventListener('click', (e) => {
            if (!categoriesToggle.contains(e.target) && !dropdownMenu.contains(e.target)) {
                dropdownMenu.classList.remove('active');
            }
        });
    }
}

function initNotifications() {
    const unreadNotifications = document.querySelectorAll('.notification-card.unread');
    const badge = document.getElementById('notificationBadge');

    unreadNotifications.forEach(card => {
        card.addEventListener('click', () => {
            if (card.classList.contains('unread')) {
                card.classList.remove('unread');
                if (badge) {
                    let currentCount = parseInt(badge.textContent);
                    if (currentCount > 0) {
                        currentCount--;
                        badge.textContent = currentCount;
                    }
                    if (currentCount === 0) badge.style.display = 'none';
                }
            }
        });
    });

    const markAllRead = document.getElementById('markAllRead');
    if (markAllRead) {
        markAllRead.addEventListener('click', (e) => {
            e.stopPropagation();
            unreadNotifications.forEach(card => card.classList.remove('unread'));
            if (badge) {
                badge.textContent = '0';
                badge.style.display = 'none';
            }
        });
    }
}

function initNotificationDropdown() {
    const trigger = document.getElementById('notificationTrigger');
    const dropdown = document.getElementById('notificationDropdown');

    if (trigger && dropdown) {
        trigger.addEventListener('click', (e) => {
            e.stopPropagation();
            dropdown.classList.toggle('active');
        });

        document.addEventListener('click', (e) => {
            if (!dropdown.contains(e.target) && !trigger.contains(e.target)) {
                dropdown.classList.remove('active');
            }
        });
    }
}

function initSupportModal() {
    const supportModal = document.getElementById('supportModal');
    const closeSupport = document.getElementById('closeSupport');
    const supportTriggers = document.querySelectorAll('.support-trigger');
    const copyEmailBtn = document.getElementById('copyEmailBtn');
    const supportEmailText = document.getElementById('supportEmail');

    if (supportModal && closeSupport) {
        supportTriggers.forEach(trigger => {
            trigger.addEventListener('click', (e) => {
                e.preventDefault();
                supportModal.classList.add('active');
            });
        });

        closeSupport.addEventListener('click', () => supportModal.classList.remove('active'));
        supportModal.addEventListener('click', (e) => {
            if (e.target === supportModal) supportModal.classList.remove('active');
        });

        if (copyEmailBtn && supportEmailText) {
            copyEmailBtn.addEventListener('click', () => {
                const email = supportEmailText.innerText;
                navigator.clipboard.writeText(email).then(() => {
                    const originalText = copyEmailBtn.innerText;
                    copyEmailBtn.innerText = 'Copied!';
                    copyEmailBtn.style.background = '#27ae60';
                    setTimeout(() => {
                        copyEmailBtn.innerText = originalText;
                        copyEmailBtn.style.background = '';
                    }, 2000);
                });
            });
        }
    }
}

function initFaqModal() {
    const faqModal = document.getElementById('faqModal');
    const closeFaq = document.getElementById('closeFaq');
    const faqTrigger = document.getElementById('faq-trigger');

    if (faqModal && closeFaq && faqTrigger) {
        faqTrigger.addEventListener('click', (e) => {
            e.preventDefault();
            faqModal.classList.add('active');
        });

        closeFaq.addEventListener('click', () => faqModal.classList.remove('active'));
        faqModal.addEventListener('click', (e) => {
            if (e.target === faqModal) faqModal.classList.remove('active');
        });
    }
}

function initFeedbackSystem() {
    const feedbackModal = document.getElementById('feedbackModal');
    const feedbackTrigger = document.getElementById('feedback-trigger');
    const closeFeedback = document.getElementById('closeFeedback');

    if (!feedbackModal || !feedbackTrigger) return;

    feedbackTrigger.addEventListener('click', (e) => {
        e.preventDefault();
        document.getElementById('feedbackFormContent').style.display = 'block';
        document.getElementById('feedbackSuccess').classList.remove('active');
        feedbackModal.classList.add('active');
    });

    if (closeFeedback) {
        closeFeedback.addEventListener('click', () => feedbackModal.classList.remove('active'));
    }

    const sentimentEmojis = document.querySelectorAll('.sentiment-emoji');
    let selectedSentiment = null;

    sentimentEmojis.forEach(emoji => {
        emoji.addEventListener('click', () => {
            sentimentEmojis.forEach(e => e.classList.remove('selected'));
            emoji.classList.add('selected');
            selectedSentiment = emoji.getAttribute('data-sentiment');
        });
    });

    const submitBtn = document.getElementById('submitFeedbackBtn');
    if (submitBtn) {
        submitBtn.addEventListener('click', async () => {
            const category = document.getElementById('feedbackCategory').value;
            const message = document.getElementById('feedbackMessage').value;
            const email = document.getElementById('feedbackEmail').value;

            if (!selectedSentiment) return alert('Please select how you feel first!');
            if (!message.trim()) return alert('Please enter a message.');

            submitBtn.innerText = 'Submitting...';
            submitBtn.disabled = true;

            try {
                const response = await fetch('/api/feedback', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ sentiment: selectedSentiment, category, message, email })
                });

                if (response.ok) {
                    document.getElementById('feedbackFormContent').style.display = 'none';
                    document.getElementById('feedbackSuccess').classList.add('active');
                    document.getElementById('feedbackMessage').value = '';
                    document.getElementById('feedbackEmail').value = '';
                    sentimentEmojis.forEach(e => e.classList.remove('selected'));
                    selectedSentiment = null;
                }
            } catch (err) {
                console.error('Feedback error:', err);
                alert('Failed to send feedback.');
            } finally {
                submitBtn.innerText = 'Submit Feedback';
                submitBtn.disabled = false;
            }
        });
    }
}

// --- GLOBAL SEARCH LOGIC (REFACTORED) ---

function initGlobalSearch() {
    const searchInput = document.getElementById('heroSearchInput');
    const resultsDropdown = document.getElementById('searchResultsDropdown');
    const searchBtn = document.querySelector('.hero-search-btn');

    if (!searchInput || !resultsDropdown) return;

    let allServices = [];
    let selectedIndex = -1;

    // Fetch data once on focus
    searchInput.addEventListener('focus', async () => {
        if (allServices.length === 0) {
            try {
                const response = await fetch('services.json');
                const rawServices = await response.json();
                allServices = rawServices.map(s => ({
                    ...s,
                    categoryId: s.category,
                    categoryName: s.category.replace('_', ' ').replace(/\b\w/g, c => c.toUpperCase())
                }));
            } catch (err) {
                console.error('Search init failed:', err);
            }
        }
    });

    // Debounced search logic
    const handleSearch = debounce((query) => {
        if (query.length < 2) {
            resultsDropdown.classList.remove('active');
            selectedIndex = -1;
            return;
        }

        const filtered = allServices.filter(s =>
            s.name.toLowerCase().includes(query) ||
            s.description.toLowerCase().replace(/<[^>]*>?/gm, '').toLowerCase().includes(query) ||
            s.categoryName.toLowerCase().includes(query)
        ).slice(0, 8);

        renderSearchResults(filtered);
    }, 200);

    searchInput.addEventListener('input', (e) => handleSearch(e.target.value.toLowerCase().trim()));

    // Keyboard Navigation
    searchInput.addEventListener('keydown', (e) => {
        const items = resultsDropdown.querySelectorAll('.search-result-item');
        if (!resultsDropdown.classList.contains('active') || items.length === 0) return;

        if (e.key === 'ArrowDown') {
            e.preventDefault();
            selectedIndex = (selectedIndex + 1) % items.length;
            updateSelection(items);
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            selectedIndex = (selectedIndex - 1 + items.length) % items.length;
            updateSelection(items);
        } else if (e.key === 'Enter') {
            e.preventDefault();
            if (selectedIndex > -1) {
                items[selectedIndex].click();
            } else if (items.length > 0) {
                items[0].click();
            }
        } else if (e.key === 'Escape') {
            resultsDropdown.classList.remove('active');
        }
    });

    // Search Button Functionality
    if (searchBtn) {
        searchBtn.addEventListener('click', () => {
            const items = resultsDropdown.querySelectorAll('.search-result-item');
            if (items.length > 0) {
                if (selectedIndex > -1) items[selectedIndex].click();
                else items[0].click();
            }
        });
    }

    function updateSelection(items) {
        items.forEach((item, index) => {
            if (index === selectedIndex) {
                item.classList.add('selected');
                item.scrollIntoView({ block: 'nearest' });
            } else {
                item.classList.remove('selected');
            }
        });
    }

    function renderSearchResults(results) {
        selectedIndex = -1;
        if (results.length === 0) {
            resultsDropdown.innerHTML = '<div class="search-no-results">No matching services found. Try another keyword.</div>';
        } else {
            resultsDropdown.innerHTML = results.map(s => `
                <div class="search-result-item" data-id="${s.id}" data-cat="${s.categoryId}" data-url="${s.link || '#'}">
                    <div class="search-result-icon ${getCategoryColorClass(s.categoryId)}">
                        <i class="ph ${s.icon || 'ph-sketch-logo'}"></i>
                    </div>
                    <div class="search-result-info">
                        <div class="search-result-name">${s.name}</div>
                        <div class="search-result-category">${s.categoryName}</div>
                    </div>
                </div>
            `).join('');

            resultsDropdown.querySelectorAll('.search-result-item').forEach(item => {
                item.addEventListener('click', () => {
                    const url = item.getAttribute('data-url');
                    const catId = item.getAttribute('data-cat');
                    const serviceId = item.getAttribute('data-id');

                    logActivity(serviceId);

                    if (url && url !== '#') {
                        window.open(url, '_blank');
                    } else {
                        window.location.href = `services_list.html?cat=${catId}&highlight=${serviceId}`;
                    }

                    resultsDropdown.classList.remove('active');
                    searchInput.value = '';
                });
            });
        }
        resultsDropdown.classList.add('active');
    }

    // Close on outside click
    document.addEventListener('click', (e) => {
        if (!searchInput.contains(e.target) && !resultsDropdown.contains(e.target)) {
            resultsDropdown.classList.remove('active');
        }
    });
}

// --- UTILITIES ---

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

function getCategoryColorClass(cat) {
    const map = {
        'education': 'purple-bg',
        'income_tax': 'indigo-bg',
        'municipal': 'orange-bg',
        'land_records': 'green-bg',
        'registrations': 'red-bg',
        'aadhaar': 'teal-bg',
        'scholarships': 'amber-bg',
        'residentials': 'rose-bg',
        'transport': 'blue-bg',
        'electricity': 'yellow-bg',
        'agriculture': 'dark-green-bg'
    };
    return map[cat] || 'purple-bg';
}

async function loadRecentActivityLocal() {
    const history = JSON.parse(localStorage.getItem('tg_service_history') || '[]');
    if (history.length === 0) return;

    try {
        const response = await fetch('services.json');
        const allServices = await response.json();

        const activityCard = document.getElementById('recent-activity-card');
        const activityList = document.getElementById('activity-list');

        const recentServices = history.map(id => allServices.find(s => s.id === id)).filter(Boolean);

        if (recentServices.length > 0 && activityCard && activityList) {
            activityCard.style.display = 'block';
            activityList.innerHTML = recentServices.map(service => `
                <li>
                    <a href="${service.link || '#'}" target="_blank" class="activity-item" onclick="logActivity('${service.id}')">
                        <div class="activity-icon ${getCategoryColorClass(service.category)}">
                            <i class="ph ${service.icon}"></i>
                        </div>
                        <div class="activity-details">
                            <span class="activity-name">${service.name}</span>
                            <span class="activity-category">${service.category}</span>
                        </div>
                        <i class="ph ph-caret-right" style="color: #94a3b8;"></i>
                    </a>
                </li>
            `).join('');
        }
    } catch (err) {
        console.error('Local activity fail:', err);
    }
}

function logActivity(serviceId) {
    let history = JSON.parse(localStorage.getItem('tg_service_history') || '[]');
    history = [serviceId, ...history.filter(id => id !== serviceId)].slice(0, 5);
    localStorage.setItem('tg_service_history', JSON.stringify(history));
    if (document.getElementById('recent-activity-card')) loadRecentActivityLocal();
}

// --- TG SAHAYAK CHATBOT ---

async function initChatbot() {
    const chatbotToggle = document.getElementById('chatbotToggle');
    const chatbotWindow = document.getElementById('chatbotWindow');
    const closeChatbot = document.getElementById('closeChatbot');
    const chatbotInput = document.getElementById('chatbotInput');
    const sendBtn = document.getElementById('sendChatbotMsg');
    const messagesContainer = document.getElementById('chatbotMessages');

    if (!chatbotToggle || !chatbotWindow || !closeChatbot) return;

    let services = [];
    let isFirstOpen = true;
    let lastContext = null; // Tracks current conversation state

    // Toggle Chatbot
    chatbotToggle.addEventListener('click', () => {
        chatbotWindow.classList.add('active');
        if (isFirstOpen) {
            sendBotMessage("Hi there! 👋 I'm **TG Sahayak**, your friendly digital assistant. I can help you find services, track applications, or just guide you around the portal. What's on your mind?");
            isFirstOpen = false;
        }
        chatbotInput.focus();
    });

    closeChatbot.addEventListener('click', () => chatbotWindow.classList.remove('active'));

    // Send Message on Click
    sendBtn.addEventListener('click', handleUserMessage);

    // Send Message on Enter
    chatbotInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') handleUserMessage();
    });

    async function handleUserMessage() {
        const text = chatbotInput.value.trim();
        if (!text) return;

        // Render User Message
        renderMessage(text, 'user');
        chatbotInput.value = '';

        // Show "typing" indicator (simulated)
        const typingId = showTypingIndicator();

        // Process Response
        setTimeout(async () => {
            removeTypingIndicator(typingId);
            const botResponse = await generateBotResponse(text.toLowerCase(), lastContext);

            // Save context for next turn if returned, otherwise clear it
            lastContext = botResponse.context || null;

            sendBotMessage(botResponse);
        }, 1000);
    }

    function renderMessage(text, sender) {
        const msgDiv = document.createElement('div');
        msgDiv.className = `msg msg-${sender}`;
        msgDiv.innerHTML = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
        messagesContainer.appendChild(msgDiv);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    function sendBotMessage(content) {
        if (typeof content === 'string') {
            renderMessage(content, 'bot');
            return;
        }

        // Handle contextual suggestions or direct results
        if (content.text) {
            renderMessage(content.text, 'bot');
        }

        if (content.type === 'service_results' && content.results) {
            content.results.forEach(service => renderServiceCard(service));
        }
    }

    function renderServiceCard(service) {
        const card = document.createElement('div');
        card.className = 'chat-service-card';
        card.innerHTML = `
            <div class="chat-service-icon ${getCategoryColorClass(service.categoryId || service.category)}">
                <i class="ph ${service.icon || 'ph-sketch-logo'}"></i>
            </div>
            <div class="chat-service-info">
                <span class="chat-service-name">${service.name}</span>
                <span class="chat-service-cat">${service.categoryName || service.category}</span>
            </div>
            <i class="ph ph-caret-right" style="color: #94a3b8;"></i>
        `;
        card.onclick = () => {
            if (service.link) window.open(service.link, '_blank');
            else window.location.href = `services_list.html?cat=${service.categoryId || service.category}&highlight=${service.id}`;
        };
        messagesContainer.appendChild(card);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    function showTypingIndicator() {
        const id = 'typing-' + Date.now();
        const indicator = document.createElement('div');
        indicator.id = id;
        indicator.className = 'msg msg-bot typing-indicator';
        indicator.innerHTML = '<span>.</span><span>.</span><span>.</span>';
        messagesContainer.appendChild(indicator);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
        return id;
    }

    function removeTypingIndicator(id) {
        const el = document.getElementById(id);
        if (el) el.remove();
    }

    // --- NEW: NLP UTILITIES for Conversational English ---
    const STOP_WORDS = new Set(['is', 'are', 'the', 'a', 'an', 'in', 'on', 'at', 'to', 'for', 'with', 'by', 'of', 'how', 'when', 'where', 'can', 'i', 'my', 'your', 'out', 'show', 'find', 'me', 'see', 'look', 'tell', 'about', 'please', 'any', 'some', 'got', 'get', 'want', 'need']);

    const SYNONYMS = {
        'intermediate': 'inter',
        'intermediate examination': 'inter',
        'marks': 'result',
        'score': 'result',
        'adhar': 'aadhaar',
        'adharcard': 'aadhaar',
        'pan card': 'pan',
        'current': 'electricity',
        'power': 'electricity',
        'current bill': 'electricity',
        'license': 'transport',
        'licence': 'transport',
        'driving': 'transport',
        'bus': 'transport',
        'rtc': 'transport',
        'train': 'transport',
        'marriage': 'registrations',
        'stamp': 'registrations',
        'house': 'municipal',
        'home': 'municipal',
        'birth': 'municipal',
        'death': 'municipal',
        'tax': 'municipal',
        'land': 'land_records',
        'map': 'land_records',
        'farmer': 'agriculture',
        'farm': 'agriculture',
        'crop': 'agriculture',
        'rythu': 'agriculture',
        'scholarship': 'scholarships',
        'epass': 'scholarships'
    };

    function tokenize(text) {
        // Remove punctuation and common stop words
        return text.toLowerCase()
            .replace(/[^\w\s]/g, ' ')
            .split(/\s+/)
            .map(word => SYNONYMS[word] || word) // Map synonyms
            .filter(word => word.length > 2 && !STOP_WORDS.has(word));
    }

    function calculateRelevance(queryTokens, targetText) {
        if (!targetText) return 0;
        const targetTokens = tokenize(targetText);
        let score = 0;

        queryTokens.forEach(q => {
            if (targetTokens.includes(q)) score += 10; // Exact word match
            else if (targetText.toLowerCase().includes(q)) score += 5; // Partial match
        });

        return score;
    }

    async function generateBotResponse(inputRaw, lastContext) {
        const input = inputRaw.toLowerCase();
        const tokens = tokenize(input);

        // Define TG Website Knowledge Base
        const INITIAL_SERVICES = [
            { id: 'e1', name: 'SSC Homepage', category: 'education', link: 'https://bse.telangana.gov.in/', icon: 'ph-graduation-cap' },
            { id: 'e2', name: 'SSC Results 2025', category: 'education', link: 'http://bse.telangana.gov.in/SSCRES25/', icon: 'ph-certificate' },
            { id: 'e3', name: 'SSC Hall Tickets', category: 'education', link: 'https://bse.telangana.gov.in/TGHTT26/HallTicketsSel.aspx', icon: 'ph-identification-card' },
            { id: 'e4', name: 'Intermediate Homepage', category: 'education', link: 'https://www.tgbie.in/index.html', icon: 'ph-book-open' },
            { id: 'e5', name: 'Intermediate Results', category: 'education', link: 'https://results.cgg.gov.in/', icon: 'ph-chart-bar' },
            { id: 'e7', name: 'TG EAPCET Homepage', category: 'education', link: 'https://eapcet.tgche.ac.in/', icon: 'ph-flask' },
            { id: 'i1', name: 'PAN New Application', category: 'income_tax', link: 'https://onlineservices.proteantech.in/paam/endUserRegisterContact.html', icon: 'ph-identification-card' },
            { id: 'i2', name: 'PAN Status Tracking', category: 'income_tax', link: 'https://tin.tin.proteantech.in/pantan/StatusTrack.html', icon: 'ph-magnifying-glass' },
            { id: 'i3', name: 'Form 16 Download', category: 'income_tax', link: 'https://www.tdscpc.gov.in/app/login.xhtml?usr=Tpy', icon: 'ph-file-pdf' },
            { id: 'i4', name: 'ITR Status', category: 'income_tax', link: 'https://eportal.incometax.gov.in/iec/foservices/#/login', icon: 'ph-receipt' },
            { id: 'i7', name: 'Instant PAN Download', category: 'income_tax', link: 'https://eportal.incometax.gov.in/iec/foservices/#/pre-login/instant-e-pan', icon: 'ph-download-simple' },
            { id: 'm1', name: 'Property Tax Payment', category: 'municipal', link: 'https://onlinepayments.ghmc.gov.in/', icon: 'ph-house-line' },
            { id: 'm2', name: 'Birth Certificate', category: 'municipal', link: 'https://bnd.ghmc.gov.in/Birth_Certificate.aspx', icon: 'ph-baby' },
            { id: 'm3', name: 'Death Certificate', category: 'municipal', link: 'https://bnd.ghmc.gov.in/Death_Certificate.aspx', icon: 'ph-file-text' },
            { id: 'm4', name: 'TG-bPASS (Building)', category: 'municipal', link: 'https://tgbpass.telangana.gov.in/', icon: 'ph-buildings' },
            { id: 'l1', name: 'Bhu Bharathi (Land)', category: 'land_records', link: 'https://bhubharati.telangana.gov.in/knowLandStatus', icon: 'ph-map-trifold' },
            { id: 'l2', name: 'Registrations & Stamps', category: 'registrations', link: 'https://registration.telangana.gov.in/index.html', icon: 'ph-stamp' },
            { id: 'l3', name: 'Encumbrance (EC)', category: 'registrations', link: 'https://registration.telangana.gov.in/EncumbranceSearch.htm#!', icon: 'ph-magnifying-glass' },
            { id: 'l4', name: 'Market Value Search', category: 'registrations', link: 'https://registration.telangana.gov.in/UnitRateMV/getDistrictList.htm', icon: 'ph-chart-line-up' },
            { id: 'r1', name: 'Marriage Registration', category: 'registrations', link: 'https://registration.telangana.gov.in/marriageRegistration.htm', icon: 'ph-heart' },
            { id: 'a1', name: 'Download Aadhaar', category: 'aadhaar', link: 'https://myaadhaar.uidai.gov.in/genricDownloadAadhaar/en', icon: 'ph-user-focus' },
            { id: 'a2', name: 'Aadhaar Address Update', category: 'aadhaar', link: 'https://tathya.uidai.gov.in/access/login?role=resident', icon: 'ph-map-pin-line' },
            { id: 'a5', name: 'Aadhaar Appointment', category: 'aadhaar', link: 'https://bookappointment.uidai.gov.in/', icon: 'ph-calendar-check' },
            { id: 's1', name: 'TG e-PASS Scholarship', category: 'scholarships', link: 'https://telanganaepass.cgg.gov.in/', icon: 'ph-student' },
            { id: 's2', name: 'NSP Scholarship', category: 'scholarships', link: 'https://scholarships.gov.in/', icon: 'ph-bank' },
            { id: 'res1', name: 'Minority Residential', category: 'residentials', link: 'https://tgmreistelangana.cgg.gov.in/home', icon: 'ph-mosque' },
            { id: 'res2', name: 'Social Welfare (TGWR)', category: 'residentials', link: 'https://tgswreis.telangana.gov.in/', icon: 'ph-house-simple' },
            { id: 't1', name: 'TGSRTC Bus Pass', category: 'transport', link: 'https://www.tgsrtc.telangana.gov.in/bus-pass-services', icon: 'ph-bus' },
            { id: 't2', name: 'TGSRTC E-Tickets', category: 'transport', link: 'https://www.tgsrtc.telangana.gov.in/reservation-booking-service-home', icon: 'ph-ticket' },
            { id: 'el1', name: 'TGSPDCL Bill Payment', category: 'electricity', link: 'https://tgsouthernpower.org/paybillonline', icon: 'ph-lightning' },
            { id: 'el2', name: 'TGNPDCL Bill Payment', category: 'electricity', link: 'https://tgnpdcl.com/Menu/OnlinePayBIll', icon: 'ph-lightning' },
            { id: 'ag1', name: 'Rythu Bharosa', category: 'agriculture', link: 'https://rythubharosa.telangana.gov.in/Default_Eng.aspx', icon: 'ph-plant' },
            { id: 'ag2', name: 'Rythu Bima', category: 'agriculture', link: 'https://www.myscheme.gov.in/schemes/rythu-bima', icon: 'ph-shield-check' }
        ];

        const serviceDB = services.length > 0 ? services : INITIAL_SERVICES;

        // --- 1. Affirmations & Context Handling ---
        const isAffirmative = input.match(/\b(yes|yeah|sure|ok|yep|yup|affirmative|y)\b/);
        if (isAffirmative && lastContext) {
            const results = serviceDB.filter(s => s.category === lastContext.targetCat || s.categoryId === lastContext.targetCat);
            return { type: 'service_results', text: `Great! I've found those **${lastContext.label}** links for you:`, results: results.slice(0, 4) };
        }

        // --- 2. Greetings & Identity ---
        if (input.match(/\b(hi|hello|hey|hola|namaste|morning|evening)\b/)) {
            return "Hello! I'm **TG Sahayak**, your digital assistant. How can I help you with our government services today? 😊";
        }
        if (input.match(/\b(thanks|thank you|thx|awesome|perfect|great)\b/)) {
            return "You're very welcome! Let me know if there's anything else I can help with.";
        }
        if (input.match(/\b(who are you|your name|what are you)\b/)) {
            return "I am **TG Sahayak**, the digital guide for the TG Gateway. I help citizens find services like Aadhaar, Board Results, and Bill Payments easily.";
        }

        // --- 3. Advanced NLU Service Matching ---

        // Calculate scores for all services
        const scoredServices = serviceDB.map(s => ({
            service: s,
            score: calculateRelevance(tokens, s.name) + calculateRelevance(tokens, s.category || s.categoryId)
        })).filter(s => s.score > 0).sort((a, b) => b.score - a.score);

        // High confidence match
        if (scoredServices.length > 0 && scoredServices[0].score >= 20) {
            const topMatch = scoredServices[0].service;
            // If multiple good matches exist, show them all
            const groupMatches = scoredServices.filter(s => s.score >= scoredServices[0].score - 5).map(s => s.service);

            return {
                type: 'service_results',
                text: groupMatches.length === 1
                    ? `I've found the link for **${topMatch.name}**:`
                    : `I've found a few services that might be what you're looking for:`,
                results: groupMatches.slice(0, 4)
            };
        }

        // --- 4. Special Category Intent (Soft Matches) ---

        // Bill Payments
        if (tokens.some(t => ['electricity', 'municipal', 'property', 'tax', 'bill', 'pay'].includes(t))) {
            return {
                text: "Would you like me to show you our **Bill Payment** portals (Electricity, Water, or Property Tax)?",
                context: { type: 'affirm_generic', targetCat: 'electricity', label: 'Electricity & Bills' }
            };
        }

        // Education
        if (tokens.some(t => ['education', 'inter', 'result', 'board', 'school', 'exam', 'exam'].includes(t))) {
            const results = serviceDB.filter(s => s.category === 'education');
            return { type: 'service_results', text: "I've pulled up the **Board of Education & Results** portals for you:", results: results.slice(0, 4) };
        }

        // Transport
        if (tokens.some(t => ['transport', 'license', 'bus', 'rtc', 'train', 'booking'].includes(t))) {
            const results = serviceDB.filter(s => s.category === 'transport');
            return { type: 'service_results', text: "I've found the **Transport & Traveling** portals for you:", results: results.slice(0, 3) };
        }

        // Default Fallback
        return "I'm not quite sure about that specific request. Could you try asking about **'Aadhaar'**, **'SSC Results'**, **'Pay Current Bill'**, or **'Bus Pass'**?";
    }
}
