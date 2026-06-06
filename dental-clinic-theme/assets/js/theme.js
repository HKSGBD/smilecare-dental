/**
 * Dental Clinic Theme Javascript
 * Rebuilt with bespoke, high-performance senior engineering patterns.
 * 
 * Features:
 * 1. Desktop-Only Inertial Momentum (Lerp) Scroll Engine
 * 2. Kinetic Heading Text Splitter (for staggered text entrance)
 * 3. Intersection Observer with dynamic stagger delays
 * 4. Pointer-events based Before/After comparison slider
 * 5. Simulated AI Diagnostic scanner with typed telemetry & circular SVG gauges
 * 6. Swipable, hardware-accelerated specialist team carousel
 * 7. FAQ accordion height transitions via scrollHeight
 * 8. Spotlight mouse-glow card hover interaction
 * 9. AJAX booking integration supporting nonces
 */

document.addEventListener('DOMContentLoaded', () => {
	// Initialize smooth scroll engine for desktop
	const smoothScroll = new SmoothScroll({
		lerp: 0.08,
		breakpoint: 992
	});

	// Initialize all page interactions
	initMobileMenu();
	initTextSplitter();
	initScrollAnimations();
	initParallaxScroll(smoothScroll);
	initHeaderScroll(smoothScroll);
	initBeforeAfterSlider();
	initDoctorsCarousel();
	initFAQAccordion();
	initAppointmentBooking();
	initServiceHoverSpotlight();
	initScrollProgressBar();
	initCursorGlow();
	initCountUpAnimations();
	initCardTilt();
	initParticleCanvas();
});

/* ==========================================================================
   1. Desktop-Only Inertial Momentum (Lerp) Scroll Engine
   ========================================================================== */
class SmoothScroll {
	constructor(options = {}) {
		this.options = Object.assign({
			lerp: 0.08,
			breakpoint: 992
		}, options);

		this.isActive = false;
		this.currentY = 0;
		this.targetY = 0;
		this.bodyHeight = 0;
		this.rafId = null;

		this.dom = {
			wrapper: null,
			content: null
		};

		this.init();
	}

	init() {
		if (window.innerWidth > this.options.breakpoint && !this.isActive) {
			this.setupDOM();
			this.setupEvents();
			this.isActive = true;
			this.animate();
		}
	}

	setupDOM() {
		// Create smooth scrolling container elements
		this.dom.wrapper = document.createElement('div');
		this.dom.wrapper.id = 'smooth-scroll-wrapper';
		this.dom.content = document.createElement('div');
		this.dom.content.id = 'smooth-scroll-content';

		// Apply fixed viewport styles to wrapper
		Object.assign(this.dom.wrapper.style, {
			position: 'fixed',
			top: '0',
			left: '0',
			width: '100%',
			height: '100%',
			overflow: 'hidden',
			zIndex: '1'
		});

		// Apply hardware accelerated styles to content container
		Object.assign(this.dom.content.style, {
			width: '100%',
			willChange: 'transform',
			display: 'flow-root' // Prevents margin collapsing
		});

		// Extract direct children of body to move inside the scroll wrapper
		const children = Array.from(document.body.children);
		const toWrap = children.filter(child => {
			const tag = child.tagName;
			return tag !== 'SCRIPT' &&
			       tag !== 'STYLE' &&
			       tag !== 'HEADER' &&
			       !child.classList.contains('preview-bar') &&
			       child !== this.dom.wrapper;
		});

		document.body.appendChild(this.dom.wrapper);
		this.dom.wrapper.appendChild(this.dom.content);
		toWrap.forEach(el => this.dom.content.appendChild(el));

		this.layout();
	}

	layout() {
		if (!this.isActive) return;
		this.bodyHeight = this.dom.content.scrollHeight;
		document.body.style.height = `${this.bodyHeight}px`;
	}

	setupEvents() {
		this.onScroll = this.onScroll.bind(this);
		this.onResize = this.onResize.bind(this);

		window.addEventListener('scroll', this.onScroll, { passive: true });
		window.addEventListener('resize', this.onResize, { passive: true });

		// Use ResizeObserver to dynamically update height (e.g. accordion/scanner changes)
		this.resizeObserver = new ResizeObserver(() => this.layout());
		this.resizeObserver.observe(this.dom.content);
	}

	onScroll() {
		this.targetY = window.scrollY;
	}

	onResize() {
		if (window.innerWidth <= this.options.breakpoint) {
			this.destroy();
		} else if (!this.isActive) {
			this.init();
		} else {
			this.layout();
		}
	}

	animate() {
		if (!this.isActive) return;

		// Linear interpolation formula: current + (target - current) * lerp
		this.currentY += (this.targetY - this.currentY) * this.options.lerp;

		// Snap to target if value is minimal to avoid subpixel calculation rendering lag
		if (Math.abs(this.targetY - this.currentY) < 0.05) {
			this.currentY = this.targetY;
		}

		// Apply hardware-accelerated translation matrix
		this.dom.content.style.transform = `translate3d(0, -${this.currentY.toFixed(2)}px, 0)`;

		// Dispatch custom hook for components that depend on smooth scroll coordinate ticks
		window.dispatchEvent(new CustomEvent('smoothscroll', {
			detail: { scrollY: this.currentY }
		}));

		this.rafId = requestAnimationFrame(() => this.animate());
	}

