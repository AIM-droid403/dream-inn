document.addEventListener('DOMContentLoaded', () => {
    
    // ==========================================
    // 1. Transparent Header Sticky Scroll Adaptation
    // ==========================================
    const mainHeader = document.querySelector('.main-header');
    
    const evaluateHeaderPosition = () => {
        if (window.scrollY > 60) {
            mainHeader.classList.add('scrolled');
        } else {
            mainHeader.classList.remove('scrolled');
        }
    };
    
    window.addEventListener('scroll', evaluateHeaderPosition);
    evaluateHeaderPosition(); // Initial execution check

    // ==========================================
    // 2. Responsive Mobile Sidebar Menu Canvas
    // ==========================================
    const mobileToggleBtn = document.querySelector('.mobile-nav-toggle');
    const navMenuCanvas = document.querySelector('.nav-menu');
    const navLinksList = document.querySelectorAll('.nav-link, .nav-btn');

    const toggleMobileNavigation = () => {
        const isExpanded = mobileToggleBtn.getAttribute('aria-expanded') === 'true';
        mobileToggleBtn.setAttribute('aria-expanded', !isExpanded);
        navMenuCanvas.classList.toggle('active');
        mobileToggleBtn.classList.toggle('hamburger-active');
    };

    mobileToggleBtn.addEventListener('click', toggleMobileNavigation);

    navLinksList.forEach(linkItem => {
        linkItem.addEventListener('click', () => {
            if (navMenuCanvas.classList.contains('active')) {
                toggleMobileNavigation();
            }
        });
    });

    // ==========================================
    // 3. Dynamic Native Intersection Observer Reveal Engine
    // ==========================================
    const revealTargetElements = document.querySelectorAll('.scroll-reveal');

    const scrollRevealObserver = new IntersectionObserver((entriesArray, selfObserver) => {
        entriesArray.forEach(entryItem => {
            if (entryItem.isIntersecting) {
                entryItem.target.classList.add('revealed');
                // Drop parsing weight once asset execution is triggered
                selfObserver.unobserve(entryItem.target);
            }
        });
    }, {
        threshold: 0.08,
        rootMargin: '0px 0px -40px 0px'
    });

    revealTargetElements.forEach(element => scrollRevealObserver.observe(element));

    // ==========================================
    // 4. Accommodation Selection Form Interlink
    // ==========================================
    const selectRoomButtons = document.querySelectorAll('.select-room-btn');
    const roomTypeDropdown = document.getElementById('room_type');

    selectRoomButtons.forEach(buttonElement => {
        buttonElement.addEventListener('click', (event) => {
            const contextualTargetValue = buttonElement.getAttribute('data-room');
            if (roomTypeDropdown && contextualTargetValue) {
                roomTypeDropdown.value = contextualTargetValue;
            }
        });
    });

    // ==========================================
    // 5. Media Portfolio Masonry Lightbox Engine
    // ==========================================
    const galleryItems = document.querySelectorAll('.gallery-item');
    const lightboxModal = document.getElementById('gallery-lightbox');
    const lightboxImage = document.getElementById('lightbox-main-img');
    const lightboxCaption = document.getElementById('lightbox-caption');
    const lightboxCloseBtn = document.querySelector('.lightbox-close');

    if (lightboxModal && galleryItems.length > 0) {
        galleryItems.forEach(item => {
            item.addEventListener('click', () => {
                const targetImageSource = item.querySelector('img').src;
                const targetAltDescription = item.querySelector('img').alt;
                
                lightboxImage.src = targetImageSource;
                lightboxCaption.textContent = targetAltDescription;
                lightboxModal.setAttribute('aria-hidden', 'false');
                document.body.style.overflow = 'hidden'; // Stop standard body scrolling
            });
        });

        const deactivateLightbox = () => {
            lightboxModal.setAttribute('aria-hidden', 'true');
            document.body.style.overflow = '';
            lightboxImage.src = ''; // Flush viewport asset weight
        };

        lightboxCloseBtn.addEventListener('click', deactivateLightbox);
        lightboxModal.addEventListener('click', (e) => {
            if (e.target === lightboxModal) deactivateLightbox();
        });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && lightboxModal.getAttribute('aria-hidden') === 'false') {
                deactivateLightbox();
            }
        });
    }

    // ==========================================
    // 6. Asynchronous Inquiry Validation & AJAX Submission
    // ==========================================
    const bookingForm = document.getElementById('hotel-reservation-form');
    const statusMessageBox = document.getElementById('form-status-msg');
    const submissionSubmitBtn = document.getElementById('submit-btn');

    if (bookingForm) {
        bookingForm.addEventListener('submit', function(event) {
            event.preventDefault(); // Stop default full page execution loop
            
            // Clean dynamic interface statuses
            statusMessageBox.className = 'form-status-hidden';
            statusMessageBox.textContent = '';

            // Core input value captures
            const customerName = document.getElementById('guest_name').value.trim();
            const customerEmail = document.getElementById('guest_email').value.trim();
            const customerPhone = document.getElementById('guest_phone').value.trim();
            const selectedRoom = document.getElementById('room_type').value;
            const targetCheckInStr = document.getElementById('check_in').value;
            const targetCheckOutStr = document.getElementById('check_out').value;

            // Runtime Functional Validations
            if (!customerName || !customerEmail || !customerPhone || !selectedRoom || !targetCheckInStr || !targetCheckOutStr) {
                renderFormFeedback('Please fill out all mandatory fields marked with an asterisk (*).', 'error');
                return;
            }

            const clientCheckInDate = new Date(targetCheckInStr);
            const clientCheckOutDate = new Date(targetCheckOutStr);
            const absoluteCurrentDate = new Date();
            absoluteCurrentDate.setHours(0,0,0,0);

            if (clientCheckInDate < absoluteCurrentDate) {
                renderFormFeedback('The Check-In Date cannot sit in the past.', 'error');
                return;
            }

            if (clientCheckOutDate <= clientCheckInDate) {
                renderFormFeedback('The Check-Out departure point must follow after your structural date of check-in.', 'error');
                return;
            }

            // Lock submission interface structures
            submissionSubmitBtn.disabled = true;
            submissionSubmitBtn.textContent = 'Processing Inquiries...';

            // Compile data payload
            const rawFormData = new FormData(bookingForm);

            // Execute Native Fetch Framework Async Request
            fetch(bookingForm.action, {
                method: 'POST',
                body: rawFormData,
                headers: {
                    'Accept': 'application/json'
                }
            })
            .then(async response => {
                const responseData = await response.json();
                if (response.ok && responseData.success) {
                    renderFormFeedback(responseData.message, 'success');
                    bookingForm.reset();
                } else {
                    renderFormFeedback(responseData.message || 'An error occurred during submission extraction processing.', 'error');
                }
            })
            .catch(() => {
                renderFormFeedback('Unable to reach reservation verification services. Please verify your internet connection or reach out directly via WhatsApp.', 'error');
            })
            .finally(() => {
                submissionSubmitBtn.disabled = false;
                submissionSubmitBtn.textContent = 'Send Booking Inquiry';
            });
        });
    }

    function renderFormFeedback(messageText, levelType) {
        statusMessageBox.textContent = messageText;
        if (levelType === 'success') {
            statusMessageBox.className = 'form-status-success';
            statusMessageBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        } else {
            statusMessageBox.className = 'form-status-error';
        }
    }
});