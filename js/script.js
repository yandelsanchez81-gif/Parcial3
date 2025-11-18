// Precios de los boletos por categoría
const TICKET_PRICES = {
    vip: 50.00,
    butacas: 30.00,
    general: 15.00
};

// Array para almacenar todas las ventas
let sales = [];

// Referencias a elementos del DOM
const ticketForm = document.getElementById('ticketForm');
const vipTicketsInput = document.getElementById('vipTickets');
const butacasTicketsInput = document.getElementById('butacasTickets');
const generalTicketsInput = document.getElementById('generalTickets');

// Elementos para subtotales y total
const vipSubtotal = document.getElementById('vipSubtotal');
const butacasSubtotal = document.getElementById('butacasSubtotal');
const generalSubtotal = document.getElementById('generalSubtotal');
const saleTotalAmount = document.getElementById('saleTotalAmount');

// Elementos del resumen
const vipTotal = document.getElementById('vipTotal');
const butacasTotal = document.getElementById('butacasTotal');
const generalTotal = document.getElementById('generalTotal');
const vipAmount = document.getElementById('vipAmount');
const butacasAmount = document.getElementById('butacasAmount');
const generalAmount = document.getElementById('generalAmount');
const totalTickets = document.getElementById('totalTickets');
const totalRevenue = document.getElementById('totalRevenue');

const salesList = document.getElementById('salesList');
const themeToggle = document.getElementById('themeToggle');
const clearSalesBtn = document.getElementById('clearSales');
const navButtons = document.querySelectorAll('.nav-btn');

// Clave para localStorage
const STORAGE_KEY = 'eventos_panama_sales';
const THEME_KEY = 'eventos_panama_theme';

/**
 * Cambia entre pantallas
 * @param {string} screenName - Nombre de la pantalla a mostrar
 */
function switchScreen(screenName) {
    // Ocultar todas las pantallas
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });
    
    // Mostrar la pantalla solicitada
    document.getElementById(`${screenName}-screen`).classList.add('active');
    
    // Actualizar botones de navegación
    navButtons.forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.screen === screenName) {
            btn.classList.add('active');
        }
    });
    
    // Si es la pantalla de ventas o resumen, actualizar datos
    if (screenName === 'sales' || screenName === 'summary') {
        updateSalesList();
        updateSummary();
    }
}

/**
 * Previene la entrada de caracteres no válidos en campos numéricos
 * @param {Event} event - Evento del teclado
 * @returns {boolean} False si el carácter es inválido
 */
function preventInvalidInput(event) {
    const invalidChars = ['e', 'E', '+', '-', '.'];
    if (invalidChars.includes(event.key)) {
        event.preventDefault();
        return false;
    }
    return true;
}

/**
 * Formatea números como moneda
 * @param {number} amount - Cantidad a formatear
 * @returns {string} Cantidad formateada como moneda
 */
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(amount);
}

/**
 * Calcula y actualiza los subtotales en tiempo real
 */
function updateSubtotals() {
    const vipQty = parseInt(vipTicketsInput.value) || 0;
    const butacasQty = parseInt(butacasTicketsInput.value) || 0;
    const generalQty = parseInt(generalTicketsInput.value) || 0;
    
    const vipTotal = vipQty * TICKET_PRICES.vip;
    const butacasTotal = butacasQty * TICKET_PRICES.butacas;
    const generalTotal = generalQty * TICKET_PRICES.general;
    const saleTotal = vipTotal + butacasTotal + generalTotal;
    
    vipSubtotal.textContent = formatCurrency(vipTotal);
    butacasSubtotal.textContent = formatCurrency(butacasTotal);
    generalSubtotal.textContent = formatCurrency(generalTotal);
    saleTotalAmount.textContent = formatCurrency(saleTotal);
}

/**
 * Calcula el total de una venta
 * @param {number} vip - Cantidad de boletos VIP
 * @param {number} butacas - Cantidad de boletos Butacas
 * @param {number} general - Cantidad de boletos Generales
 * @returns {number} Total de la venta
 */
function calculateSaleTotal(vip, butacas, general) {
    return (vip * TICKET_PRICES.vip) + 
           (butacas * TICKET_PRICES.butacas) + 
           (general * TICKET_PRICES.general);
}