	destroy() {
		if (!this.isActive) return;
		this.isActive = false;

		window.removeEventListener('scroll', this.onScroll);
		window.removeEventListener('resize', this.onResize);
		if (this.rafId) cancelAnimationFrame(this.rafId);
		if (this.resizeObserver) this.resizeObserver.disconnect();

		// Put elements back to native root
		const elements = Array.from(this.dom.content.children);
		elements.forEach(el => document.body.appendChild(el));

		if (this.dom.wrapper && this.dom.wrapper.parentNode) {
			this.dom.wrapper.parentNode.removeChild(this.dom.wrapper);
		}

		document.body.style.height = '';
	}
}

/* ==========================================================================
   2. Kinetic Heading Text Splitter
   ========================================================================== */
function initTextSplitter() {
	const textContainers = document.querySelectorAll('.split-text');
	textContainers.forEach(container => {
		const originalText = container.textContent.trim();
		container.innerHTML = '';
		
		const words = originalText.split(/\s+/);
		words.forEach((word, wordIndex) => {
			const wordSpan = document.createElement('span');
			wordSpan.className = 'word';
			wordSpan.style.display = 'inline-block';
			wordSpan.style.whiteSpace = 'nowrap';
			wordSpan.style.setProperty('--word-index', wordIndex);

			const chars = word.split('');
			chars.forEach((char, charIndex) => {
				const charSpan = document.createElement('span');
				charSpan.className = 'char';
				charSpan.style.display = 'inline-block';
				charSpan.textContent = char;
				charSpan.style.setProperty('--char-index', charIndex);
				wordSpan.appendChild(charSpan);
			});

			container.appendChild(wordSpan);

			// Append space divider unless last word
			if (wordIndex < words.length - 1) {
				container.appendChild(document.createTextNode(' '));
			}
		});
	});
}

/* ==========================================================================
   3. Intersection Observer Stagger Delays
   ========================================================================== */
function initScrollAnimations() {
	const triggerElements = document.querySelectorAll('.js-scroll-trigger');
	if (triggerElements.length === 0) return;

	// Automatically calculate transition stagger offsets based on parent containers
	const parentMap = new Map();
	triggerElements.forEach(el => {
		const parent = el.parentElement;
		if (!parentMap.has(parent)) {
			parentMap.set(parent, []);
		}
		parentMap.get(parent).push(el);
	});

	parentMap.forEach(elements => {
		if (elements.length > 1) {
			elements.forEach((el, index) => {
				el.style.setProperty('--stagger-index', index);
				el.style.transitionDelay = `${index * 0.1}s`;
			});
		}
	});

	if ('IntersectionObserver' in window) {
		const observer = new IntersectionObserver((entries, observer) => {
			entries.forEach(entry => {
				if (entry.isIntersecting) {
					entry.target.classList.add('is-visible');
					observer.unobserve(entry.target);
				}
			});
		}, {
			root: null,
			rootMargin: '0px 0px -12% 0px',
			threshold: 0.1
		});

		triggerElements.forEach(el => observer.observe(el));
	} else {
		// Fallback
		triggerElements.forEach(el => el.classList.add('is-visible'));
	}
}

/* ==========================================================================
   4. Swipe / Drag coordinates math for Before/After Slider
   ========================================================================== */
function initBeforeAfterSlider() {
	const sliders = document.querySelectorAll('.before-after-slider');
	
	sliders.forEach(slider => {
		let isDragging = false;

		const updateSliderPosition = (clientX) => {
			const rect = slider.getBoundingClientRect();
			const x = clientX - rect.left;
			const percentage = Math.max(0, Math.min(100, (x / rect.width) * 100));
			slider.style.setProperty('--slider-pos', `${percentage}%`);
		};

		// Modern unified pointer events (replaces both mouse & touch handlers)
		slider.addEventListener('pointerdown', (e) => {
			if (e.button !== 0) return; // Left click/touch only
			isDragging = true;
			slider.setPointerCapture(e.pointerId);
			updateSliderPosition(e.clientX);
		});

		slider.addEventListener('pointermove', (e) => {
			if (!isDragging) return;
			requestAnimationFrame(() => updateSliderPosition(e.clientX));
		});

		const stopDragging = (e) => {
			if (!isDragging) return;
			isDragging = false;
			slider.releasePointerCapture(e.pointerId);
		};

		slider.addEventListener('pointerup', stopDragging);
		slider.addEventListener('pointercancel', stopDragging);

		// Support simple instant jumps on container clicks
		slider.addEventListener('click', (e) => {
			if (e.target.closest('.slider-divider')) return;
			updateSliderPosition(e.clientX);
		});
	});
}

/* ==========================================================================
   5. Simulated AI Diagnostic Scanner
   ========================================================================== */
