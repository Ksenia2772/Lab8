class FeedbackForm {
    constructor() {
        this.formDataKey = 'feedbackFormData';
        this.init();
    }

    init() {
        this.bindEvents();
        this.loadFormData();
        this.initSmoothScroll();
    }

    bindEvents() {
        // Открытие формы с разных кнопок
        document.getElementById('openFormBtn').addEventListener('click', () => {
            this.openForm();
        });



        // Закрытие формы
        document.getElementById('closeBtn').addEventListener('click', () => {
            this.closeForm();
        });

        // Закрытие по клику на overlay
        document.getElementById('modalOverlay').addEventListener('click', (e) => {
            if (e.target === document.getElementById('modalOverlay')) {
                this.closeForm();
            }
        });

        // Отправка формы
        document.getElementById('contactForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.submitForm();
        });

        // Сохранение данных при вводе
        document.querySelectorAll('#contactForm input, #contactForm textarea').forEach(element => {
            element.addEventListener('input', () => {
                this.saveFormData();
            });
        });

        // Обработка кнопки "Назад" в браузере
        window.addEventListener('popstate', (e) => {
            if (window.location.hash === '#feedback') {
                window.history.pushState(null, '', window.location.pathname);
            } else {
                this.closeForm();
            }
        });
    }

    initSmoothScroll() {
        // Плавная прокрутка для навигации
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                e.preventDefault();
                const target = document.querySelector(this.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            });
        });
    }

    openForm() {
        const modal = document.getElementById('modalOverlay');
        modal.classList.add('active');
        
        // Изменение URL с помощью History API
        window.history.pushState({ form: 'open' }, '', '#feedback');
        
        // Блокировка прокрутки body
        document.body.style.overflow = 'hidden';
    }

    closeForm() {
        const modal = document.getElementById('modalOverlay');
        modal.classList.remove('active');
        
        // Возврат к исходному URL
        if (window.location.hash === '#feedback') {
            window.history.back();
        }
        
        // Разблокировка прокрутки body
        document.body.style.overflow = '';
    }

    saveFormData() {
        const formData = {
            fullName: document.getElementById('fullName').value,
            email: document.getElementById('email').value,
            phone: document.getElementById('phone').value,
            organization: document.getElementById('organization').value,
            message: document.getElementById('messageText').value,
            privacyPolicy: document.getElementById('privacyPolicy').checked
        };
        
        localStorage.setItem(this.formDataKey, JSON.stringify(formData));
    }

    loadFormData() {
        const savedData = localStorage.getItem(this.formDataKey);
        if (savedData) {
            const formData = JSON.parse(savedData);
            
            document.getElementById('fullName').value = formData.fullName || '';
            document.getElementById('email').value = formData.email || '';
            document.getElementById('phone').value = formData.phone || '';
            document.getElementById('organization').value = formData.organization || '';
            document.getElementById('messageText').value = formData.message || '';
            document.getElementById('privacyPolicy').checked = formData.privacyPolicy || false;
        }
    }

    clearFormData() {
        localStorage.removeItem(this.formDataKey);
        document.getElementById('contactForm').reset();
    }

    showMessage(text, type) {
        const messageEl = document.getElementById('message');
        messageEl.textContent = text;
        messageEl.className = `message ${type}`;
        messageEl.style.display = 'block';
        
        // Автоматическое скрытие через 5 секунд
        setTimeout(() => {
            messageEl.style.display = 'none';
        }, 5000);
    }

    async submitForm() {
        const submitBtn = document.getElementById('submitBtn');
        const originalText = submitBtn.textContent;
        
        try {
            // Блокировка кнопки отправки
            submitBtn.disabled = true;
            submitBtn.textContent = 'Отправка...';

            // Сбор данных формы
            const formData = {
                fullName: document.getElementById('fullName').value,
                email: document.getElementById('email').value,
                phone: document.getElementById('phone').value,
                organization: document.getElementById('organization').value,
                message: document.getElementById('messageText').value,
                privacyPolicy: document.getElementById('privacyPolicy').checked,
                timestamp: new Date().toISOString()
            };

            const response = await fetch('https://formcarry.com/s/nT-W1IBxl0m', {
                method: 'POST',
                headers: {
                    'Accept': 'application/json',
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formData)
            });

            if (response.ok) {
                this.showMessage('✅ Ваше сообщение успешно отправлено! Мы свяжемся с вами в ближайшее время.', 'success');
                this.clearFormData();
                setTimeout(() => {
                    this.closeForm();
                }, 2000);
            } else {
                throw new Error(`Ошибка HTTP: ${response.status}`);
            }

        } catch (error) {
            console.error('Ошибка отправки формы:', error);
            this.showMessage('❌ Произошла ошибка при отправке формы. Пожалуйста, попробуйте еще раз или свяжитесь с нами другим способом.', 'error');
        } finally {
            // Разблокировка кнопки отправки
            submitBtn.disabled = false;
            submitBtn.textContent = originalText;
        }
    }
}

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
    new FeedbackForm();
    
    // Добавляем небольшую анимацию при скролле
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);

    // Наблюдаем за элементами для анимации
    document.querySelectorAll('.about-card, .benefit-item, .step').forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(20px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });
});