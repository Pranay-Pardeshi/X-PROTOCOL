/* ==========================================================================
   X PROTOCOL STUDIO - INTERACTIVE ENGINE (3D WEBGL + GSAP SCROLL)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    // Safety check for CDN loading failures (Prevents loading locks if client is offline or has slow connections)
    if (typeof THREE === 'undefined' || typeof gsap === 'undefined') {
        console.warn('X Protocol Engine: Critical WebGL/GSAP libraries failed to load. Displaying static accessible fallback.');
        const preloader = document.getElementById('preloader');
        if (preloader) {
            preloader.style.opacity = '0';
            preloader.style.visibility = 'hidden';
        }
        return;
    }

    initPreloader();
    initLenis(); // Smooth scrolling synchronization for WebGL
    initThreeDLogo();
    initHeader();
    initEstimator();
    initContactForm();
});

/* ==========================================================================
   1. ENTRANCE LOADER
   ========================================================================== */
function initPreloader() {
    const preloader = document.getElementById('preloader');
    const loadingBar = document.querySelector('.loading-bar');
    
    if (!preloader || !loadingBar) return;
    
    // Simulate initial asset caching / load
    setTimeout(() => {
        loadingBar.style.width = '100%';
        setTimeout(() => {
            preloader.style.opacity = '0';
            preloader.style.visibility = 'hidden';
        }, 800);
    }, 500);
}

/* ==========================================================================
   2. 3D METALLIC X LOGO (THREE.JS + GSAP SCROLL TRIGGER)
   ========================================================================== */