function initSmileScannerHUD() {
	const panel = document.querySelector('.smile-analyzer-panel');
	const container = document.getElementById('scanner-container') || (panel && panel.querySelector('.scanner-container'));
	if (!container) return;

	const fileInput = document.getElementById('scanner-file-input') || (panel && panel.querySelector('.scanner-file-input'));
	const demoBtn = document.getElementById('scanner-preset-btn') || (panel && panel.querySelector('.scanner-preset-btn'));
	const startBtn = document.getElementById('scanner-start-btn') || (panel && panel.querySelector('.scanner-start-btn'));
	const previewImg = document.getElementById('scanner-preview') || (panel && panel.querySelector('.scanner-preview'));
	const placeholderInfo = document.getElementById('scanner-placeholder-info') || (panel && panel.querySelector('.scanner-placeholder-info') || panel.querySelector('#scanner-placeholder-wrap'));
	
	const terminalBox = document.getElementById('terminal-box') || (panel && panel.querySelector('.terminal-box'));
	const reportPanel = document.getElementById('analyzer-report') || (panel && panel.querySelector('.analyzer-report'));
	const applyBtn = document.getElementById('apply-diagnostic-btn') || (panel && panel.querySelector('.apply-diagnostic-btn'));

	const shadeVal = document.getElementById('report-shade') || (panel && panel.querySelector('.report-shade'));
	const alignmentVal = document.getElementById('report-alignment') || (panel && panel.querySelector('.report-alignment'));
	const treatmentVal = document.getElementById('report-treatment') || (panel && panel.querySelector('.report-treatment'));

	let hasImage = false;

	// Generate HUD Rings dynamically if missing
	if (container) {
		['scanner-hud-circle-1', 'scanner-hud-circle-2'].forEach(cls => {
			if (!container.querySelector(`.${cls}`)) {
				const ring = document.createElement('div');
				ring.className = cls;
				container.appendChild(ring);
			}
		});
	}

	// Dynamic character typing utility for the console shell
	const writeTerminalTyped = (text, speed = 15) => {
		return new Promise(resolve => {
			const line = document.createElement('div');
			line.className = 'terminal-line sys';
			line.textContent = '> ';
			terminalBox.appendChild(line);
			terminalBox.scrollTop = terminalBox.scrollHeight;

			let i = 0;
			const type = () => {
				if (i < text.length) {
					line.textContent += text.charAt(i);
					i++;
					setTimeout(type, speed);
				} else {
					resolve();
				}
			};
			type();
		});
	};

	const setScannerReadyState = (msg) => {
		if (previewImg) previewImg.classList.remove('hidden');
		if (placeholderInfo) placeholderInfo.style.display = 'none';
		hasImage = true;
		if (startBtn) startBtn.disabled = false;
		
		if (terminalBox) {
			terminalBox.innerHTML = '';
			const initLine = document.createElement('div');
			initLine.className = 'terminal-line sys';
			initLine.textContent = `> ${msg}`;
			terminalBox.appendChild(initLine);
		}
	};

	if (fileInput) {
		fileInput.addEventListener('change', (e) => {
			const file = e.target.files[0];
			if (file) {
				const reader = new FileReader();
				reader.onload = (evt) => {
					if (previewImg) previewImg.src = evt.target.result;
					setScannerReadyState(`Image [${file.name}] loaded successfully. Size: ${(file.size / 1024).toFixed(1)} KB. ready for diagnostic scan.`);
				};
				reader.readAsDataURL(file);
			}
		});
	}

	if (demoBtn) {
		demoBtn.addEventListener('click', () => {
			if (previewImg) {
				previewImg.src = 'https://images.unsplash.com/photo-1606811971618-4486d14f3f99?auto=format&fit=crop&w=600&q=80';
			}
			setScannerReadyState('Demo patient sample image loaded from medical vault. Ready for diagnostic scan.');
		});
	}

	if (startBtn) {
		startBtn.addEventListener('click', async () => {
			if (!hasImage) return;

			// Lock panel controls during mock scanning process
			container.classList.add('scanning');
			startBtn.disabled = true;
			if (demoBtn) demoBtn.disabled = true;
			if (fileInput) fileInput.disabled = true;
			if (reportPanel) reportPanel.style.display = 'none';
			
			if (terminalBox) terminalBox.innerHTML = '';

			// Telemetry compilation steps
			const scanSteps = [
				"INITIALIZING SMILE SCAN DIAGNOSTIC SEQUENCE...",
				"ACQUIRING SPATIAL ENAMEL COORDINATES...",
				"CALIBRATING 1024-POINT LAYOUT ALIGNMENT GRID...",
				"ANALYZING CHROMATIC PIGMENTATION VALUES (A1-D4 SHADE ARRAY)...",
				"MEASURING DEVIATIONS IN JAW SYMMETRY & OCCLUSION PLANES...",
				"DENTAL TELEMETRY COMPILED. COMPILING CORRECTION REPORTS..."
			];

			// Run sequential character-by-character shell print
			for (const text of scanSteps) {
				await writeTerminalTyped(text, 12);
				await new Promise(resolve => setTimeout(resolve, 200));
			}

			// Fire query request parallel with animation timers
			const ajaxUrl = window.dclinic_ajax_obj ? window.dclinic_ajax_obj.ajax_url : '/wp-admin/admin-ajax.php';
			const fetchTelemetry = fetch(ajaxUrl, {
				method: 'POST',
				headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
				body: new URLSearchParams({
					action: 'dclinic_analyze_smile',
					security: window.dclinic_ajax_obj ? window.dclinic_ajax_obj.nonce : ''
				}).toString()
			})
			.then(res => res.json())
			.then(res => res.success ? res.data : null)
			.catch(() => null);

			const [data] = await Promise.all([
				fetchTelemetry,
				new Promise(resolve => setTimeout(resolve, 300))
			]);

			// Unlock controls
			container.classList.remove('scanning');
			startBtn.disabled = false;
			if (demoBtn) demoBtn.disabled = false;
			if (fileInput) fileInput.disabled = false;

			const report = data || {
				shadeBefore: 'A3',
				shadeAfter: 'B1',
				alignment: '96.2% optimal alignment (Minimal 1.2mm deviation)',
				treatmentText: 'Cosmetic Teeth Whitening',
				recommendedServiceId: '2'
			};

			// Print final report summary
			await writeTerminalTyped(`DIAGNOSTIC REPORT LOADED. Recommended: ${report.treatmentText}.`, 10);

			if (shadeVal) shadeVal.textContent = `${report.shadeBefore} → ${report.shadeAfter}`;
			if (treatmentVal) {
				treatmentVal.textContent = report.treatmentText;
				treatmentVal.dataset.serviceId = report.recommendedServiceId;
			}

			// Dynamic Concentric Gauges rendering & animation
			if (alignmentVal) {
				alignmentVal.innerHTML = `
					<div class="hologram-gauge-wrapper" style="display: flex; align-items: center; justify-content: center; gap: 20px; margin: 15px 0;">
						<div class="concentric-gauge" style="position: relative; width: 100px; height: 100px;">
							<svg width="100" height="100" viewBox="0 0 72 72" style="transform: rotate(-90deg);">
								<!-- Outer Ring: Alignment (r=28, Circumference = ~175.93) -->
								<circle cx="36" cy="36" r="28" fill="none" stroke="rgba(0, 240, 255, 0.1)" stroke-width="4"></circle>
								<circle id="gauge-alignment" cx="36" cy="36" r="28" fill="none" 
										stroke="#00f0ff" stroke-width="4" 
										stroke-dasharray="175.93" stroke-dashoffset="175.93"
										style="transition: stroke-dashoffset 2s cubic-bezier(0.16, 1, 0.3, 1);"></circle>
								
								<!-- Inner Ring: Plaque Index (r=20, Circumference = ~125.66) -->
								<circle cx="36" cy="36" r="20" fill="none" stroke="rgba(16, 185, 129, 0.1)" stroke-width="4"></circle>
								<circle id="gauge-plaque" cx="36" cy="36" r="20" fill="none" 
										stroke="#10b981" stroke-width="4" 
										stroke-dasharray="125.66" stroke-dashoffset="125.66"
										style="transition: stroke-dashoffset 2s cubic-bezier(0.16, 1, 0.3, 1);"></circle>
							</svg>
							<div class="gauge-center-text" style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); text-align: center; font-family: 'Outfit', sans-serif;">
								<div id="gauge-percent-main" style="font-size: 1.1rem; font-weight: 800; color: #00f0ff; line-height: 1;">96%</div>
								<div style="font-size: 0.55rem; color: #94a3b8; margin-top: 2px;">MATCH</div>
							</div>
						</div>
						<div class="gauge-legend" style="text-align: left; font-size: 0.8rem;">
							<div style="margin-bottom: 6px; display: flex; align-items: center; gap: 6px;">
								<span style="display: inline-block; width: 8px; height: 8px; border-radius: 50%; background-color: #00f0ff;"></span>
								<span>Alignment: <strong id="val-align-text">0%</strong></span>
							</div>
							<div style="display: flex; align-items: center; gap: 6px;">
								<span style="display: inline-block; width: 8px; height: 8px; border-radius: 50%; background-color: #10b981;"></span>
								<span>Plaque Index: <strong id="val-plaque-text">0%</strong></span>
							</div>
						</div>
					</div>
				`;
			}

			if (reportPanel) reportPanel.style.display = 'block';

			// Force Layout update for smooth scroll heights
			window.dispatchEvent(new Event('resize'));

			// Animate percentages
			setTimeout(() => {
				const alignCircle = document.getElementById('gauge-alignment');
				const plaqueCircle = document.getElementById('gauge-plaque');
				
				if (alignCircle) {
					// 96% -> offset = 175.93 * (1 - 0.96) = 7.04
					alignCircle.style.strokeDashoffset = '7.04';
				}
				if (plaqueCircle) {
					// 98% -> offset = 125.66 * (1 - 0.98) = 2.51
					plaqueCircle.style.strokeDashoffset = '2.51';
				}

				animateNumberCounter('val-align-text', 0, 96, 1800, '%');
				animateNumberCounter('val-plaque-text', 0, 98, 1800, '%');
				animateNumberCounter('gauge-percent-main', 0, 96, 1800, '%');
			}, 50);
		});
	}

	// Number count-up helper
	const animateNumberCounter = (elId, start, end, duration, suffix = '') => {
		const target = document.getElementById(elId);
		if (!target) return;
		
		const startTime = performance.now();
		const update = (timestamp) => {
			const elapsed = timestamp - startTime;
			const progress = Math.min(elapsed / duration, 1);
			const easeProgress = progress * (2 - progress); // easeOutQuad
			const value = Math.floor(start + easeProgress * (end - start));
			
			target.textContent = `${value}${suffix}`;
			
			if (progress < 1) {
				requestAnimationFrame(update);
			}
		};
		requestAnimationFrame(update);
	};

	if (applyBtn) {
		applyBtn.addEventListener('click', () => {
			const targetServiceId = treatmentVal ? (treatmentVal.dataset.serviceId || '2') : '2';
			const serviceDropdown = document.getElementById('dclinic-service');
			const bookingSection = document.getElementById('booking-section');

			if (serviceDropdown) {
				serviceDropdown.value = targetServiceId;
				serviceDropdown.dispatchEvent(new Event('change', { bubbles: true }));
			}

			if (bookingSection) {
				bookingSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
			}
		});
	}
}