/**
 * Valida el formulario antes de registrar una venta
 * @param {number} vip - Cantidad de boletos VIP
 * @param {number} butacas - Cantidad de boletos Butacas
 * @param {number} general - Cantidad de boletos Generales
 * @returns {Object} Objeto con isValid y message
 */
function validateForm(vip, butacas, general) {
    if (vip === 0 && butacas === 0 && general === 0) {
        return {
            isValid: false,
            message: 'Por favor, seleccione al menos un boleto.'
        };
    }
    
    // Validar que no haya números negativos
    if (vip < 0 || butacas < 0 || general < 0) {
        return {
            isValid: false,
            message: 'No se permiten cantidades negativas de boletos.'
        };
    }
    
    return { isValid: true, message: '' };
}

/**
 * Guarda las ventas en localStorage
 */
function saveSalesToStorage() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(sales));
    } catch (error) {
        console.error('Error al guardar en localStorage:', error);
        alert('Error al guardar los datos. Los cambios no se conservarán al recargar la página.');
    }
}

/**
 * Carga las ventas desde localStorage
 */
function loadSalesFromStorage() {
    try {
        const savedSales = localStorage.getItem(STORAGE_KEY);
        if (savedSales) {
            sales = JSON.parse(savedSales);
        }
    } catch (error) {
        console.error('Error al cargar desde localStorage:', error);
        sales = [];
    }
}

/**
 * Carga la preferencia de tema desde localStorage
 */
function loadThemePreference() {
    try {
        const savedTheme = localStorage.getItem(THEME_KEY);
        if (savedTheme) {
            document.documentElement.setAttribute('data-theme', savedTheme);
            updateThemeToggleText(savedTheme);
        }
    } catch (error) {
        console.error('Error al cargar la preferencia de tema:', error);
    }
}

/**
 * Guarda la preferencia de tema en localStorage
 * @param {string} theme - Tema a guardar ('light' o 'dark')
 */
function saveThemePreference(theme) {
    try {
        localStorage.setItem(THEME_KEY, theme);
    } catch (error) {
        console.error('Error al guardar la preferencia de tema:', error);
    }
}

/**
 * Actualiza el texto del botón de tema
 * @param {string} theme - Tema actual
 */
function updateThemeToggleText(theme) {
    themeToggle.textContent = theme === 'dark' ? '☀️ Modo Claro' : '🌙 Modo Oscuro';
}

/**
 * Cambia entre modo claro y oscuro
 */
function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    document.documentElement.setAttribute('data-theme', newTheme);
    updateThemeToggleText(newTheme);
    saveThemePreference(newTheme);
}

/**
 * Registra una nueva venta
 * @param {Event} event - Evento del formulario
 */
function registerSale(event) {
    event.preventDefault();
    
    // Obtener valores del formulario
    const vipTickets = parseInt(vipTicketsInput.value) || 0;
    const butacasTickets = parseInt(butacasTicketsInput.value) || 0;
    const generalTickets = parseInt(generalTicketsInput.value) || 0;
    
    // Validar formulario
    const validation = validateForm(vipTickets, butacasTickets, generalTickets);
    if (!validation.isValid) {
        alert(validation.message);
        return;
    }
    
    // Calcular total de la venta
    const saleTotal = calculateSaleTotal(vipTickets, butacasTickets, generalTickets);
    
    // Crear objeto de venta
    const sale = {
        id: Date.now(), // ID único basado en timestamp
        vipTickets: vipTickets,
        butacasTickets: butacasTickets,
        generalTickets: generalTickets,
        total: saleTotal,
        date: new Date().toLocaleString('es-PA', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
        })
    };
    
    // Agregar venta al array
    sales.push(sale);
    
    // Guardar en localStorage
    saveSalesToStorage();
    
    // Limpiar formulario
    ticketForm.reset();
    updateSubtotals();
    
    // Mostrar mensaje de éxito y cambiar a pantalla de ventas
    alert(`Venta registrada exitosamente. Total: ${formatCurrency(saleTotal)}`);
    switchScreen('sales');
}