function initThreeDLogo() {
    const canvas = document.getElementById('webgl-canvas');
    const container = document.getElementById('canvas-container');
    if (!canvas || !container) return;

    // Register GSAP ScrollTrigger
    gsap.registerPlugin(ScrollTrigger);

    // --- Scene Setup ---
    const scene = new THREE.Scene();
    
    // Camera
    const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.z = 7.0; // Brought camera closer to make the logo look much bigger in background

    // Renderer
    const renderer = new THREE.WebGLRenderer({
        canvas: canvas,
        antialias: true,
        alpha: true // Transparent background to layer over sections
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.5; // Increased exposure for brighter reflections

    // --- Create Metallic 'X' Geometry ---
    // We construct the 'X' using two intersecting elongated box shapes (bars)
    const barGroup = new THREE.Group();

    const barWidth = 0.8;
    const barHeight = 4.2;
    const barDepth = 0.8;

    // Use BoxGeometry (we can bevel slightly using smooth shaders or just standard)
    const barGeometry = new THREE.BoxGeometry(barWidth, barHeight, barDepth, 2, 10, 2);

    // Metallic Material (highly reflective chrome/liquid metal look)
    const metallicMaterial = new THREE.MeshPhysicalMaterial({
        color: 0xdddddd,
        metalness: 1.0,
        roughness: 0.08,
        clearcoat: 1.0,
        clearcoatRoughness: 0.05,
        reflectivity: 1.0,
        flatShading: false
    });

    // Bar 1 (tilted 45 degrees clockwise)
    const bar1 = new THREE.Mesh(barGeometry, metallicMaterial);
    bar1.rotation.z = Math.PI / 4;
    barGroup.add(bar1);

    // Bar 2 (tilted 45 degrees counter-clockwise)
    const bar2 = new THREE.Mesh(barGeometry, metallicMaterial);
    bar2.rotation.z = -Math.PI / 4;
    barGroup.add(bar2);

    // Add X to scene
    scene.add(barGroup);

    // --- Lights (Increased brightness to make metal reflections stand out) ---
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.65);
    scene.add(ambientLight);

    // Pure white key directional lights to create sharp metallic highlights
    const dirLight1 = new THREE.DirectionalLight(0xffffff, 4.0);
    dirLight1.position.set(5, 5, 4);
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0xffffff, 3.0);
    dirLight2.position.set(-5, -5, 4);
    scene.add(dirLight2);

    const dirLight3 = new THREE.DirectionalLight(0xffffff, 2.0);
    dirLight3.position.set(0, 5, -2);
    scene.add(dirLight3);

    // Point Light that follows mouse for interactive reflections (high brightness, infinite distance, soft 0.8 decay)
    const mousePointLight = new THREE.PointLight(0xffffff, 20.0, 0, 0.8);
    mousePointLight.position.set(0, 0, 4);
    scene.add(mousePointLight);

    // --- Window Resize Handler ---
    window.addEventListener('resize', () => {
        // Update camera
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();

        // Update renderer
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    });

    // --- Interactive Mouse Reflection (Light Only) ---
    // The X logo rotation remains completely independent of the cursor.
    // The Point Light coordinates are updated relative to mouse client offsets.
    const mouse = { x: 0, y: 0 };
    window.addEventListener('mousemove', (event) => {
        // Normalized coordinates (-1 to 1)
        mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
        mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
    });

    // --- Scroll Reactivity (GSAP ScrollTrigger) ---
    // Define the initial state (large and centered for hero)
    barGroup.position.set(1.8, 0, 0); // Sits slightly right on desktop
    barGroup.scale.set(1.4, 1.4, 1.4); // Made bigger for background presence
    
    // Adjust starting position for mobile
    if (window.innerWidth < 768) {
        barGroup.position.set(0, -0.4, -0.8);
        barGroup.scale.set(0.95, 0.95, 0.95);
    }

    // Scroll animation timeline
    const scrollTimeline = gsap.timeline({
        scrollTrigger: {
            trigger: "main",
            start: "top top",
            end: "bottom bottom",
            scrub: 1.2 // Smooth interpolation delay
        }
    });

    // Interpolation path across the website sections
    scrollTimeline
        // 1. Move to About Section (Shift left, shrink, tilt)
        .to(barGroup.position, {
            x: window.innerWidth < 768 ? 0 : -2.2,
            y: window.innerWidth < 768 ? -0.8 : -0.2,
            z: -1,
            duration: 1,
            ease: "none"
        }, 0)
        .to(barGroup.rotation, {
            x: Math.PI * 0.5,
            y: Math.PI * 0.8,
            z: Math.PI * 0.25,
            duration: 1,
            ease: "none"
        }, 0)
        .to(barGroup.scale, {
            x: 1.0,
            y: 1.0,
            z: 1.0,
            duration: 1,
            ease: "none"
        }, 0)
        
        // 2. Move to Services Section (Float in background center, spin)
        .to(barGroup.position, {
            x: 0,
            y: window.innerWidth < 768 ? -0.5 : 0.4,
            z: -3,
            duration: 1,
            ease: "none"
        }, 1)
        .to(barGroup.rotation, {
            x: Math.PI * 1.2,
            y: -Math.PI * 0.5,
            z: Math.PI * 0.8,
            duration: 1,
            ease: "none"
        }, 1)
        .to(barGroup.scale, {
            x: 1.6,
            y: 1.6,
            z: 1.6,
            duration: 1,
            ease: "none"
        }, 1)

        // 3. Move to Work Gallery Section (Align right, shrink slightly)
        .to(barGroup.position, {
            x: window.innerWidth < 768 ? 0 : 2.5,
            y: -0.5,
            z: -1.5,
            duration: 1,
            ease: "none"
        }, 2)
        .to(barGroup.rotation, {
            x: Math.PI * 2.0,
            y: Math.PI * 1.5,
            z: -Math.PI * 0.25,
            duration: 1,
            ease: "none"
        }, 2)
        .to(barGroup.scale, {
            x: 0.9,
            y: 0.9,
            z: 0.9,
            duration: 1,
            ease: "none"
        }, 2)

        // 4. Move to Estimator/Contact Section (Position behind pricing, rotate slowly)
        .to(barGroup.position, {
            x: 0,
            y: 0,
            z: -2,
            duration: 1,
            ease: "none"
        }, 3)
        .to(barGroup.rotation, {
            x: Math.PI * 2.5,
            y: Math.PI * 2.2,
            z: Math.PI * 0.5,
            duration: 1,
            ease: "none"
        }, 3)
        .to(barGroup.scale, {
            x: 1.35,
            y: 1.35,
            z: 1.35,
            duration: 1,
            ease: "none"
        }, 3);

    // --- Render Loop ---
    const clock = new THREE.Clock();
    
    // Create vector reusable objects to avoid garbage collection overhead
    const mouseVector = new THREE.Vector3();
    const rayDir = new THREE.Vector3();

    function animate() {
        // --- Raycasting to Center Light under Cursor (Perspective projection math) ---
        // 1. Get normalized screen coordinates
        mouseVector.set(mouse.x, mouse.y, 0.5);
        
        // 2. Unproject from 2D screen coordinate to 3D space vector relative to camera
        mouseVector.unproject(camera);
        
        // 3. Find ray direction pointing from camera through the cursor
        rayDir.copy(mouseVector).sub(camera.position).normalize();
        
        // 4. Solve for depth targetZ (putting light 3.5 units in front of the X to expand light circle projection)
        const targetZ = barGroup.position.z + 3.5;
        
        // 5. Calculate intersection distance 'd' along the ray: targetZ = camera.z + rayDir.z * d
        const d = (targetZ - camera.position.z) / rayDir.z;
        
        // 6. Project point light position
        const targetX = camera.position.x + rayDir.x * d;
        const targetY = camera.position.y + rayDir.y * d;

        // Instantly project point light position to the 3D target coordinates (zero lag, matches cursor speed exactly)
        mousePointLight.position.x = targetX;
        mousePointLight.position.y = targetY;
        mousePointLight.position.z = targetZ;

        // Constant micro-rotation for float effect, paused on the hero section (scrollY < 50)
        if (!ScrollTrigger.isScrolling() && window.scrollY > 50) {
            barGroup.rotation.y += 0.005;
            barGroup.rotation.x += 0.002;
        }

        renderer.render(scene, camera);
        requestAnimationFrame(animate);
    }
    animate();
}

