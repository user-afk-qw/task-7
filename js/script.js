$(document).ready(function() {
    console.log('Документ готов. Инициализация галереи...');
    
    // МАССИВ ИЗОБРАЖЕНИЙ
    const images = [
        { src: 'images/photo.jpeg', alt: '' },
        { src: 'images/photo1.jpeg', alt: '' },
        { src: 'images/photo2.jpeg', alt: '' },
        { src: 'images/photo3.jpeg', alt: '' },
        { src: 'images/photo4.jpeg', alt: '' },
        { src: 'images/photo5.jpeg', alt: '' },
        { src: 'images/photo6.jpeg', alt: '' },
        { src: 'images/photo7.jpeg', alt: '' }
    ];

    // Глобальные переменные для управления слайдером
    let currentPage = 0;
    let slidesPerPage = 3;
    let totalPages = Math.ceil(images.length / slidesPerPage);

    // Добавляем изображения в слайдер
    function loadImagesToSlider() {
        const slider = $('#imageSlider');
        slider.empty();
        
        images.forEach((image, index) => {
            const slideNumber = index + 1;
            slider.append(`
                <div class="slide">
                    <img src="${image.src}" 
                         alt="${image.alt}" 
                         loading="lazy"
                         onerror="this.src='https://picsum.photos/800/600?random=${slideNumber}&blur=5'">
                    <div class="slide-caption">Изображение ${slideNumber}: ${image.alt}</div>
                </div>
            `);
        });
        
        console.log(`Загружено ${images.length} изображений в слайдер`);
    }

    // Обновляем настройки в зависимости от ширины экрана
    function updateSlidesPerPage() {
        const width = $(window).width();
        
        if (width >= 1024) {
            // Десктоп: 3 изображения = 1 страница
            slidesPerPage = 3;
            totalPages = Math.ceil(images.length / slidesPerPage);
            return true;
        } else if (width >= 768) {
            // Планшет: 2 изображения = 1 страница
            slidesPerPage = 2;
            totalPages = Math.ceil(images.length / slidesPerPage);
            return true;
        } else {
            // Мобильный: 1 изображение = 1 страница
            slidesPerPage = 1;
            totalPages = Math.ceil(images.length / slidesPerPage);
            return false;
        }
    }

    // Инициализация слайдера
    function initSlider() {
        console.log('Инициализация Slick слайдера...');
        
        const slider = $('#imageSlider');
        const isMobile = !updateSlidesPerPage();
        
        // Останавливаем слайдер, если он уже инициализирован
        if (slider.hasClass('slick-initialized')) {
            slider.slick('unslick');
        }
        
        // Настройки слайдера
        const slickOptions = {
            slidesToShow: slidesPerPage,
            slidesToScroll: slidesPerPage, // Важно! Листаем целыми страницами
            autoplay: false,
            arrows: false,
            dots: false,
            infinite: true,
            speed: 400,
            centerMode: false,
            focusOnSelect: false,
            waitForAnimate: true,
            responsive: [
                {
                    breakpoint: 1024,
                    settings: {
                        slidesToShow: 2,
                        slidesToScroll: 2 // На планшете тоже листаем целыми страницами
                    }
                },
                {
                    breakpoint: 768,
                    settings: {
                        slidesToShow: 1,
                        slidesToScroll: 1 // На мобильном листаем по одному
                    }
                }
            ]
        };
        
        slider.slick(slickOptions);
        
        console.log(`Slick слайдер инициализирован: ${slidesPerPage} слайда на странице, ${totalPages} страниц`);
        
        // Инициализация навигации
        initNavigation();
        // Инициализация пейджера
        initPager();
        // Устанавливаем первую страницу
        goToPage(0);
        
        // Событие после смены слайда
        slider.on('afterChange', function(event, slick, currentSlide) {
            // Вычисляем текущую страницу на основе текущего слайда
            currentPage = Math.floor(currentSlide / slidesPerPage);
            updatePager();
            console.log(`Переключение: слайд ${currentSlide}, страница ${currentPage + 1}`);
        });
    }

    // Инициализация навигации
    function initNavigation() {
        const slider = $('#imageSlider');
        
        // Кнопка "назад" - переходим на предыдущую страницу
        $('#prevBtn').off('click').on('click', function() {
            if (currentPage > 0) {
                goToPage(currentPage - 1);
            } else {
                // Если это первая страница, переходим на последнюю (из-за infinite: true)
                goToPage(totalPages - 1);
            }
        });
        
        // Кнопка "вперед" - переходим на следующую страницу
        $('#nextBtn').off('click').on('click', function() {
            if (currentPage < totalPages - 1) {
                goToPage(currentPage + 1);
            } else {
                // Если это последняя страница, переходим на первую
                goToPage(0);
            }
        });
        
        console.log('Навигация инициализирована');
    }

    // Инициализация пейджера
    function initPager() {
        const pager = $('#pager');
        pager.empty();
        
        // Создаем точки-индикаторы для каждой страницы
        for (let i = 0; i < totalPages; i++) {
            pager.append(`
                <button class="pager-dot" data-page="${i}" aria-label="Страница ${i + 1}">
                    <span class="sr-only">Страница ${i + 1}</span>
                </button>
            `);
        }
        
        // Добавляем информацию о страницах
        pager.append(`
            <div class="pager-info" id="pagerInfo">
                <span class="current-page">${currentPage + 1}</span> / <span class="total-pages">${totalPages}</span>
            </div>
        `);
        
        // Обработчики для точек пейджера
        $('.pager-dot').off('click').on('click', function() {
            const pageIndex = parseInt($(this).data('page'));
            goToPage(pageIndex);
            $(this).blur(); // Убираем фокус после клика
        });
        
        // Активируем текущую точку
        updatePager();
        
        console.log(`Пейджер создан: ${totalPages} страниц(ы)`);
    }

    // Переход на конкретную страницу
    function goToPage(pageIndex) {
        const slider = $('#imageSlider');
        
        // Проверяем валидность номера страницы
        if (pageIndex < 0) pageIndex = 0;
        if (pageIndex >= totalPages) pageIndex = totalPages - 1;
        
        // Вычисляем индекс слайда для перехода
        const slideIndex = pageIndex * slidesPerPage;
        
        // Переходим к слайду
        slider.slick('slickGoTo', slideIndex, true);
        
        // Обновляем текущую страницу
        currentPage = pageIndex;
        
        // Обновляем пейджер
        updatePager();
        
        // Обновляем информацию в разделе характеристик
        $('#currentPage').text(currentPage + 1);
        $('#totalPages').text(totalPages);
        
        console.log(`Переход на страницу ${currentPage + 1} (слайд ${slideIndex})`);
    }

    // Обновление состояния пейджера
    function updatePager() {
        // Обновляем активную точку
        $('.pager-dot').removeClass('active');
        $(`.pager-dot[data-page="${currentPage}"]`).addClass('active');
        
        // Обновляем числовую информацию в пейджере
        $('.current-page').text(currentPage + 1);
        $('.total-pages').text(totalPages);
        
        // Обновляем заголовок для доступности
        $(`.pager-dot[data-page="${currentPage}"]`).attr('aria-current', 'page');
        $(`.pager-dot:not([data-page="${currentPage}"])`).removeAttr('aria-current');
    }

    // Обработчик изменения размера окна
    let resizeTimer;
    $(window).on('resize', function() {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(function() {
            console.log('Размер окна изменен, переинициализация слайдера...');
            
            // Сохраняем текущую страницу
            const oldPage = currentPage;
            
            // Обновляем настройки
            updateSlidesPerPage();
            
            // Пересчитываем общее количество страниц
            totalPages = Math.ceil(images.length / slidesPerPage);
            
            // Переинициализируем слайдер с новыми настройками
            initSlider();
            
            // Возвращаемся на ту же страницу (если она существует)
            const newPage = Math.min(oldPage, totalPages - 1);
            goToPage(newPage);
            
            // Обновляем информацию
            updatePageInfo();
        }, 300);
    });

    // Обновление информации в инфо-секции
    function updatePageInfo() {
        $('#totalPages').text(totalPages);
        
        // Показываем текущие настройки
        const width = $(window).width();
        let viewInfo = '';
        
        if (width >= 1024) {
            viewInfo = '3 изображения на странице';
        } else if (width >= 768) {
            viewInfo = '2 изображения на странице';
        } else {
            viewInfo = '1 изображение на странице';
        }
        
        console.log(`Текущий вид: ${viewInfo}`);
    }

    // Показываем сообщение о загрузке
    $('#imageSlider').html('<div class="loading"><i class="fas fa-spinner fa-spin"></i>Загрузка галереи...</div>');
    
    // Инициализация
    setTimeout(function() {
        // Загружаем изображения
        loadImagesToSlider();
        
        // Инициализируем слайдер
        initSlider();
        
        // Обновляем информацию
        updatePageInfo();
        
        console.log('Галерея полностью загружена и готова к использованию!');
    }, 500);

    // Функция для отладки
    window.debugGallery = function() {
        console.log('=== ОТЛАДКА ГАЛЕРЕИ ===');
        console.log(`Всего изображений: ${images.length}`);
        console.log(`Слайдов на странице: ${slidesPerPage}`);
        console.log(`Всего страниц: ${totalPages}`);
        console.log(`Текущая страница: ${currentPage + 1}`);
        console.log(`Текущий слайд: ${$('#imageSlider').slick('slickCurrentSlide')}`);
        console.log(`Ширина окна: ${$(window).width()}px`);
        console.log('====================');
    };
});