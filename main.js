const cars = [
    { id:1, brand:"دودج", model:"تشارجر", year:2023, price_iqd:95000000, price_usd:72000, condition:"جديد", category:"رياضية", hp:485, image:"https://images.unsplash.com/photo-1609521263047-f8f205293f24?w=800&q=80" },
    { id:2, brand:"فورد", model:"موستانج", year:2024, price_iqd:88000000, price_usd:67000, condition:"جديد", category:"رياضية", hp:450, image:"https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=800&q=80" },
    { id:3, brand:"شيفروليه", model:"كامارو", year:2023, price_iqd:82000000, price_usd:62000, condition:"مستعمل", category:"رياضية", hp:335, image:"https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800&q=80" },
    { id:4, brand:"BMW", model:"M4", year:2024, price_iqd:145000000, price_usd:110000, condition:"جديد", category:"رياضية", hp:503, image:"https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800&q=80" },
    { id:5, brand:"جيب", model:"رانغلر", year:2024, price_iqd:105000000, price_usd:80000, condition:"جديد", category:"SUV", hp:285, image:"https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=800&q=80" },
    { id:6, brand:"GMC", model:"يوكون", year:2023, price_iqd:115000000, price_usd:87000, condition:"مستعمل", category:"SUV", hp:355, image:"https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=800&q=80" }
];

const translations = {
    carDict: {
        "دودج": "Dodge",
        "تشارجر": "Charger",
        "فورد": "Ford",
        "موستانج": "Mustang",
        "شيفروليه": "Chevrolet",
        "كامارو": "Camaro",
        "BMW": "BMW",
        "M4": "M4",
        "جيب": "Jeep",
        "رانغلر": "Wrangler",
        "GMC": "GMC",
        "يوكون": "Yukon",
        "جديد": "New",
        "مستعمل": "Used",
        "مقارنة": "Compare",
        "أضف للمقارنة": "Add to Compare",
        "الماركة": "Brand",
        "الموديل": "Model",
        "السنة": "Year",
        "الحصان": "HP",
        "السعر": "Price",
        "الحالة": "Condition"
    }
};

let currentLang = 'ar';
let currentTheme = localStorage.getItem('theme') || 'dark';
let currentCurrency = 'IQD';
let currentCategory = 'all';
let selectedCars = [];

// DOM Elements
const htmlEl = document.documentElement;
const themeToggle = document.getElementById('themeToggle');
const langToggle = document.getElementById('langToggle');
const themeIcon = document.getElementById('themeIcon');
const carsGrid = document.getElementById('carsGrid');
const tabBtns = document.querySelectorAll('.tab-btn');
const currBtns = document.querySelectorAll('.curr-btn');
const mobileToggle = document.getElementById('mobileToggle');
const sidebar = document.getElementById('sidebar');
const sidebarOverlay = document.getElementById('sidebarOverlay');
const closeSidebar = document.getElementById('closeSidebar');

// Compare DOM
const compareBar = document.getElementById('compareBar');
const compareCount = document.getElementById('compareCount');
const compareThumbs = document.getElementById('compareThumbs');
const clearCompareBtn = document.getElementById('clearCompare');
const openCompareBtn = document.getElementById('openCompare');
const compareModal = document.getElementById('compareModal');
const closeModal = document.getElementById('closeModal');
const compareTable = document.getElementById('compareTable');

function init() {
    applyTheme(currentTheme);
    renderCars();
    setupEventListeners();
    setupCanvas();
    setupCountdown();
    setupScrollAnimations();
}