/* ==========================================================================
   6. Carousel and Accordions Logic
   ========================================================================== */
function initDoctorsCarousel() {
	const wrapper = document.querySelector('.doctors-carousel-wrapper');
	if (!wrapper) return;

	const carousel = wrapper.querySelector('.doctors-carousel');
	const prevBtn = wrapper.querySelector('.prev-btn') || document.getElementById('carousel-prev');
	const nextBtn = wrapper.querySelector('.next-btn') || document.getElementById('carousel-next-btn');
	if (!carousel) return;

	const cards = carousel.querySelectorAll('.doctor-card');
	if (cards.length === 0) return;

	let currentIndex = 0;
	const gap = 32; // Matches gap defined in grid/flex structures

	const getVisibleCount = () => {
		if (window.innerWidth > 992) return 3;
		if (window.innerWidth > 768) return 2;
		return 1;
	};

	const updateCarousel = () => {
		const visible = getVisibleCount();
		const maxIndex = Math.max(0, cards.length - visible);
		
		currentIndex = Math.max(0, Math.min(currentIndex, maxIndex));
		
		const cardWidth = cards[0].getBoundingClientRect().width;
		const offset = currentIndex * (cardWidth + gap);

		// Apply hardware-accelerated translation transitions
		carousel.style.transition = 'transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)';
		carousel.style.transform = `translate3d(-${offset}px, 0, 0)`;

		if (prevBtn) prevBtn.disabled = (currentIndex === 0);
		if (nextBtn) nextBtn.disabled = (currentIndex >= maxIndex);
	};

	if (prevBtn) {
		prevBtn.addEventListener('click', () => {
			if (currentIndex > 0) {
				currentIndex--;
				updateCarousel();
			}
		});
	}

	if (nextBtn) {
		nextBtn.addEventListener('click', () => {
			const visible = getVisibleCount();
			const maxIndex = Math.max(0, cards.length - visible);
			if (currentIndex < maxIndex) {
				currentIndex++;
				updateCarousel();
			}
		});
	}

	// Touch Gestures supporting swipe swipe-drag actions on carousel container
	let startX = 0;
	let currentTranslate = 0;
	let isSwiping = false;

	carousel.addEventListener('touchstart', (e) => {
		startX = e.touches[0].clientX;
		isSwiping = true;
		carousel.style.transition = 'none';
	}, { passive: true });

	carousel.addEventListener('touchmove', (e) => {
		if (!isSwiping) return;
		const currentX = e.touches[0].clientX;
		const diffX = currentX - startX;
		const cardWidth = cards[0].getBoundingClientRect().width;
		const baseOffset = -currentIndex * (cardWidth + gap);
		carousel.style.transform = `translate3d(${baseOffset + diffX}px, 0, 0)`;
	}, { passive: true });

	carousel.addEventListener('touchend', (e) => {
		if (!isSwiping) return;
		isSwiping = false;
		const diffX = e.changedTouches[0].clientX - startX;

		if (Math.abs(diffX) > 60) {
			if (diffX > 0 && currentIndex > 0) {
				currentIndex--;
			} else if (diffX < 0) {
				const visible = getVisibleCount();
				const maxIndex = Math.max(0, cards.length - visible);
				if (currentIndex < maxIndex) {
					currentIndex++;
				}
			}
		}
		updateCarousel();
	}, { passive: true });

	window.addEventListener('resize', updateCarousel);
	updateCarousel();
}