/* ==========================================================================
   3. NAVIGATION HEADER
   ========================================================================== */
function initHeader() {
    const header = document.getElementById('main-header');
    const mobileToggle = document.getElementById('mobile-toggle');
    const navbarLinks = document.getElementById('navbar-links');
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('section');

    if (!header || !mobileToggle) return;

    window.addEventListener('scroll', () => {
        // Scrolled header background
        if (window.scrollY > 60) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }

        // Active link tracking
        let currentSec = '';
        sections.forEach(section => {
            const top = section.offsetTop;
            const height = section.clientHeight;
            if (window.scrollY >= (top - 200)) {
                currentSec = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${currentSec}`) {
                link.classList.add('active');
            }
        });
    });

    // Mobile nav reveal
    mobileToggle.addEventListener('click', () => {
        navbarLinks.classList.toggle('active');
        mobileToggle.classList.toggle('open');
    });

    // Collapse navbar on link click
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navbarLinks.classList.remove('active');
            mobileToggle.classList.remove('open');
        });
    });
}

/* ==========================================================================
   4. LIQUID GLASS ESTIMATOR LOGIC
   ========================================================================== */
function initEstimator() {
    const pills = document.querySelectorAll('.pill');
    const pageSlider = document.getElementById('page-slider');
    const pageDisplay = document.getElementById('page-count-display');
    const cbSeo = document.getElementById('cb-seo');
    const cbLiquid = document.getElementById('cb-liquid');
    
    const costOutput = document.getElementById('estimated-cost');
    const timeOutput = document.getElementById('estimated-time');
    const lockBtn = document.getElementById('btn-lock-proposal');
    
    const contactSelect = document.getElementById('form-type');
    const contactMessage = document.getElementById('form-message');

    if (!pageSlider || !costOutput) return;

    let basePrice = 1800;
    let projectScopeLabel = 'Website Redesign';
    let multiplier = 700; // cost per page (INR)

    // Scope Pill click
    pills.forEach(pill => {
        pill.addEventListener('click', () => {
            pills.forEach(p => p.classList.remove('active'));
            pill.classList.add('active');
            
            basePrice = parseInt(pill.getAttribute('data-price'));
            const type = pill.getAttribute('data-type');

            if (type === 'redesign') {
                multiplier = 700;
                projectScopeLabel = 'Website Redesign';
            } else if (type === '3d') {
                multiplier = 1200;
                projectScopeLabel = '3D Interactive Portfolio';
            } else {
                multiplier = 500;
                projectScopeLabel = 'Single Landing Page';
            }

            calculatePrice();
        });
    });

    // Slider inputs
    pageSlider.addEventListener('input', () => {
        const pages = pageSlider.value;
        pageDisplay.textContent = `${pages} ${pages == 1 ? 'Page' : 'Pages'}`;
        calculatePrice();
    });

    // Checkbox inputs
    cbSeo.addEventListener('change', calculatePrice);
    cbLiquid.addEventListener('change', calculatePrice);

    function calculatePrice() {
        const pages = parseInt(pageSlider.value);
        let addOnCost = 0;
        let selectedAddons = [];

        if (cbSeo.checked) {
            addOnCost += parseInt(cbSeo.value);
            selectedAddons.push('Hyper SEO & Speed');
        }
        if (cbLiquid.checked) {
            addOnCost += parseInt(cbLiquid.value);
            selectedAddons.push('Liquid Glass Visuals');
        }

        const totalPrice = basePrice + (pages * multiplier) + addOnCost;
        
        // Delivery days
        let baseDaysMin = 6;
        let baseDaysMax = 8;
        if (projectScopeLabel.includes('3D')) {
            baseDaysMin = 10;
            baseDaysMax = 14;
        }

        const extraDays = Math.ceil(pages * 0.7) + (selectedAddons.length * 2);
        const totalDaysMin = baseDaysMin + extraDays;
        const totalDaysMax = baseDaysMax + extraDays;

        const formattedPrice = totalPrice.toLocaleString('en-IN');
        costOutput.textContent = formattedPrice;
        timeOutput.textContent = `${totalDaysMin}-${totalDaysMax}`;

        // Lock in button behavior
        lockBtn.onclick = () => {
            // Match dropdown
            if (projectScopeLabel.includes('Redesign')) contactSelect.value = 'redesign';
            else if (projectScopeLabel.includes('3D')) contactSelect.value = '3d';
            else contactSelect.value = 'landing';

            const addOnString = selectedAddons.length > 0 ? `\nAdd-ons: ${selectedAddons.join(', ')}` : '';
            contactMessage.value = `Estimated Project Protocol:\n- Scope: ${projectScopeLabel}\n- Pages: ${pages} ${pages == 1 ? 'page' : 'pages'}\n- Estimated Price: ₹${formattedPrice}\n- Estimated Delivery: ${totalDaysMin}-${totalDaysMax} Days${addOnString}\n\nLet's coordinate on this timeline.`;
            
            // Scroll to form
            document.getElementById('contact').scrollIntoView({ behavior: 'smooth' });
            setTimeout(() => {
                contactMessage.focus();
            }, 500);
        };
    }

    // Initialize calculation
    calculatePrice();
}

/* ==========================================================================
   5. CONTACT FORM SYSTEM
   ========================================================================== */
function initContactForm() {
    const form = document.getElementById('contact-form');
    const notification = document.getElementById('form-notification');
    const submitBtn = document.getElementById('form-submit');

    if (!form || !notification || !submitBtn) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const originalText = submitBtn.textContent;
        submitBtn.textContent = 'Sending...';
        submitBtn.disabled = true;

        const name = document.getElementById('form-name').value.trim();
        const email = document.getElementById('form-email').value.trim();
        const projectType = document.getElementById('form-type').value;
        const message = document.getElementById('form-message').value.trim();

        try {
            const response = await fetch('https://api.web3forms.com/submit', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify({
                    access_key: '2d1a459f-2257-41b8-9cdc-a4ff8f8b4593',
                    subject: `New Inquiry (${projectType}) — X Protocol Studio`,
                    from_name: 'X Protocol Studio',
                    name,
                    email,
                    project_type: projectType,
                    message
                })
            });

            const result = await response.json();
            if (response.ok && result.success) {
                notification.textContent = `Thank you ${name}, your request has been sent. Pranay & Pritam will reach out shortly.`;
                notification.className = 'notification success';
                notification.classList.remove('hidden');
                form.reset();
            } else {
                notification.textContent = result.message || 'Unable to send right now. Please message us on WhatsApp or email.';
                notification.className = 'notification error';
                notification.classList.remove('hidden');
            }
        } catch {
            notification.textContent = 'Network error. Please message us on WhatsApp or email hello@xprotocol.studio.';
            notification.className = 'notification error';
            notification.classList.remove('hidden');
        } finally {
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
            setTimeout(() => {
                notification.classList.add('hidden');
            }, 7000);
        }
    });
}

/* ==========================================================================
   6. LENIS SMOOTH SCROLLING
   ========================================================================== */
function initLenis() {
    if (typeof Lenis === 'undefined') return;

    const lenis = new Lenis({
        duration: 1.4, // Slightly longer duration for heavier cinematic feel
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // Heavy exponential ease-out
        direction: 'vertical',
        gestureDirection: 'vertical',
        smooth: true,
        mouseMultiplier: 1.0,
        smoothTouch: false,
        infinite: false
    });

    // Update GSAP ScrollTrigger position on Lenis scroll tick
    lenis.on('scroll', ScrollTrigger.update);

    // Bind Lenis animation frame loop directly to GSAP's ticker
    gsap.ticker.add((time) => {
        lenis.raf(time * 1000);
    });

    // Turn off GSAP lag smoothing to maintain visual alignment
    gsap.ticker.lagSmoothing(0);
}
