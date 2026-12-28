// Variables globales
let stars, moon, mountains3, mountains4, river, boat;
let lastScrollY = 0;
let ticking = false;

// Initialisation
document.addEventListener('DOMContentLoaded', function() {
    // Initialiser les éléments du parallaxe
    stars = document.getElementById('stars');
    moon = document.getElementById('moon');
    mountains3 = document.getElementById('mountains3');
    mountains4 = document.getElementById('mountains4');
    river = document.getElementById('river');
    boat = document.getElementById('boat');
    
    // Initialiser les composants
    initMobileMenu();
    initParallax();
    initThemeToggle();
    initBackToTop();
    initScrollAnimations();
    initSmoothScroll();
    initDownloadCV();
    initContactForm();
    initProjectFilters();
    
    // Mettre à jour l'année dans le footer
    updateFooterYear();
});

// Menu mobile
function setMenuOpen(open) {
    const menuToggle = document.getElementById('menuToggle');
    document.getElementById('navLinks').classList.toggle('active', open);
    menuToggle.setAttribute('aria-expanded', open);
    menuToggle.querySelector('i').className = open ? 'fas fa-times' : 'fas fa-bars';
}

function initMobileMenu() {
    const menuToggle = document.getElementById('menuToggle');
    const isOpen = () => menuToggle.getAttribute('aria-expanded') === 'true';
    
    menuToggle.addEventListener('click', () => setMenuOpen(!isOpen()));
    
    // Fermer le menu en cliquant sur un lien, ou avec Échap
    document.querySelectorAll('.nav-links a').forEach(link => {
        link.addEventListener('click', () => setMenuOpen(false));
    });
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && isOpen()) {
            setMenuOpen(false);
            menuToggle.focus();
        }
    });
}

// Effet parallaxe optimisé
function initParallax() {
    window.addEventListener('scroll', function() {
        lastScrollY = window.scrollY;
        
        if (!ticking) {
            window.requestAnimationFrame(function() {
                updateParallax(lastScrollY);
                updateHeader();
                updateActiveNav();
                ticking = false;
            });
            ticking = true;
        }
    });
}

function updateParallax(scrollY) {
    const elements = {
        stars: { element: stars, multiplier: 0.5 },
        moon: { element: moon, multiplier: 1.5 },
        mountains3: { element: mountains3, multiplier: 0.8 },
        mountains4: { element: mountains4, multiplier: 0.6 },
        river: { element: river, multiplier: 0.4 },
        boat: { element: boat, multiplier: 1.2 }
    };
    
    Object.keys(elements).forEach(key => {
        const { element, multiplier } = elements[key];
        if (element) {
            const value = scrollY * multiplier;
            
            switch(key) {
                case 'stars':
                case 'mountains3':
                case 'mountains4':
                    element.style.transform = `translateY(${value * 0.5}px)`;
                    break;
                case 'moon':
                    element.style.transform = `translateY(${value * 0.8}px)`;
                    break;
                case 'river':
                    element.style.transform = `translateY(${value * 0.3}px)`;
                    break;
                case 'boat':
                    element.style.transform = `translateY(${value * 0.2}px) translateX(${value * 3}px)`;
                    break;
            }
        }
    });
    
    // Animation du titre
    const heroTitle = document.querySelector('.hero-title');
    if (heroTitle) {
        heroTitle.style.scale = Math.max(0.57, 1 - scrollY / 560);
        heroTitle.style.opacity = Math.max(0, 1 - scrollY * 0.002);
    }
    
    // Animation du sous-titre
    const heroSubtitle = document.querySelector('.hero-subtitle');
    if (heroSubtitle) {
        heroSubtitle.style.opacity = Math.max(0, 1 - scrollY * 0.002);
    }
}

// Header scroll effect - Amélioré
function updateHeader() {
    const header = document.querySelector('header');
    const scrollY = window.scrollY;
    
    if (scrollY > 100) {
        header.classList.add('scrolled');
    } else {
        header.classList.remove('scrolled');
    }
}