function initFAQAccordion() {
	const accordions = document.querySelectorAll('.faq-accordion');
	
	accordions.forEach(accordion => {
		const items = accordion.querySelectorAll('.faq-item');
		
		items.forEach(item => {
			const header = item.querySelector('.faq-header');
			const content = item.querySelector('.faq-content');
			if (!header || !content) return;

			// Initial setup for height transition styling
			content.style.maxHeight = '0px';
			content.style.overflow = 'hidden';
			content.style.transition = 'max-height 0.4s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.4s ease';
			content.style.opacity = '0';

			header.addEventListener('click', () => {
				const isOpen = item.classList.contains('open');

				// Close other open siblings
				items.forEach(sibling => {
					if (sibling !== item && sibling.classList.contains('open')) {
						sibling.classList.remove('open');
						sibling.setAttribute('aria-expanded', 'false');
						const siblingContent = sibling.querySelector('.faq-content');
						if (siblingContent) {
							siblingContent.style.maxHeight = '0px';
							siblingContent.style.opacity = '0';
						}
					}
				});

				// Toggle selected panel height using scrollHeight
				if (isOpen) {
					item.classList.remove('open');
					header.setAttribute('aria-expanded', 'false');
					content.style.maxHeight = '0px';
					content.style.opacity = '0';
				} else {
					item.classList.add('open');
					header.setAttribute('aria-expanded', 'true');
					content.style.maxHeight = `${content.scrollHeight}px`;
					content.style.opacity = '1';
				}

				// Trigger window resize event to force scroll height recalculation
				window.dispatchEvent(new Event('resize'));
			});
		});
	});
}

