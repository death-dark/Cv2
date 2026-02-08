// ===== نظام إدارة التطبيق =====
class CVApp {
    constructor() {
        this.currentStep = 1;
        this.totalSteps = 4;
        this.data = this.loadData() || this.getDefaultData();
        this.init();
    }

    // تهيئة التطبيق
    init() {
        this.showStep(this.currentStep);
        this.setupEventListeners();
        this.loadFormData();
        this.updateProgress();
        this.setupStepDots();
    }

    // إعداد مستمعي الأحداث
    setupEventListeners() {
        // أزرار التنقل الرئيسية
        document.getElementById('nextBtn').addEventListener('click', () => this.nextStep());
        document.getElementById('prevBtn').addEventListener('click', () => this.prevStep());
        
        // أزرار إضافة الخبرات والمهارات
        document.getElementById('addExperienceBtn')?.addEventListener('click', () => this.addExperience());
        document.getElementById('addSkillBtn')?.addEventListener('click', () => this.addSkill());
        
        // أزرار الإجراءات
        document.getElementById('printBtn')?.addEventListener('click', () => this.printCV());
        document.getElementById('copyBtn')?.addEventListener('click', () => this.copyCV());
        document.getElementById('newBtn')?.addEventListener('click', () => this.startOver());
        
        // مستمعي الإدخال للبيانات
        this.setupInputListeners();
        
        // مستمعي النقاط العلوية
        this.setupStepDots();
        
        // إدخال المهارات بالإنتر
        document.getElementById('skillInput')?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                this.addSkill();
            }
        });
        
        // إدخال الخبرات بالإنتر
        ['company', 'jobRole', 'workDuration'].forEach(id => {
            document.getElementById(id)?.addEventListener('keypress', (e) => {
                if (e.key === 'Enter' && e.target.value.trim()) {
                    e.preventDefault();
                    this.addExperience();
                }
            });
        });
    }

    // ===== نظام الخطوات =====
    
    // الانتقال للخطوة التالية
    nextStep() {
        // التحقق من البيانات في الخطوة الحالية
        if (this.validateCurrentStep()) {
            // حفظ البيانات أولاً
            this.saveFormData();
            this.saveData();
            
            // الانتقال للخطوة التالية
            if (this.currentStep < this.totalSteps) {
                this.currentStep++;
                this.showStep(this.currentStep);
                this.updateProgress();
            }
        }
    }

    // الانتقال للخطوة السابقة
    prevStep() {
        if (this.currentStep > 1) {
            this.saveFormData();
            this.currentStep--;
            this.showStep(this.currentStep);
            this.updateProgress();
        }
    }

    // الانتقال لخطوة محددة
    goToStep(stepNumber) {
        if (stepNumber >= 1 && stepNumber <= this.totalSteps) {
            this.saveFormData();
            this.currentStep = stepNumber;
            this.showStep(this.currentStep);
            this.updateProgress();
        }
    }

    // عرض الخطوة المحددة
    showStep(stepNumber) {
        // إخفاء جميع الخطوات
        document.querySelectorAll('.step').forEach(step => {
            step.classList.remove('active');
        });
        
        // إظهار الخطوة المطلوبة
        const stepElement = document.getElementById(`step${stepNumber}`);
        if (stepElement) {
            stepElement.classList.add('active');
        }
        
        // تحديث رقم الخطوة
        document.getElementById('currentStepNum').textContent = stepNumber;
        
        // تحديث أزرار التنقل
        this.updateNavigationButtons();
        
        // تحديث النقاط العلوية
        this.updateStepDots();
        
        // إذا كانت الخطوة الرابعة، تحديث المعاينة
        if (stepNumber === 4) {
            this.updatePreview();
        }
    }

    // تحديث أزرار التنقل
    updateNavigationButtons() {
        const prevBtn = document.getElementById('prevBtn');
        const nextBtn = document.getElementById('nextBtn');
        
        if (this.currentStep === 1) {
            prevBtn.style.opacity = '0.6';
            prevBtn.style.cursor = 'not-allowed';
            prevBtn.disabled = true;
            nextBtn.textContent = 'التالي ';
        } else if (this.currentStep === this.totalSteps) {
            prevBtn.style.opacity = '1';
            prevBtn.style.cursor = 'pointer';
            prevBtn.disabled = false;
            nextBtn.style.display = 'none';
        } else {
            prevBtn.style.opacity = '1';
            prevBtn.style.cursor = 'pointer';
            prevBtn.disabled = false;
            nextBtn.style.display = 'flex';
            nextBtn.textContent = 'التالي ';
        }
    }

    // تحديث شريط التقدم
    updateProgress() {
        const progress = (this.currentStep / this.totalSteps) * 100;
        document.getElementById('progressLine').style.width = `${progress}%`;
    }

    // إعداد النقاط العلوية
    setupStepDots() {
        document.querySelectorAll('.dot').forEach(dot => {
            dot.addEventListener('click', () => {
                const stepNumber = parseInt(dot.getAttribute('data-step'));
                this.goToStep(stepNumber);
            });
        });
    }

    // تحديث النقاط العلوية
    updateStepDots() {
        document.querySelectorAll('.dot').forEach(dot => {
            const stepNumber = parseInt(dot.getAttribute('data-step'));
            if (stepNumber === this.currentStep) {
                dot.classList.add('active');
            } else {
                dot.classList.remove('active');
            }
        });
    }

    // ===== التحقق من البيانات =====
    
    validateCurrentStep() {
        switch(this.currentStep) {
            case 1:
                return this.validateStep1();
            case 2:
            case 3:
                return true; // اختيارية
            default:
                return true;
        }
    }

    validateStep1() {
        const fullName = document.getElementById('fullName').value.trim();
        const email = document.getElementById('email').value.trim();
        
        let isValid = true;
        let message = '';
        
        if (!fullName) {
            isValid = false;
            message = '⚠️ الرجاء إدخال الاسم الكامل';
            this.highlightField('fullName');
        } else if (!email) {
            isValid = false;
            message = '📧 الرجاء إدخال البريد الإلكتروني';
            this.highlightField('email');
        } else if (!this.isValidEmail(email)) {
            isValid = false;
            message = '❌ البريد الإلكتروني غير صحيح';
            this.highlightField('email');
        }
        
        if (!isValid) {
            this.showMessage(message, 'error');
            return false;
        }
        
        return true;
    }

    highlightField(fieldId) {
        const field = document.getElementById(fieldId);
        if (field) {
            field.style.borderColor = '#ff4757';
            field.style.boxShadow = '0 0 0 3px rgba(255, 71, 87, 0.2)';
            
            setTimeout(() => {
                field.style.borderColor = '';
                field.style.boxShadow = '';
            }, 3000);
        }
    }

    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    // ===== إدارة البيانات =====
    
    getDefaultData() {
        return {
            personalInfo: {
                fullName: '',
                jobTitle: '',
                email: '',
                phone: '',
                address: '',
                summary: ''
            },
            experiences: [],
            education: {
                degree: '',
                university: '',
                studyField: '',
                gradYear: ''
            },
            skills: ['HTML', 'CSS', 'JavaScript'],
            languages: [
                { name: 'العربية', level: 'ممتاز' },
                { name: '', level: 'جيد' }
            ],
            personalSkills: ''
        };
    }

    // حفظ البيانات في النموذج
    saveFormData() {
        // المعلومات الشخصية
        this.data.personalInfo.fullName = document.getElementById('fullName')?.value || '';
        this.data.personalInfo.jobTitle = document.getElementById('jobTitle')?.value || '';
        this.data.personalInfo.email = document.getElementById('email')?.value || '';
        this.data.personalInfo.phone = document.getElementById('phone')?.value || '';
        this.data.personalInfo.address = document.getElementById('address')?.value || '';
        this.data.personalInfo.summary = document.getElementById('summary')?.value || '';
        
        // التعليم
        this.data.education.degree = document.getElementById('degree')?.value || '';
        this.data.education.university = document.getElementById('university')?.value || '';
        this.data.education.studyField = document.getElementById('studyField')?.value || '';
        this.data.education.gradYear = document.getElementById('gradYear')?.value || '';
        
        // اللغات
        this.data.languages[0].name = document.getElementById('language1')?.value || 'العربية';
        this.data.languages[0].level = document.getElementById('language1Level')?.value || 'ممتاز';
        this.data.languages[1].name = document.getElementById('language2')?.value || '';
        this.data.languages[1].level = document.getElementById('language2Level')?.value || 'جيد';
        
        // المهارات الشخصية
        this.data.personalSkills = document.getElementById('personalSkills')?.value || '';
    }

    // تحميل البيانات في النموذج
    loadFormData() {
        // المعلومات الشخصية
        if (document.getElementById('fullName')) {
            document.getElementById('fullName').value = this.data.personalInfo.fullName || '';
            document.getElementById('jobTitle').value = this.data.personalInfo.jobTitle || '';
            document.getElementById('email').value = this.data.personalInfo.email || '';
            document.getElementById('phone').value = this.data.personalInfo.phone || '';
            document.getElementById('address').value = this.data.personalInfo.address || '';
            document.getElementById('summary').value = this.data.personalInfo.summary || '';
        }
        
        // التعليم
        if (document.getElementById('degree')) {
            document.getElementById('degree').value = this.data.education.degree || '';
            document.getElementById('university').value = this.data.education.university || '';
            document.getElementById('studyField').value = this.data.education.studyField || '';
            document.getElementById('gradYear').value = this.data.education.gradYear || '';
        }
        
        // اللغات
        if (document.getElementById('language1')) {
            document.getElementById('language1').value = this.data.languages[0]?.name || 'العربية';
            document.getElementById('language1Level').value = this.data.languages[0]?.level || 'ممتاز';
            document.getElementById('language2').value = this.data.languages[1]?.name || '';
            document.getElementById('language2Level').value = this.data.languages[1]?.level || 'جيد';
        }
        
        // المهارات الشخصية
        if (document.getElementById('personalSkills')) {
            document.getElementById('personalSkills').value = this.data.personalSkills || '';
        }
        
        // تحديث قائمة المهارات
        this.updateSkillsDisplay();
        
        // تحديث قائمة الخبرات
        this.updateExperiencesList();
    }

    // إعداد مستمعي الإدخال
    setupInputListeners() {
        // مستمع لحفظ البيانات عند التغيير
        const inputs = document.querySelectorAll('input, textarea, select');
        inputs.forEach(input => {
            input.addEventListener('input', () => {
                this.saveFormData();
                this.saveData();
            });
            
            input.addEventListener('change', () => {
                this.saveFormData();
                this.saveData();
            });
        });
    }

    // ===== الخبرات =====
    
    addExperience() {
        const company = document.getElementById('company').value.trim();
        const jobRole = document.getElementById('jobRole').value.trim();
        const duration = document.getElementById('workDuration').value.trim();
        const location = document.getElementById('workLocation')?.value.trim() || '';
        const description = document.getElementById('workDescription').value.trim();
        
        if (company && jobRole) {
            if (!this.data.experiences) {
                this.data.experiences = [];
            }
            
            this.data.experiences.push({
                company,
                jobRole,
                duration,
                location,
                description
            });
            
            // تفريغ الحقول
            document.getElementById('company').value = '';
            document.getElementById('jobRole').value = '';
            document.getElementById('workDuration').value = '';
            if (document.getElementById('workLocation')) {
                document.getElementById('workLocation').value = '';
            }
            document.getElementById('workDescription').value = '';
            
            this.updateExperiencesList();
            this.saveData();
            this.showMessage('✅ تم إضافة الخبرة بنجاح!', 'success');
        } else {
            this.showMessage('⚠️ الرجاء إدخال اسم الشركة والمسمى الوظيفي', 'error');
        }
    }

    updateExperiencesList() {
        const listContainer = document.getElementById('experiencesList');
        if (!listContainer) return;
        
        listContainer.innerHTML = '';
        
        if (this.data.experiences && this.data.experiences.length > 0) {
            this.data.experiences.forEach((exp, index) => {
                const expElement = document.createElement('div');
                expElement.className = 'experience-item';
                expElement.innerHTML = `
                    <div class="exp-header">
                        <strong>${exp.jobRole}</strong> 
                        <span class="exp-company">${exp.company}</span>
                        <span class="exp-duration">${exp.duration}</span>
                        <button class="exp-remove" onclick="cvApp.removeExperience(${index})">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    ${exp.location ? `<div class="exp-location">📍 ${exp.location}</div>` : ''}
                    ${exp.description ? `<p class="exp-desc">${exp.description}</p>` : ''}
                `;
                listContainer.appendChild(expElement);
            });
        } else {
            listContainer.innerHTML = '<div class="empty-list">لا توجد خبرات مضافة بعد</div>';
        }
    }

    removeExperience(index) {
        if (this.data.experiences && this.data.experiences[index]) {
            this.data.experiences.splice(index, 1);
            this.updateExperiencesList();
            this.saveData();
            this.showMessage('🗑️ تم حذف الخبرة', 'info');
        }
    }

    // ===== المهارات =====
    
    addSkill() {
        const skillInput = document.getElementById('skillInput');
        const skill = skillInput.value.trim();
        
        if (skill) {
            if (!this.data.skills) {
                this.data.skills = [];
            }
            
            if (!this.data.skills.includes(skill)) {
                this.data.skills.push(skill);
                this.updateSkillsDisplay();
                skillInput.value = '';
                this.saveData();
                this.showMessage('✅ تم إضافة المهارة: ' + skill, 'success');
            } else {
                this.showMessage('⚠️ هذه المهارة موجودة بالفعل', 'warning');
            }
        }
    }

    updateSkillsDisplay() {
        const container = document.getElementById('skillsContainer');
        if (!container) return;
        
        container.innerHTML = '';
        
        if (this.data.skills && this.data.skills.length > 0) {
            this.data.skills.forEach((skill, index) => {
                const skillElement = document.createElement('div');
                skillElement.className = 'skill-item';
                skillElement.innerHTML = `
                    ${skill}
                    <span class="skill-remove" onclick="cvApp.removeSkill(${index})">
                        <i class="fas fa-times"></i>
                    </span>
                `;
                container.appendChild(skillElement);
            });
        } else {
            container.innerHTML = '<div class="empty-list">أضف مهاراتك التقنية</div>';
        }
    }

    removeSkill(index) {
        if (this.data.skills && this.data.skills[index]) {
            const removedSkill = this.data.skills[index];
            this.data.skills.splice(index, 1);
            this.updateSkillsDisplay();
            this.saveData();
            this.showMessage('🗑️ تم حذف المهارة: ' + removedSkill, 'info');
        }
    }

    // ===== المعاينة =====
    
    updatePreview() {
        // المعلومات الشخصية
        this.updatePreviewElement('cvName', this.data.personalInfo.fullName || 'الاسم الكامل');
        this.updatePreviewElement('cvTitle', this.data.personalInfo.jobTitle || 'المسمى الوظيفي');
        this.updatePreviewElement('cvEmail', this.data.personalInfo.email || 'email@example.com');
        this.updatePreviewElement('cvPhone', this.data.personalInfo.phone || '05X XXX XXXX');
        this.updatePreviewElement('cvAddress', this.data.personalInfo.address || 'المدينة، الدولة');
        this.updatePreviewElement('cvSummary', this.data.personalInfo.summary || 'لا يوجد ملخص شخصي');
        
        // الخبرات
        this.updateExperiencesPreview();
        
        // التعليم
        this.updateEducationPreview();
        
        // المهارات
        this.updateSkillsPreview();
    }

    updatePreviewElement(id, value) {
        const element = document.getElementById(id);
        if (element) {
            element.textContent = value;
        }
    }

    updateExperiencesPreview() {
        const container = document.getElementById('cvExperiences');
        if (!container) return;
        
        container.innerHTML = '';
        
        if (this.data.experiences && this.data.experiences.length > 0) {
            this.data.experiences.forEach(exp => {
                const expElement = document.createElement('div');
                expElement.className = 'cv-item';
                expElement.innerHTML = `
                    <div class="cv-item-title">${exp.jobRole} - ${exp.company}</div>
                    <div class="cv-item-date">${exp.duration}</div>
                    ${exp.description ? `<p>${exp.description}</p>` : ''}
                `;
                container.appendChild(expElement);
            });
        } else {
            container.innerHTML = '<p class="empty-preview">لا توجد خبرات عمل</p>';
        }
    }

    updateEducationPreview() {
        const container = document.getElementById('cvEducation');
        if (!container) return;
        
        container.innerHTML = '';
        
        if (this.data.education.degree || this.data.education.university) {
            const eduElement = document.createElement('div');
            eduElement.className = 'cv-item';
            
            let title = '';
            if (this.data.education.degree && this.data.education.studyField) {
                title = `${this.data.education.degree} في ${this.data.education.studyField}`;
            } else {
                title = this.data.education.degree || 'المؤهل العلمي';
            }
            
  