function setupEventListeners() {
    // Theme
    themeToggle.addEventListener('click', () => {
        currentTheme = currentTheme === 'dark' ? 'light' : 'dark';
        applyTheme(currentTheme);
    });

    // Language
    langToggle.addEventListener('click', () => {
        currentLang = currentLang === 'ar' ? 'en' : 'ar';
        htmlEl.lang = currentLang;
        htmlEl.dir = currentLang === 'ar' ? 'rtl' : 'ltr';
        langToggle.textContent = currentLang === 'ar' ? 'EN' : 'AR';
        
        document.querySelectorAll('[data-ar]').forEach(el => {
            el.textContent = el.getAttribute(`data-${currentLang}`);
        });

        renderCars();
        updateCompareTable();
    });

    // Currency
    currBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            currBtns.forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            currentCurrency = e.target.dataset.curr;
            renderCars();
            updateCompareTable();
        });
    });

    // Categories
    tabBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            tabBtns.forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            currentCategory = e.target.dataset.category;
            renderCars();
        });
    });

    // Mobile Menu
    mobileToggle.addEventListener('click', () => {
        sidebar.classList.add('active');
        sidebarOverlay.classList.add('active');
    });
    
    const closeMenu = () => {
        sidebar.classList.remove('active');
        sidebarOverlay.classList.remove('active');
    };
    
    closeSidebar.addEventListener('click', closeMenu);
    sidebarOverlay.addEventListener('click', closeMenu);
    document.querySelectorAll('.sidebar-links a').forEach(a => a.addEventListener('click', closeMenu));

    // Navbar Scroll
    window.addEventListener('scroll', () => {
        if(window.scrollY > 50) {
            document.getElementById('navbar').classList.add('scrolled');
        } else {
            document.getElementById('navbar').classList.remove('scrolled');
        }
    });

    // Compare Events
    clearCompareBtn.addEventListener('click', () => {
        selectedCars = [];
        updateCompareBar();
        renderCars(); // to uncheck checkboxes
    });

    openCompareBtn.addEventListener('click', () => {
        if(selectedCars.length < 2) {
            alert(currentLang === 'ar' ? 'اختر سيارتين على الأقل' : 'Select at least 2 cars');
            return;
        }
        updateCompareTable();
        compareModal.classList.add('active');
    });

    closeModal.addEventListener('click', () => {
        compareModal.classList.remove('active');
    });
}

function applyTheme(theme) {
    const moon = '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>';
    const sun = '<circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>';
    
    if (theme === 'light') {
        htmlEl.classList.add('light-mode');
        themeIcon.innerHTML = moon;
    } else {
        htmlEl.classList.remove('light-mode');
        themeIcon.innerHTML = sun;
    }
    localStorage.setItem('theme', theme);
}

function formatPrice(iqd, usd) {
    if (currentCurrency === 'IQD') {
        return new Intl.NumberFormat(currentLang === 'ar' ? 'ar-IQ' : 'en-US', {
            style: 'currency', currency: 'IQD', maximumFractionDigits: 0
        }).format(iqd).replace('IQD', 'د.ع');
    } else {
        return new Intl.NumberFormat(currentLang === 'ar' ? 'ar-IQ' : 'en-US', {
            style: 'currency', currency: 'USD', maximumFractionDigits: 0
        }).format(usd);
    }
}

function t(word) {
    return currentLang === 'ar' ? word : (translations.carDict[word] || word);
}

function renderCars() {
    let filteredCars = currentCategory === 'all' 
        ? [...cars] 
        : cars.filter(c => c.category === currentCategory);

    carsGrid.style.opacity = 0;

    setTimeout(() => {
        carsGrid.innerHTML = '';
        filteredCars.forEach((car, idx) => {
            const isSelected = selectedCars.includes(car.id);
            const brand = t(car.brand);
            const model = t(car.model);
            const condition = t(car.condition);
            const compareTxt = t("مقارنة");

            const div = document.createElement('div');
            div.className = 'car-card fade-in visible';
            div.style.transitionDelay = `${idx * 0.1}s`;

            div.innerHTML = `
                <div class="badge-ribbon">${condition}</div>
                <div class="hp-badge">${car.hp} HP</div>
                <div class="car-image">
                    <img src="${car.image}" alt="${brand} ${model}" loading="lazy">
                </div>
                <div class="car-info">
                    <div class="car-name">
                        ${brand} ${model}
                        <span class="car-year">${car.year}</span>
                    </div>
                    <div class="car-price">${formatPrice(car.price_iqd, car.price_usd)}</div>
                    <div class="car-actions">
                        <label class="compare-checkbox">
                            <input type="checkbox" onchange="toggleCompare(${car.id})" ${isSelected ? 'checked' : ''} ${!isSelected && selectedCars.length >= 3 ? 'disabled' : ''}>
                            ${compareTxt}
                        </label>
                    </div>
                </div>
            `;
            carsGrid.appendChild(div);
        });
        carsGrid.style.opacity = 1;
    }, 300);
}

// Global func for checkbox
window.toggleCompare = function(id) {
    if(selectedCars.includes(id)) {
        selectedCars = selectedCars.filter(cId => cId !== id);
    } else {
        if(selectedCars.length < 3) {
            selectedCars.push(id);
        }
    }
    updateCompareBar();
    renderCars();
};