/**
 * Limpia todas las ventas
 */
function clearAllSales() {
    if (sales.length === 0) {
        alert('No hay ventas para limpiar.');
        return;
    }
    
    const confirmClear = confirm(`¿Está seguro de que desea eliminar todas las ${sales.length} ventas registradas? Esta acción no se puede deshacer.`);
    
    if (confirmClear) {
        sales = [];
        saveSalesToStorage();
        updateSalesList();
        updateSummary();
        alert('Todas las ventas han sido eliminadas.');
    }
}

/**
 * Actualiza la lista de ventas en la interfaz
 */
function updateSalesList() {
    if (sales.length === 0) {
        salesList.innerHTML = '<div class="empty-message">No hay ventas registradas aún</div>';
        return;
    }
    
    // Limpiar lista actual
    salesList.innerHTML = '';
    
    // Crear elementos para cada venta (ordenadas por fecha más reciente)
    const sortedSales = [...sales].sort((a, b) => b.id - a.id);
    
    sortedSales.forEach(sale => {
        const saleElement = document.createElement('div');
        saleElement.className = 'sale-item';
        
        saleElement.innerHTML = `
            <div class="sale-header">
                <span class="sale-amount">${formatCurrency(sale.total)}</span>
            </div>
            <div class="sale-details">
                <div class="sale-detail">
                    <span class="detail-label">VIP</span>
                    <span class="detail-value">${sale.vipTickets} boletos</span>
                </div>
                <div class="sale-detail">
                    <span class="detail-label">Butacas</span>
                    <span class="detail-value">${sale.butacasTickets} boletos</span>
                </div>
                <div class="sale-detail">
                    <span class="detail-label">General</span>
                    <span class="detail-value">${sale.generalTickets} boletos</span>
                </div>
            </div>
            <div class="sale-date">
                Registrado: ${sale.date}
            </div>
        `;
        
        salesList.appendChild(saleElement);
    });
}

/**
 * Actualiza el resumen general de ventas
 */
function updateSummary() {
    // Calcular totales por categoría
    let vipTotalCount = 0;
    let butacasTotalCount = 0;
    let generalTotalCount = 0;
    let totalTicketsCount = 0;
    let totalRevenueAmount = 0;
    
    sales.forEach(sale => {
        vipTotalCount += sale.vipTickets;
        butacasTotalCount += sale.butacasTickets;
        generalTotalCount += sale.generalTickets;
        totalRevenueAmount += sale.total;
    });
    
    totalTicketsCount = vipTotalCount + butacasTotalCount + generalTotalCount;
    
    // Actualizar elementos del DOM
    vipTotal.textContent = vipTotalCount;
    butacasTotal.textContent = butacasTotalCount;
    generalTotal.textContent = generalTotalCount;
    
    vipAmount.textContent = formatCurrency(vipTotalCount * TICKET_PRICES.vip);
    butacasAmount.textContent = formatCurrency(butacasTotalCount * TICKET_PRICES.butacas);
    generalAmount.textContent = formatCurrency(generalTotalCount * TICKET_PRICES.general);
    
    totalTickets.textContent = totalTicketsCount;
    totalRevenue.textContent = formatCurrency(totalRevenueAmount);
}

/**
 * Inicializa la aplicación
 */
function init() {
    // Cargar datos guardados
    loadSalesFromStorage();
    loadThemePreference();
    
    // Agregar event listeners
    ticketForm.addEventListener('submit', registerSale);
    themeToggle.addEventListener('click', toggleTheme);
    clearSalesBtn.addEventListener('click', clearAllSales);
    
    // Event listeners para navegación
    navButtons.forEach(btn => {
        btn.addEventListener('click', () => switchScreen(btn.dataset.screen));
    });
    
    // Event listeners para actualización en tiempo real de subtotales
    [vipTicketsInput, butacasTicketsInput, generalTicketsInput].forEach(input => {
        input.addEventListener('input', updateSubtotals);
    });
    
    // Inicializar subtotales
    updateSubtotals();
    
    // Actualizar la interfaz inicial
    updateSalesList();
    updateSummary();
}

// Ejecutar inicialización cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', init);