// Navigation active au scroll
function updateActiveNav() {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-links a');
    
    let current = '';
    const scrollY = window.scrollY + 100;
    
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.clientHeight;
        
        if (scrollY >= sectionTop && scrollY < sectionTop + sectionHeight) {
            current = section.getAttribute('id');
        }
    });
    
    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${current}`) {
            link.classList.add('active');
        }
    });
}

// Toggle theme sombre/clair
function initThemeToggle() {
    const themeToggle = document.querySelector('.theme-toggle');
    const themeIcon = document.getElementById('themeIcon');
    
    if (!themeToggle || !themeIcon) return;
    
    // Le thème initial est posé par le script du <head>
    updateThemeIcon(document.documentElement.getAttribute('data-theme'));
    
    themeToggle.addEventListener('click', function() {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        
        const applyTheme = () => {
            document.documentElement.setAttribute('data-theme', newTheme);
            localStorage.setItem('theme', newTheme);
            updateThemeIcon(newTheme);
            return heroImagesReady();
        };
        
        // Fondu entre le jour et la nuit, si le navigateur le permet
        if (document.startViewTransition && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            // Un nouveau clic annule le fondu en cours : ce rejet est normal
            document.startViewTransition(applyTheme).ready.catch(() => {});
        } else {
            applyTheme();
        }
    });
}

// Attend les images de jour (définies en CSS) pour que le fondu ne montre pas une scène vide
function heroImagesReady() {
    return Promise.allSettled([...document.querySelectorAll('.hero img')].map(img => {
        const url = getComputedStyle(img).content.match(/url\("(.+?)"\)/);
        if (!url) return img.decode();
        const dayImage = new Image();
        dayImage.src = url[1];
        return dayImage.decode();
    }));
}

function updateThemeIcon(theme) {
    const themeIcon = document.getElementById('themeIcon');
    if (themeIcon) {
        themeIcon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
    }
}

// Back to top button
function initBackToTop() {
    const backToTopBtn = document.getElementById('backToTop');
    
    if (!backToTopBtn) return;
    
    window.addEventListener('scroll', function() {
        if (window.scrollY > 300) {
            backToTopBtn.style.display = 'flex';
        } else {
            backToTopBtn.style.display = 'none';
        }
    });
    
    backToTopBtn.addEventListener('click', function() {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
}

// Animation au scroll
function initScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-in');
                
                // Animation spécifique pour les barres de compétences
                if (entry.target.classList.contains('skill-item')) {
                    const skillBar = entry.target.querySelector('.skill-bar');
                    if (skillBar) {
                        const width = skillBar.style.width;
                        skillBar.style.width = '0';
                        setTimeout(() => {
                            skillBar.style.width = width;
                        }, 100);
                    }
                }
            }
        });
    }, observerOptions);
    
    // Observer les éléments à animer
    document.querySelectorAll('.about-card, .project-card, .timeline-item, .skill-item, .education-card, .cert-card, .contact-card').forEach(el => {
        el.classList.add('reveal');
        observer.observe(el);
    });
}

// Navigation fluide
function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const targetId = this.getAttribute('href');
            
            if (targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                e.preventDefault();
                
                // Scroll vers la section
                const headerHeight = document.querySelector('header').offsetHeight;
                const targetPosition = targetElement.offsetTop - headerHeight;
                
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
                
                // Mettre à jour la navigation active
                setTimeout(() => {
                    updateActiveNav();
                }, 500);
            }
        });
    });
}

// Téléchargement du CV
function initDownloadCV() {
    const downloadBtn = document.getElementById('downloadCV');
    
    if (downloadBtn) {
        downloadBtn.addEventListener('click', function(e) {
            e.preventDefault();
            
            // Créer un lien temporaire pour le téléchargement
            const link = document.createElement('a');
            link.href = 'CV_Ahmed_Hatim_Fasih.pdf';
            link.download = 'CV_Ahmed_Hatim_Fasih.pdf';
            document.body.appendChild(link);
            
            try {
                link.click();
            } catch (error) {
                console.error('Erreur lors du téléchargement:', error);
                alert('Le fichier CV n\'a pas pu être téléchargé. Veuillez vérifier que le fichier "CV_Ahmed_Hatim_Fasih.pdf" existe dans le dossier racine.');
            }
            
            document.body.removeChild(link);
        });
    }
}

// Filtres des projets
function initProjectFilters() {
    const buttons = document.querySelectorAll('.filter-btn');
    
    buttons.forEach(button => {
        button.addEventListener('click', () => {
            const filter = button.dataset.filter;
            buttons.forEach(b => b.setAttribute('aria-pressed', b === button));
            document.querySelectorAll('.project-card').forEach(card => {
                card.hidden = filter !== 'all' && card.dataset.category !== filter;
            });
            // Sur mobile la grille défile : revenir au premier projet du filtre
            document.querySelector('.projects-grid').scrollLeft = 0;
            // 4 projets : 2 par ligne plutôt que 3 + 1
            const visible = document.querySelectorAll('.project-card:not([hidden])').length;
            document.querySelector('.projects-grid').classList.toggle('two-columns', visible === 4);
        });
    });
}

// Formulaire de contact
function initContactForm() {
    const contactForm = document.getElementById('contactForm');
    const formMessage = document.getElementById('formMessage');
    
    if (!contactForm || !formMessage) return;
    
    contactForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        // Récupérer les valeurs du formulaire
        const name = document.getElementById('name').value.trim();
        const email = document.getElementById('email').value.trim();
        const message = document.getElementById('message').value.trim();
        
        // Validation simple
        if (!name || !email || !message) {
            showFormMessage('Veuillez remplir tous les champs obligatoires.', 'error');
            return;
        }
        
        if (!isValidEmail(email)) {
            showFormMessage('Veuillez entrer une adresse email valide.', 'error');
            return;
        }
        
        const submitBtn = contactForm.querySelector('.submit-btn');
        submitBtn.disabled = true;
        showFormMessage('Envoi du message en cours...', 'success');
        
        // Netlify Forms reçoit le message et l'envoie par email
        try {
            const response = await fetch('/', {
                method: 'POST',
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                body: new URLSearchParams(new FormData(contactForm)).toString()
            });
            if (!response.ok) throw new Error(response.status);
            
            showFormMessage('Merci ! Votre message a bien été envoyé.', 'success');
            contactForm.reset();
        } catch (error) {
            console.error('Envoi du formulaire impossible :', error);
            showFormMessage("Le message n'a pas pu être envoyé. Écrivez-moi à hatimfasih2005@gmail.com.", 'error');
        } finally {
            submitBtn.disabled = false;
        }
    });
}

function showFormMessage(text, type) {
    const formMessage = document.getElementById('formMessage');
    if (!formMessage) return;
    
    formMessage.textContent = text;
    formMessage.className = `form-message ${type}`;
    formMessage.style.display = 'block';
    
    // Masquer le message après 5 secondes
    clearTimeout(formMessage.hideTimer);
    if (type === 'success') {
        formMessage.hideTimer = setTimeout(() => {
            formMessage.style.display = 'none';
        }, 5000);
    }
}

function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Mettre à jour l'année dans le footer
function updateFooterYear() {
    const yearElement = document.querySelector('.footer-bottom p');
    if (yearElement) {
        const currentYear = new Date().getFullYear();
        yearElement.innerHTML = `&copy; ${currentYear} Ahmed Hatim Fasih. Tous droits réservés.`;
    }
}

// Initialiser la navigation active au chargement
updateActiveNav();