/* ==========================================================================
   7. Parallax and Header Styling Scroll Listeners
   ========================================================================== */
function initParallaxScroll(smoothScrollInstance) {
	if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

	const heroBgWrap = document.querySelector('.hero-bg-wrap');
	const visualCard = document.querySelector('.visual-card');
	const heroSection = document.getElementById('home');
	const videoBg = document.querySelector('.hero-video-bg');
	if (!heroSection) return;

	const updateParallax = (scrollY) => {
		const heroHeight = heroSection.offsetHeight;
		if (scrollY <= heroHeight + 100) {
			if (heroBgWrap) {
				heroBgWrap.style.transform = `translate3d(0, ${(scrollY * 0.35).toFixed(1)}px, 0)`;
			}
			if (visualCard) {
				visualCard.style.transform = `translate3d(0, ${(scrollY * -0.15).toFixed(1)}px, 0)`;
			}
			if (videoBg) {
				const percent = Math.min(Math.max(scrollY / heroHeight, 0), 1);
				videoBg.style.filter = `blur(${(percent * 10).toFixed(1)}px)`;
				videoBg.style.opacity = (0.3 * (1 - percent)).toFixed(2);
			}
		}
	};

	// Bind parallax calculations to smooth scroll tick or fallback to native scroll
	if (smoothScrollInstance && smoothScrollInstance.isActive) {
		window.addEventListener('smoothscroll', (e) => {
			updateParallax(e.detail.scrollY);
		});
	} else {
		window.addEventListener('scroll', () => {
			updateParallax(window.scrollY);
		}, { passive: true });
	}
}

function initHeaderScroll(smoothScrollInstance) {
	const header = document.getElementById('dclinic-site-header') || document.querySelector('.site-header');
	if (!header) return;

	const checkHeaderScroll = (scrollY) => {
		if (scrollY > 20) {
			header.classList.add('site-header-scrolled');
			header.classList.add('scrolled');
		} else {
			header.classList.remove('site-header-scrolled');
			header.classList.remove('scrolled');
		}
	};

	if (smoothScrollInstance && smoothScrollInstance.isActive) {
		window.addEventListener('smoothscroll', (e) => {
			checkHeaderScroll(e.detail.scrollY);
		});
	} else {
		window.addEventListener('scroll', () => {
			checkHeaderScroll(window.scrollY);
		}, { passive: true });
	}

	checkHeaderScroll(window.scrollY);
}

/* ==========================================================================
   8. Extra Utilities and Helpers
   ========================================================================== */
function initMobileMenu() {
	const toggleBtn = document.querySelector('.menu-toggle');
	const navigation = document.querySelector('.main-navigation');
	if (!toggleBtn || !navigation) return;

	toggleBtn.addEventListener('click', () => {
		const expanded = toggleBtn.getAttribute('aria-expanded') === 'true';
		toggleBtn.setAttribute('aria-expanded', !expanded);
		navigation.classList.toggle('is-active');
		toggleBtn.classList.toggle('open');
	});

	// Support closing panel on anchor clicks (page navigation transitions)
	navigation.querySelectorAll('a').forEach(link => {
		link.addEventListener('click', () => {
			toggleBtn.setAttribute('aria-expanded', 'false');
			navigation.classList.remove('is-active');
			toggleBtn.classList.remove('open');
		});
	});
}

function initServiceHoverSpotlight() {
	const cards = document.querySelectorAll('.service-card');
	cards.forEach(card => {
		card.addEventListener('mousemove', (e) => {
			const rect = card.getBoundingClientRect();
			const x = e.clientX - rect.left;
			const y = e.clientY - rect.top;

			// Wrap variable adjustments inside RAF for visual frame rate matching
			requestAnimationFrame(() => {
				card.style.setProperty('--mouse-x', `${x}px`);
				card.style.setProperty('--mouse-y', `${y}px`);
			});
		});
	});
}