function updateCompareBar() {
    compareCount.textContent = selectedCars.length;
    compareThumbs.innerHTML = '';
    
    selectedCars.forEach(id => {
        const car = cars.find(c => c.id === id);
        if(car) {
            const img = document.createElement('img');
            img.src = car.image;
            img.className = 'thumb-img';
            compareThumbs.appendChild(img);
        }
    });

    if(selectedCars.length >= 2) {
        compareBar.classList.add('visible');
    } else {
        compareBar.classList.remove('visible');
    }
}

function updateCompareTable() {
    if(selectedCars.length === 0) return;

    const selectedCarObjects = selectedCars.map(id => cars.find(c => c.id === id)).filter(Boolean);

    let html = `
        <tr>
            <th></th>
            ${selectedCarObjects.map(c => `<td><img src="${c.image}" alt="${t(c.brand)}"></td>`).join('')}
        </tr>
        <tr>
            <th>${t("الماركة")}</th>
            ${selectedCarObjects.map(c => `<td>${t(c.brand)}</td>`).join('')}
        </tr>
        <tr>
            <th>${t("الموديل")}</th>
            ${selectedCarObjects.map(c => `<td>${t(c.model)}</td>`).join('')}
        </tr>
        <tr>
            <th>${t("السنة")}</th>
            ${selectedCarObjects.map(c => `<td>${c.year}</td>`).join('')}
        </tr>
        <tr>
            <th>${t("الحصان")}</th>
            ${selectedCarObjects.map(c => `<td>${c.hp} HP</td>`).join('')}
        </tr>
        <tr>
            <th>${t("الحالة")}</th>
            ${selectedCarObjects.map(c => `<td>${t(c.condition)}</td>`).join('')}
        </tr>
        <tr>
            <th>${t("السعر")}</th>
            ${selectedCarObjects.map(c => `<td style="color:var(--primary-red); font-weight:bold;">${formatPrice(c.price_iqd, c.price_usd)}</td>`).join('')}
        </tr>
    `;
    
    compareTable.innerHTML = html;
}

// Canvas Particles
function setupCanvas() {
    const canvas = document.getElementById('particlesCanvas');
    const ctx = canvas.getContext('2d');
    
    let w = canvas.width = window.innerWidth;
    let h = canvas.height = document.getElementById('hero').offsetHeight;

    window.addEventListener('resize', () => {
        w = canvas.width = window.innerWidth;
        h = canvas.height = document.getElementById('hero').offsetHeight;
    });

    const particles = [];
    for(let i=0; i<50; i++) {
        particles.push({
            x: Math.random() * w,
            y: Math.random() * h,
            r: Math.random() * 2 + 1,
            dx: (Math.random() - 0.5) * 1,
            dy: (Math.random() - 0.5) * 1,
            color: Math.random() > 0.5 ? '#ff0033' : '#ffffff'
        });
    }

    function animate() {
        requestAnimationFrame(animate);
        ctx.clearRect(0, 0, w, h);
        
        particles.forEach(p => {
            p.x += p.dx;
            p.y += p.dy;
            
            if(p.x < 0 || p.x > w) p.dx = -p.dx;
            if(p.y < 0 || p.y > h) p.dy = -p.dy;
            
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fillStyle = p.color;
            ctx.fill();
        });
    }
    
    animate();
}

// Countdown setup
function setupCountdown() {
    // Target date 7 days from now
    const targetDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).getTime();

    const update = () => {
        const now = new Date().getTime();
        const dist = targetDate - now;

        if (dist < 0) return;

        const d = Math.floor(dist / (1000 * 60 * 60 * 24));
        const h = Math.floor((dist % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const m = Math.floor((dist % (1000 * 60 * 60)) / (1000 * 60));
        const s = Math.floor((dist % (1000 * 60)) / 1000);

        document.getElementById('cd-days').textContent = d.toString().padStart(2, '0');
        document.getElementById('cd-hours').textContent = h.toString().padStart(2, '0');
        document.getElementById('cd-minutes').textContent = m.toString().padStart(2, '0');
        document.getElementById('cd-seconds').textContent = s.toString().padStart(2, '0');
    };

    setInterval(update, 1000);
    update();
}

// Scroll animation triggers
function setupScrollAnimations() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if(entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });

    document.querySelectorAll('.fade-in, .slide-in-start, .slide-in-end').forEach(el => {
        observer.observe(el);
    });
}

document.addEventListener('DOMContentLoaded', init);
