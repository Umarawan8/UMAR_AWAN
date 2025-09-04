   // Swirl background animation
        function initSwirlBackground() {
            const container = document.getElementById('canvas-container');
            const canvas = {
                a: document.createElement('canvas'),
                b: document.createElement('canvas')
            };
            
            canvas.b.style = `
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                z-index: -1;
            `;
            
            container.appendChild(canvas.b);
            
            const ctx = {
                a: canvas.a.getContext('2d'),
                b: canvas.b.getContext('2d')
            };
            
            let center = [];
            let tick = 0;
            const simplex = new SimplexNoise();
            
            const particleCount = 700;
            const particlePropCount = 9;
            const particlePropsLength = particleCount * particlePropCount;
            const rangeY = 100;
            const baseTTL = 50;
            const rangeTTL = 150;
            const baseSpeed = 0.1;
            const rangeSpeed = 2;
            const baseRadius = 1;
            const rangeRadius = 4;
            const baseHue = 280; // Purple hue
            const rangeHue = 40;
            const noiseSteps = 8;
            const xOff = 0.00125;
            const yOff = 0.00125;
            const zOff = 0.0005;
            const backgroundColor = 'hsla(260,40%,5%,1)';
            
            let particleProps = new Float32Array(particlePropsLength);
            
            function setup() {
                resize();
                initParticles();
                draw();
            }
            
            function initParticles() {
                tick = 0;
                
                let i;
                
                for (i = 0; i < particlePropsLength; i += particlePropCount) {
                    initParticle(i);
                }
            }
            
            function initParticle(i) {
                let x, y, vx, vy, life, ttl, speed, radius, hue;
            
                x = rand(canvas.a.width);
                y = center[1] + randRange(rangeY);
                vx = 0;
                vy = 0;
                life = 0;
                ttl = baseTTL + rand(rangeTTL);
                speed = baseSpeed + rand(rangeSpeed);
                radius = baseRadius + rand(rangeRadius);
                hue = baseHue + rand(rangeHue);
            
                particleProps.set([x, y, vx, vy, life, ttl, speed, radius, hue], i);
            }
            
            function drawParticles() {
                let i;
            
                for (i = 0; i < particlePropsLength; i += particlePropCount) {
                    updateParticle(i);
                }
            }
            
            function updateParticle(i) {
                let i2=1+i, i3=2+i, i4=3+i, i5=4+i, i6=5+i, i7=6+i, i8=7+i, i9=8+i;
                let n, x, y, vx, vy, life, ttl, speed, x2, y2, radius, hue;
            
                x = particleProps[i];
                y = particleProps[i2];
                n = simplex.noise3D(x * xOff, y * yOff, tick * zOff) * noiseSteps * Math.PI * 2;
                vx = lerp(particleProps[i3], Math.cos(n), 0.5);
                vy = lerp(particleProps[i4], Math.sin(n), 0.5);
                life = particleProps[i5];
                ttl = particleProps[i6];
                speed = particleProps[i7];
                x2 = x + vx * speed;
                y2 = y + vy * speed;
                radius = particleProps[i8];
                hue = particleProps[i9];
            
                drawParticle(x, y, x2, y2, life, ttl, radius, hue);
            
                life++;
            
                particleProps[i] = x2;
                particleProps[i2] = y2;
                particleProps[i3] = vx;
                particleProps[i4] = vy;
                particleProps[i5] = life;
            
                (checkBounds(x, y) || life > ttl) && initParticle(i);
            }
            
            function drawParticle(x, y, x2, y2, life, ttl, radius, hue) {
                ctx.a.save();
                ctx.a.lineCap = 'round';
                ctx.a.lineWidth = radius;
                ctx.a.strokeStyle = `hsla(${hue},100%,60%,${fadeInOut(life, ttl)})`;
                ctx.a.beginPath();
                ctx.a.moveTo(x, y);
                ctx.a.lineTo(x2, y2);
                ctx.a.stroke()
                ctx.a.closePath();
                ctx.a.restore();
            }
            
            function checkBounds(x, y) {
                return(
                    x > canvas.a.width ||
                    x < 0 ||
                    y > canvas.a.height ||
                    y < 0
                );
            }
            
            function createCanvas() {
                canvas.a.width = window.innerWidth;
                canvas.a.height = window.innerHeight;
                
                ctx.a.drawImage(canvas.b, 0, 0);
                
                canvas.b.width = window.innerWidth;
                canvas.b.height = window.innerHeight;
                
                ctx.b.drawImage(canvas.a, 0, 0);
                
                center[0] = 0.5 * canvas.a.width;
                center[1] = 0.5 * canvas.a.height;
            }
            
            function resize() {
                createCanvas();
            }
            
            function renderGlow() {
                ctx.b.save();
                ctx.b.filter = 'blur(8px) brightness(200%)';
                ctx.b.globalCompositeOperation = 'lighter';
                ctx.b.drawImage(canvas.a, 0, 0);
                ctx.b.restore();
            
                ctx.b.save();
                ctx.b.filter = 'blur(4px) brightness(200%)';
                ctx.b.globalCompositeOperation = 'lighter';
                ctx.b.drawImage(canvas.a, 0, 0);
                ctx.b.restore();
            }
            
            function renderToScreen() {
                ctx.b.save();
                ctx.b.globalCompositeOperation = 'lighter';
                ctx.b.drawImage(canvas.a, 0, 0);
                ctx.b.restore();
            }
            
            function draw() {
                tick++;
            
                ctx.a.clearRect(0, 0, canvas.a.width, canvas.a.height);
            
                ctx.b.fillStyle = backgroundColor;
                ctx.b.fillRect(0, 0, canvas.a.width, canvas.a.height);
            
                drawParticles();
                renderGlow();
                renderToScreen();
            
                window.requestAnimationFrame(draw);
            }
            
            // Helper functions
            function rand(max) {
                return Math.random() * max;
            }
            
            function randRange(range) {
                return rand(range) - (range / 2);
            }
            
            function fadeInOut(life, ttl) {
                const halfTTL = ttl / 2;
                return life < halfTTL ? life / halfTTL : (ttl - life) / halfTTL;
            }
            
            function lerp(a, b, n) {
                return (1 - n) * a + n * b;
            }
            
            // Initialize
            setup();
            
            // Handle window resize
            window.addEventListener('resize', resize);
        }
        
        // Initialize Swirl Background
        initSwirlBackground();

        // Menu icon navbar toggle
        let menuIcon = document.querySelector('#menu-icon');
        let navbar = document.querySelector('.navbar');

        menuIcon.onclick = () => {
            menuIcon.classList.toggle('bx-x');
            navbar.classList.toggle('active');
        };

        // Scroll sections active link
        let sections = document.querySelectorAll('section');
        let navLinks = document.querySelectorAll('.navbar a');

        window.onscroll = () => {
            sections.forEach(sec => {
                let top = window.scrollY;
                let offset = sec.offsetTop - 150;
                let height = sec.offsetHeight;
                let id = sec.getAttribute('id');

                if(top >= offset && top < offset + height) {
                    navLinks.forEach(links => {
                        links.classList.remove('active');
                        document.querySelector('.navbar a[href*=' + id + ']').classList.add('active');
                    });
                };
            });

            // Remove menu icon navbar when click navbar link (scroll)
            menuIcon.classList.remove('bx-x');
            navbar.classList.remove('active');
        };

        // Dark/light mode toggle
        let darkModeIcon = document.querySelector('#darkMode-icon');
        let isDarkMode = true;

        darkModeIcon.onclick = () => {
            if (isDarkMode) {
                document.body.classList.remove('dark-mode');
                darkModeIcon.classList.remove('bx-moon');
                darkModeIcon.classList.add('bx-sun');
            } else {
                document.body.classList.add('dark-mode');
                darkModeIcon.classList.remove('bx-sun');
                darkModeIcon.classList.add('bx-moon');
            }
            isDarkMode = !isDarkMode;
        };

        // GSAP animations
        gsap.registerPlugin(ScrollTrigger);

        // Animate hero content
        gsap.to('.hero-content h3', {
            opacity: 1,
            y: 0,
            duration: 1,
            delay: 0.2
        });

        gsap.to('.hero-content h1', {
            opacity: 1,
            y: 0,
            duration: 1,
            delay: 0.5
        });

        gsap.to('.hero-content p', {
            opacity: 1,
            y: 0,
            duration: 1,
            delay: 0.8
        });

        gsap.to('.btn-group', {
            opacity: 1,
            y: 0,
            duration: 1,
            delay: 1.1
        });

        // Animate about section on scroll
        gsap.from('.about-img', {
            scrollTrigger: {
                trigger: '.about',
                start: 'top 80%',
                toggleActions: 'play none none none'
            },
            x: -100,
            opacity: 0,
            duration: 1.5
        });

        gsap.from('.about-content', {
            scrollTrigger: {
                trigger: '.about',
                start: 'top 80%',
                toggleActions: 'play none none none'
            },
            x: 100,
            opacity: 0,
            duration: 1.5
        });

        // Animate services on scroll
        gsap.from('.service-box', {
            scrollTrigger: {
                trigger: '.services',
                start: 'top 80%',
                toggleActions: 'play none none none'
            },
            y: 100,
            opacity: 0,
            stagger: 0.2,
            duration: 1
        });

        // Animate portfolio on scroll
        gsap.from('.portfolio-box', {
            scrollTrigger: {
                trigger: '.portfolio',
                start: 'top 80%',
                toggleActions: 'play none none none'
            },
            y: 100,
            opacity: 0,
            stagger: 0.2,
            duration: 1
        });

        // Animate testimonial on scroll
        gsap.from('.testimonial-box', {
            scrollTrigger: {
                trigger: '.testimonial',
                start: 'top 80%',
                toggleActions: 'play none none none'
            },
            y: 100,
            opacity: 0,
            duration: 1
        });

        // Animate contact on scroll
        gsap.from('.contact-info', {
            scrollTrigger: {
                trigger: '.contact',
                start: 'top 80%',
                toggleActions: 'play none none none'
            },
            x: -100,
            opacity: 0,
            duration: 1
        });

        gsap.from('.contact-form', {
            scrollTrigger: {
                trigger: '.contact',
                start: 'top 80%',
                toggleActions: 'play none none none'
            },
            x: 100,
            opacity: 0,
            duration: 1
        });

        // Text animation with Anime.js
        anime({
            targets: '.hero-content h1',
            translateY: [30, 0],
            opacity: [0, 1],
            duration: 1500,
            easing: 'easeOutElastic(1, .8)',
            delay: 500
        });

        // Animate service icons on hover
        const serviceBoxes = document.querySelectorAll('.service-box');
        serviceBoxes.forEach(box => {
            box.addEventListener('mouseenter', () => {
                anime({
                    targets: box.querySelector('i'),
                    rotateY: '180deg',
                    duration: 800,
                    easing: 'easeInOutQuad'
                });
            });
            
            box.addEventListener('mouseleave', () => {
                anime({
                    targets: box.querySelector('i'),
                    rotateY: '0deg',
                    duration: 800,
                    easing: 'easeInOutQuad'
                });
            });
        });
   
        class Pixel {
            constructor(canvas, context, x, y, color, speed, delay) {
                this.width = canvas.width;
                this.height = canvas.height;
                this.ctx = context;
                this.x = x;
                this.y = y;
                this.color = color;
                this.speed = this.getRandomValue(0.1, 0.9) * speed;
                this.size = 0;
                this.sizeStep = Math.random() * 0.4;
                this.minSize = 0.5;
                this.maxSizeInteger = 2;
                this.maxSize = this.getRandomValue(this.minSize, this.maxSizeInteger);
                this.delay = delay;
                this.counter = 0;
                this.counterStep = Math.random() * 4 + (this.width + this.height) * 0.01;
                this.isIdle = false;
                this.isReverse = false;
                this.isShimmer = false;
            }

            getRandomValue(min, max) {
                return Math.random() * (max - min) + min;
            }

            draw() {
                const centerOffset = this.maxSizeInteger * 0.5 - this.size * 0.5;
                this.ctx.fillStyle = this.color;
                this.ctx.fillRect(this.x + centerOffset, this.y + centerOffset, this.size, this.size);
            }

            appear() {
                this.isIdle = false;
                if (this.counter <= this.delay) {
                    this.counter += this.counterStep;
                    return;
                }
                if (this.size >= this.maxSize) {
                    this.isShimmer = true;
                }
                if (this.isShimmer) {
                    this.shimmer();
                } else {
                    this.size += this.sizeStep;
                }
                this.draw();
            }

            disappear() {
                this.isShimmer = false;
                this.counter = 0;
                if (this.size <= 0) {
                    this.isIdle = true;
                    return;
                } else {
                    this.size -= 0.1;
                }
                this.draw();
            }

            shimmer() {
                if (this.size >= this.maxSize) {
                    this.isReverse = true;
                } else if (this.size <= this.minSize) {
                    this.isReverse = false;
                }
                if (this.isReverse) {
                    this.size -= this.speed;
                } else {
                    this.size += this.speed;
                }
            }
        }

        function getEffectiveSpeed(value, reducedMotion) {
            const min = 0;
            const max = 100;
            const throttle = 0.001;
            const parsed = parseInt(value, 10);

            if (parsed <= min || reducedMotion) {
                return min;
            } else if (parsed >= max) {
                return max * throttle;
            } else {
                return parsed * throttle;
            }
        }

        const VARIANTS = {
            purple: {
                activeColor: '#a855f7',
                gap: 6,
                speed: 80,
                colors: '#a855f7,#8b5cf6,#7c3aed',
                noFocus: true
            }
        };

        document.addEventListener('DOMContentLoaded', function() {
            const container = document.getElementById('profileCard');
            const canvas = document.getElementById('pixelCanvas');
            const detailsBtn = document.getElementById('detailsBtn');
            const closeBtn = document.getElementById('closeBtn');
            const skillsPanel = document.getElementById('skillsPanel');
            let pixels = [];
            let animationFrame = null;
            let timePrevious = performance.now();
            const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

            // Use purple variant
            const variant = 'purple';
            const variantCfg = VARIANTS[variant] || VARIANTS.purple;
            const finalGap = variantCfg.gap;
            const finalSpeed = variantCfg.speed;
            const finalColors = variantCfg.colors;

            function initPixels() {
                const rect = container.getBoundingClientRect();
                const width = Math.floor(rect.width);
                const height = Math.floor(rect.height);
                const ctx = canvas.getContext('2d');

                canvas.width = width;
                canvas.height = height;
                canvas.style.width = `${width}px`;
                canvas.style.height = `${height}px`;

                const colorsArray = finalColors.split(',');
                const pxs = [];
                for (let x = 0; x < width; x += parseInt(finalGap, 10)) {
                    for (let y = 0; y < height; y += parseInt(finalGap, 10)) {
                        const color = colorsArray[Math.floor(Math.random() * colorsArray.length)];

                        const dx = x - width / 2;
                        const dy = y - height / 2;
                        const distance = Math.sqrt(dx * dx + dy * dy);
                        const delay = reducedMotion ? 0 : distance;

                        pxs.push(new Pixel(canvas, ctx, x, y, color, getEffectiveSpeed(finalSpeed, reducedMotion), delay));
                    }
                }
                pixels = pxs;
            }

            function doAnimate(fnName) {
                animationFrame = requestAnimationFrame(() => doAnimate(fnName));
                const timeNow = performance.now();
                const timePassed = timeNow - timePrevious;
                const timeInterval = 1000 / 60;

                if (timePassed < timeInterval) return;
                timePrevious = timeNow - (timePassed % timeInterval);

                const ctx = canvas.getContext('2d');
                if (!ctx || !canvas) return;

                ctx.clearRect(0, 0, canvas.width, canvas.height);

                let allIdle = true;
                for (let i = 0; i < pixels.length; i++) {
                    const pixel = pixels[i];
                    pixel[fnName]();
                    if (!pixel.isIdle) {
                        allIdle = false;
                    }
                }
                if (allIdle) {
                    cancelAnimationFrame(animationFrame);
                }
            }

            function handleAnimation(name) {
                cancelAnimationFrame(animationFrame);
                animationFrame = requestAnimationFrame(() => doAnimate(name));
            }

            function onMouseEnter() {
                handleAnimation('appear');
            }

            function onMouseLeave() {
                handleAnimation('disappear');
            }

            // Toggle skills panel
            detailsBtn.addEventListener('click', function(e) {
                e.stopPropagation();
                container.classList.add('show-skills');
                // Animate skill bars
                setTimeout(() => {
                    document.querySelectorAll('.skill-progress').forEach(progress => {
                        progress.style.width = progress.getAttribute('data-width');
                    });
                }, 300);
            });

            closeBtn.addEventListener('click', function(e) {
                e.stopPropagation();
                container.classList.remove('show-skills');
            });

            // Initialize
            initPixels();

            // Add event listeners
            container.addEventListener('mouseenter', onMouseEnter);
            container.addEventListener('mouseleave', onMouseLeave);

            // Handle resize
            const resizeObserver = new ResizeObserver(() => {
                initPixels();
            });
            resizeObserver.observe(container);
        });