function initAppointmentBooking() {
	const form = document.getElementById('dclinic-booking-form');
	const dateInput = document.getElementById('dclinic-date');
	const timeSelect = document.getElementById('dclinic-time');
	const messageBox = document.getElementById('dclinic-booking-message');
	const submitBtn = document.getElementById('dclinic-submit-btn');

	if (!form || !dateInput || !timeSelect) return;

	const showFeedback = (text, type) => {
		if (!messageBox) return;
		messageBox.textContent = text;
		messageBox.style.display = 'block';
		messageBox.className = `dclinic-message ${type}`;
		// Force resize sync
		window.dispatchEvent(new Event('resize'));
	};

	dateInput.addEventListener('change', async () => {
		const val = dateInput.value;
		if (!val) {
			timeSelect.disabled = true;
			timeSelect.innerHTML = '<option value="">Choose a date first...</option>';
			return;
		}

		timeSelect.disabled = true;
		timeSelect.innerHTML = '<option value="">Checking slot availability...</option>';

		const ajaxUrl = window.dclinic_ajax_obj ? window.dclinic_ajax_obj.ajax_url : '/wp-admin/admin-ajax.php';
		const nonce = window.dclinic_ajax_obj ? window.dclinic_ajax_obj.nonce : '';

		try {
			const response = await fetch(ajaxUrl, {
				method: 'POST',
				headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
				body: new URLSearchParams({
					action: 'dclinic_check_availability',
					date: val,
					security: nonce
				}).toString()
			});
			const res = await response.json();

			if (res.success) {
				const bookedSlots = res.data.booked_slots || [];
				const slots = {
					'09:00 AM': '09:00 AM - 10:00 AM',
					'10:00 AM': '10:00 AM - 11:00 AM',
					'11:00 AM': '11:00 AM - 12:00 PM',
					'12:00 PM': '12:00 PM - 01:00 PM',
					'02:00 PM': '02:00 PM - 03:00 PM',
					'03:00 PM': '03:00 PM - 04:00 PM',
					'04:00 PM': '04:00 PM - 05:00 PM',
					'05:00 PM': '05:00 PM - 06:00 PM'
				};

				let html = '<option value="">-- Choose an Available Slot --</option>';
				let available = 0;

				for (const [valSlot, lbl] of Object.entries(slots)) {
					const isBooked = bookedSlots.includes(valSlot);
					if (isBooked) {
						html += `<option value="${valSlot}" disabled>${lbl} (Booked)</option>`;
					} else {
						html += `<option value="${valSlot}">${lbl}</option>`;
						available++;
					}
				}

				timeSelect.innerHTML = html;
				timeSelect.disabled = (available === 0);
				if (available === 0) {
					timeSelect.innerHTML = '<option value="">No slots available on this date</option>';
				}
			} else {
				throw new Error();
			}
		} catch (err) {
			timeSelect.innerHTML = '<option value="">Error checking slots. Try again.</option>';
		}
	});

	form.addEventListener('submit', async (e) => {
		e.preventDefault();

		if (messageBox) {
			messageBox.style.display = 'none';
			messageBox.className = 'dclinic-message';
		}

		const service = document.getElementById('dclinic-service').value;
		const dateVal = dateInput.value;
		const timeVal = timeSelect.value;
		const nameVal = document.getElementById('dclinic-name').value.trim();
		const emailVal = document.getElementById('dclinic-email').value.trim();
		const phoneVal = document.getElementById('dclinic-phone').value.trim();

		if (!nameVal || !emailVal || !phoneVal || !dateVal || !timeVal) {
			showFeedback('Please fill in all required inputs.', 'error');
			return;
		}

		// Disable form button and activate spinner UI state
		submitBtn.disabled = true;
		const spinner = submitBtn.querySelector('.btn-spinner');
		const text = submitBtn.querySelector('.btn-text');
		if (spinner) spinner.classList.remove('hidden');
		if (text) text.textContent = 'Scheduling your slot...';

		const ajaxUrl = window.dclinic_ajax_obj ? window.dclinic_ajax_obj.ajax_url : '/wp-admin/admin-ajax.php';
		const nonce = window.dclinic_ajax_obj ? window.dclinic_ajax_obj.nonce : '';

		try {
			const response = await fetch(ajaxUrl, {
				method: 'POST',
				headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
				body: new URLSearchParams({
					action: 'dclinic_book_appointment',
					patient_name: nameVal,
					patient_email: emailVal,
					patient_phone: phoneVal,
					service_id: service,
					date: dateVal,
					time_slot: timeVal,
					security: nonce
				}).toString()
			});
			const res = await response.json();

			if (res.success) {
				showFeedback(res.data.message, 'success');
				form.reset();
				timeSelect.disabled = true;
				timeSelect.innerHTML = '<option value="">Choose a date first...</option>';
			} else {
				showFeedback(res.data.message || 'Booking failed. Please try again.', 'error');
			}
		} catch (err) {
			showFeedback('Server connection lost. Please try booking again.', 'error');
		} finally {
			submitBtn.disabled = false;
			if (spinner) spinner.classList.add('hidden');
			if (text) text.textContent = 'Book Appointment Now';
		}
	});
}

/* ==========================================================================
   NEW: Scroll Progress Bar
   ========================================================================== */
