/*=============== MOSTRAR / OCULTAR MENÚ ===============*/
const navMenu = document.getElementById('nav-menu'),
      navToggle = document.getElementById('nav-toggle'),
      navClose = document.getElementById('nav-close')

if (navToggle) {
    navToggle.addEventListener('click', () => navMenu.classList.add('show-menu'))
}

if (navClose) {
    navClose.addEventListener('click', () => navMenu.classList.remove('show-menu'))
}

/*=============== CERRAR MENÚ AL ELEGIR UNA SECCIÓN (móvil) ===============*/
document.querySelectorAll('.nav__link').forEach(link => {
    link.addEventListener('click', () => navMenu.classList.remove('show-menu'))
})

/*=============== FONDO DEL ENCABEZADO AL HACER SCROLL ===============*/
const header = document.getElementById('header')

function scrollHeader() {
    if (window.scrollY >= 80) header.classList.add('scroll-header')
    else header.classList.remove('scroll-header')
}
window.addEventListener('scroll', scrollHeader)

/*=============== PREGUNTAS FRECUENTES (ACORDEÓN) ===============*/
const accordionItems = document.querySelectorAll('.questions__item')

function toggleItem(item) {
    const content = item.querySelector('.questions__content')

    if (item.classList.contains('accordion-open')) {
        content.removeAttribute('style')
        item.classList.remove('accordion-open')
    } else {
        content.style.height = content.scrollHeight + 'px'
        item.classList.add('accordion-open')
    }
}

accordionItems.forEach(item => {
    const itemHeader = item.querySelector('.questions__header')

    itemHeader.addEventListener('click', () => {
        const openItem = document.querySelector('.accordion-open')

        toggleItem(item)

        // Solo una pregunta abierta a la vez
        if (openItem && openItem !== item) {
            toggleItem(openItem)
        }
    })
})

/*=============== ENLACE ACTIVO SEGÚN LA SECCIÓN VISIBLE ===============*/
const sections = document.querySelectorAll('section[id]')

function scrollActive() {
    const scrollY = window.pageYOffset

    sections.forEach(current => {
        const sectionHeight = current.offsetHeight,
              sectionTop = current.offsetTop - 58,
              sectionId = current.getAttribute('id'),
              link = document.querySelector('.nav__menu a[href*="#' + sectionId + '"]')

        if (!link) return

        if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
            link.classList.add('active-link')
        } else {
            link.classList.remove('active-link')
        }
    })
}
window.addEventListener('scroll', scrollActive)

/*=============== BOTÓN PARA VOLVER ARRIBA ===============*/
function scrollUp() {
    const scrollUpBtn = document.getElementById('scroll-up')
    if (!scrollUpBtn) return
    if (window.scrollY >= 400) scrollUpBtn.classList.add('show-scroll')
    else scrollUpBtn.classList.remove('show-scroll')
}
window.addEventListener('scroll', scrollUp)

/*=============== MODO OSCURO / CLARO ===============*/
const themeButton = document.getElementById('theme-button')
const darkTheme = 'dark-theme'
const iconTheme = 'ri-sun-line'

const selectedTheme = localStorage.getItem('selected-theme')
const selectedIcon = localStorage.getItem('selected-icon')

const getCurrentTheme = () => document.body.classList.contains(darkTheme) ? 'dark' : 'light'
const getCurrentIcon = () => themeButton.classList.contains(iconTheme) ? 'ri-moon-line' : 'ri-sun-line'

if (selectedTheme) {
    document.body.classList[selectedTheme === 'dark' ? 'add' : 'remove'](darkTheme)
    themeButton.classList[selectedIcon === 'ri-moon-line' ? 'add' : 'remove'](iconTheme)
}

if (themeButton) {
    themeButton.addEventListener('click', () => {
        document.body.classList.toggle(darkTheme)
        themeButton.classList.toggle(iconTheme)
        localStorage.setItem('selected-theme', getCurrentTheme())
        localStorage.setItem('selected-icon', getCurrentIcon())
    })
}

/*=============== ANIMACIONES AL HACER SCROLL (ScrollReveal) ===============*/
// Si la librería no carga (sin internet o bloqueada), la página funciona igual sin animaciones.
if (window.ScrollReveal) {
    const sr = ScrollReveal({
        origin: 'top',
        distance: '30px',
        duration: 1800,
        delay: 50,
    })

    sr.reveal(`.home__data`)
    sr.reveal(`.home__img`, {delay: 100})
    sr.reveal(`.home__social`, {delay: 800})
    sr.reveal(`.about__img, .contact__box`, {origin: 'left'})
    sr.reveal(`.about__data, .contact form`, {origin: 'right'})
    sr.reveal(`.steps__card, .product__card, .questions__group, .footer`, {interval: 100})
}