function initScrollProgressBar() {
	const bar = document.querySelector('.scroll-progress-bar');
	if (!bar) return;

	const update = (scrollY) => {
		const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
		if (maxScroll <= 0) return;
		const pct = Math.min((scrollY / maxScroll) * 100, 100);
		bar.style.width = `${pct}%`;
	};

	window.addEventListener('scroll', () => update(window.scrollY), { passive: true });
	window.addEventListener('smoothscroll', (e) => update(e.detail.scrollY));
}

/* ==========================================================================
   NEW: Cursor Glow Tracker
   ========================================================================== */
function initCursorGlow() {
	if (window.matchMedia('(pointer: coarse)').matches) return;

	const glow = document.querySelector('.cursor-glow');
	if (!glow) return;

	let mouseX = 0, mouseY = 0;
	let currentX = 0, currentY = 0;

	window.addEventListener('mousemove', (e) => {
		mouseX = e.clientX;
		mouseY = e.clientY;
	});

	const animateGlow = () => {
		currentX += (mouseX - currentX) * 0.08;
		currentY += (mouseY - currentY) * 0.08;
		glow.style.left = `${currentX}px`;
		glow.style.top = `${currentY}px`;
		requestAnimationFrame(animateGlow);
	};
	animateGlow();
}

/* ==========================================================================
   NEW: Animated Count-Up for Stat Cards
   ========================================================================== */
function initCountUpAnimations() {
	const counters = document.querySelectorAll('.count-up');
	if (counters.length === 0) return;

	const animateCount = (el) => {
		const target = parseFloat(el.dataset.target);
		const duration = parseInt(el.dataset.duration || '2000');
		const isDecimal = el.dataset.decimal === 'true';
		const startTime = performance.now();

		const update = (now) => {
			const elapsed = now - startTime;
			const progress = Math.min(elapsed / duration, 1);
			const ease = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
			const value = target * ease;
			el.textContent = isDecimal ? value.toFixed(1) : Math.floor(value).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
			if (progress < 1) requestAnimationFrame(update);
		};
		requestAnimationFrame(update);
	};

	if ('IntersectionObserver' in window) {
		const observer = new IntersectionObserver((entries) => {
			entries.forEach(entry => {
				if (entry.isIntersecting && !entry.target.dataset.counted) {
					entry.target.dataset.counted = 'true';
					animateCount(entry.target);
					observer.unobserve(entry.target);
				}
			});
		}, { threshold: 0.5 });
		counters.forEach(el => observer.observe(el));
	} else {
		counters.forEach(animateCount);
	}
}

/* ==========================================================================
   NEW: 3D Card Tilt on Mouse Move
   ========================================================================== */
function initCardTilt() {
	if (window.matchMedia('(pointer: coarse)').matches) return;

	const tiltables = document.querySelectorAll('.tilt-card');
	tiltables.forEach(card => {
		let rafId = null;

		card.addEventListener('mousemove', (e) => {
			if (rafId) cancelAnimationFrame(rafId);
			rafId = requestAnimationFrame(() => {
				const rect = card.getBoundingClientRect();
				const x = (e.clientX - rect.left) / rect.width - 0.5;
				const y = (e.clientY - rect.top) / rect.height - 0.5;
				const rotY = (x * 12).toFixed(2);
				const rotX = (-y * 10).toFixed(2);
				card.style.transform = `perspective(800px) rotateX(${rotX}deg) rotateY(${rotY}deg) scale(1.03)`;
			});
		});

		card.addEventListener('mouseleave', () => {
			if (rafId) cancelAnimationFrame(rafId);
			card.style.transform = '';
		});
	});
}

/* ==========================================================================
   NEW: Floating Particle Canvas Background
   ========================================================================== */
function initParticleCanvas() {
	const canvas = document.getElementById('particles-canvas');
	if (!canvas) return;

	const ctx = canvas.getContext('2d');
	let particles = [];

	const resize = () => {
		canvas.width = window.innerWidth;
		canvas.height = window.innerHeight;
	};

	const createParticle = () => ({
		x: Math.random() * canvas.width,
		y: Math.random() * canvas.height,
		radius: Math.random() * 1.5 + 0.3,
		opacity: Math.random() * 0.5 + 0.1,
		vx: (Math.random() - 0.5) * 0.3,
		vy: (Math.random() - 0.5) * 0.3,
		pulse: Math.random() * Math.PI * 2
	});

	const initParticles = () => {
		particles = Array.from({ length: 80 }, createParticle);
	};

	const draw = () => {
		ctx.clearRect(0, 0, canvas.width, canvas.height);
		particles.forEach(p => {
			p.pulse += 0.02;
			const opacityMod = p.opacity * (0.7 + 0.3 * Math.sin(p.pulse));
			ctx.beginPath();
			ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
			ctx.fillStyle = `rgba(0, 240, 255, ${opacityMod})`;
			ctx.fill();
			p.x += p.vx;
			p.y += p.vy;
			if (p.x < 0) p.x = canvas.width;
			if (p.x > canvas.width) p.x = 0;
			if (p.y < 0) p.y = canvas.height;
			if (p.y > canvas.height) p.y = 0;
		});
		requestAnimationFrame(draw);
	};

	resize();
	initParticles();
	draw();
	window.addEventListener('resize', () => { resize(); initParticles(); }, { passive: true });
}
