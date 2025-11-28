// Edit mode toggle
let editMode = false;

function toggleEditMode() {
    editMode = !editMode;
    const editBtn = document.getElementById('editBtn');
    const container = document.querySelector('.menu-container');
    
    if (editMode) {
        editBtn.textContent = '✏️ Modo Edición: ON';
        editBtn.style.backgroundColor = '#4CAF50';
        container.classList.add('edit-mode');
    } else {
        editBtn.textContent = '✏️ Modo Edición: OFF';
        editBtn.style.backgroundColor = '#333';
        container.classList.remove('edit-mode');
    }
}

// Export for TV (1920x1080)
async function exportForTV() {
    const menuContainer = document.querySelector('.menu-container');
    const body = document.body;
    const originalEditMode = editMode;
    
    // Disable edit mode temporarily
    if (editMode) {
        toggleEditMode();
    }
    
    // Show loading message
    const loadingDiv = document.createElement('div');
    loadingDiv.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: rgba(0, 0, 0, 0.8);
        color: white;
        padding: 30px 50px;
        border-radius: 10px;
        font-size: 20px;
        z-index: 10001;
    `;
    loadingDiv.textContent = '📺 Generando imagen para TV...';
    body.appendChild(loadingDiv);
    
    // Save original styles
    const originalBodyBg = body.style.background;
    const originalContainerMaxWidth = menuContainer.style.maxWidth;
    const originalContainerWidth = menuContainer.style.width;
    const originalContainerPadding = menuContainer.style.padding;
    const originalContainerBg = menuContainer.style.backgroundColor;
    
    // Apply TV mode styles (1920x1080) - ultra optimized to fit ALL content
    body.style.background = '#f5f3ed';
    menuContainer.style.maxWidth = '1900px';
    menuContainer.style.width = '1900px';
    menuContainer.style.padding = '20px 40px';
    menuContainer.style.backgroundColor = '#f5f3ed';
    
    // Apply TV-specific ultra-optimized styles
    const tvStyles = document.createElement('style');
    tvStyles.id = 'tv-export-styles';
    tvStyles.textContent = `
        /* Hide the MENÚ header to save space */
        .menu-container .menu-header { display: none !important; }
        
        /* Hide empty descriptions to save space */
        .menu-container .item-description:empty,
        .menu-container .item-description-simple:empty { display: none !important; }
        
        /* Compact section headers */
        .menu-container .section-header h3 { font-size: 28px !important; margin-bottom: 4px !important; }
        .menu-container .section-header span { font-size: 24px !important; }
        .menu-container .section-line,
        .menu-container .section-line-small { height: 2.5px !important; }
        .menu-container .section { margin-bottom: 10px !important; }
        .menu-container .section-header { margin-bottom: 5px !important; }
        
        /* Items - still readable at 1.5m */
        .menu-container .item-number { font-size: 22px !important; min-width: 28px !important; margin-right: 5px !important; }
        .menu-container .item-name { font-size: 22px !important; }
        .menu-container .item-price { font-size: 22px !important; font-weight: bold !important; }
        .menu-container .item-description { font-size: 17px !important; line-height: 1.25 !important; margin-left: 33px !important; margin-top: 1px !important; }
        .menu-container .item-description-simple { font-size: 16px !important; line-height: 1.25 !important; margin-left: 30px !important; margin-top: 1px !important; }
        
        /* Minimal spacing */
        .menu-container .menu-item { margin-bottom: 5px !important; }
        .menu-container .menu-item-simple { margin-bottom: 4px !important; }
        .menu-container .item-header { margin-bottom: 1px !important; }
        
        /* Compact grids */
        .menu-container .bottom-grid { gap: 18px !important; margin-bottom: 10px !important; }
        .menu-container .panchos-layout { gap: 6px !important; }
        
        /* Thinner dots */
        .menu-container .dots { margin: 0 6px 2px !important; border-bottom-width: 2px !important; }
        .menu-container .dots-simple { margin: 0 5px 2px !important; border-bottom-width: 2px !important; }
        
        /* Compact footer */
        .menu-container .footer-note { margin-top: 6px !important; }
        .menu-container .footer-note p { font-size: 18px !important; }
    `;
    document.head.appendChild(tvStyles);
    
    // Wait for styles to apply
    await new Promise(resolve => setTimeout(resolve, 200));
    
    try {
        // Capture the menu as image
        const canvas = await html2canvas(menuContainer, {
            scale: 2,
            backgroundColor: '#f5f3ed',
            width: 1920,
            height: 1080,
            windowWidth: 1920,
            windowHeight: 1080,
            logging: false,
            useCORS: true
        });
        
        // Convert canvas to PNG data URL
        const dataUrl = canvas.toDataURL('image/png', 1.0);
        
        // Create download link
        const link = document.createElement('a');
        const date = new Date().toISOString().split('T')[0];
        link.href = dataUrl;
        link.download = `menu-tv-${date}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        // Show success message
        loadingDiv.textContent = '✅ Imagen PNG descargada exitosamente!';
        loadingDiv.style.background = 'rgba(76, 175, 80, 0.9)';
        
        setTimeout(() => {
            loadingDiv.remove();
        }, 2000);
        
    } catch (error) {
        console.error('Error al exportar:', error);
        loadingDiv.textContent = '❌ Error al generar la imagen';
        loadingDiv.style.background = 'rgba(244, 67, 54, 0.9)';
        setTimeout(() => loadingDiv.remove(), 3000);
    }
    
    // Remove TV styles
    document.getElementById('tv-export-styles')?.remove();
    
    // Restore original styles
    body.style.background = originalBodyBg;
    menuContainer.style.maxWidth = originalContainerMaxWidth;
    menuContainer.style.width = originalContainerWidth;
    menuContainer.style.padding = originalContainerPadding;
    menuContainer.style.backgroundColor = originalContainerBg;
    
    // Restore edit mode if it was enabled
    if (originalEditMode) {
        toggleEditMode();
    }
}

// Add new item to a section
function addItem(sectionId, type = 'full') {
    const section = document.getElementById(sectionId);
    const items = section.querySelectorAll('.menu-item, .menu-item-simple');
    const lastItemNumber = items.length > 0 ? 
        parseInt(items[items.length - 1].querySelector('.item-number').textContent) : 0;
    const newItemNumber = lastItemNumber + 1;

    let newItem;
    
    if (type === 'simple') {
        newItem = document.createElement('div');
        newItem.className = 'menu-item-simple';
        newItem.innerHTML = `
            <div class="simple-header">
                <span class="item-number" contenteditable="true">${newItemNumber}.</span>
                <span class="item-name" contenteditable="true">Nuevo Producto</span>
                <span class="dots-simple"></span>
                <span class="item-price" contenteditable="true">$0</span>
            </div>
            <div class="item-description-simple" contenteditable="true" placeholder="Agregar descripción (opcional)"></div>
            <button class="btn-delete no-print" onclick="deleteItem(this)">🗑️</button>
        `;
    } else {
        newItem = document.createElement('div');
        newItem.className = 'menu-item';
        newItem.innerHTML = `
            <div class="item-header">
                <span class="item-number" contenteditable="true">${newItemNumber}.</span>
                <span class="item-name" contenteditable="true">Nuevo Producto</span>
                <span class="dots"></span>
                <span class="item-price" contenteditable="true">$0</span>
            </div>
            <div class="item-description" contenteditable="true">Descripción del producto</div>
            <button class="btn-delete no-print" onclick="deleteItem(this)">🗑️</button>
        `;
    }

    section.appendChild(newItem);
    
    // Focus on the new item name
    const nameField = newItem.querySelector('.item-name');
    nameField.focus();
    
    // Select all text for easy editing
    const range = document.createRange();
    range.selectNodeContents(nameField);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
}

// Delete an item
function deleteItem(button) {
    if (confirm('¿Estás seguro de que quieres eliminar este producto?')) {
        const item = button.closest('.menu-item, .menu-item-simple');
        item.remove();
    }
}

// Save menu data to localStorage (optional feature)
function saveMenu() {
    const menuContainer = document.querySelector('.menu-container');
    localStorage.setItem('menuData', menuContainer.innerHTML);
    alert('Menú guardado localmente');
}

// Load menu data from localStorage (optional feature)
function loadMenu() {
    const savedMenu = localStorage.getItem('menuData');
    if (savedMenu) {
        const menuContainer = document.querySelector('.menu-container');
        menuContainer.innerHTML = savedMenu;
        alert('Menú cargado');
    } else {
        alert('No hay menú guardado');
    }
}

// Auto-save on changes (optional)
let saveTimeout;
document.addEventListener('input', function(e) {
    if (e.target.contentEditable === 'true') {
        clearTimeout(saveTimeout);
        saveTimeout = setTimeout(() => {
            // Auto-save to localStorage every 2 seconds after editing
            const menuContainer = document.querySelector('.menu-container');
            localStorage.setItem('menuData', menuContainer.innerHTML);
        }, 2000);
    }
});

// Load saved menu on page load (if exists)
window.addEventListener('DOMContentLoaded', function() {
    const savedMenu = localStorage.getItem('menuData');
    if (savedMenu && confirm('¿Quieres cargar el menú guardado anteriormente?')) {
        const menuContainer = document.querySelector('.menu-container');
        menuContainer.innerHTML = savedMenu;
    }
});

// Print functionality
window.addEventListener('beforeprint', function() {
    // Disable contenteditable before printing
    document.querySelectorAll('[contenteditable="true"]').forEach(el => {
        el.setAttribute('data-was-editable', 'true');
        el.removeAttribute('contenteditable');
    });
});

window.addEventListener('afterprint', function() {
    // Re-enable contenteditable after printing
    document.querySelectorAll('[data-was-editable="true"]').forEach(el => {
        el.setAttribute('contenteditable', 'true');
        el.removeAttribute('data-was-editable');
    });
});

// A4 Overflow Detection
function checkA4Overflow() {
    const menuContainer = document.querySelector('.menu-container');
    if (!menuContainer) return;
    
    // A4 dimensions in pixels at 96 DPI (aproximadamente)
    // A4 = 210mm x 297mm
    // Con márgenes de 10-12mm, área imprimible ≈ 270mm de alto
    const A4_HEIGHT_MM = 297;
    const MARGIN_MM = 22; // 10mm arriba + 12mm abajo aprox
    const PRINTABLE_HEIGHT_MM = A4_HEIGHT_MM - MARGIN_MM;
    const MM_TO_PX = 3.7795275591; // conversión aproximada a 96 DPI
    const MAX_HEIGHT_PX = PRINTABLE_HEIGHT_MM * MM_TO_PX;
    
    const containerHeight = menuContainer.offsetHeight;
    
    // Remover advertencia existente si hay
    const existingWarning = document.querySelector('.overflow-warning');
    if (existingWarning) {
        existingWarning.remove();
    }
    
    // Si excede la altura de A4, mostrar advertencia
    if (containerHeight > MAX_HEIGHT_PX) {
        const warning = document.createElement('div');
        warning.className = 'overflow-warning no-print';
        const excessMM = Math.round((containerHeight - MAX_HEIGHT_PX) / MM_TO_PX);
        warning.innerHTML = `
            <strong>⚠️ ADVERTENCIA</strong><br>
            El contenido excede el tamaño A4 por aproximadamente ${excessMM}mm.<br>
            <small>Reduce texto, descripciones o elimina productos para que quepa en una página.</small>
            <button onclick="this.parentElement.remove()">Cerrar</button>
        `;
        document.body.appendChild(warning);
    }
}

// Ejecutar verificación al cargar y cuando cambie el contenido
window.addEventListener('DOMContentLoaded', function() {
    const savedMenu = localStorage.getItem('menuData');
    if (savedMenu && confirm('¿Quieres cargar el menú guardado anteriormente?')) {
        const menuContainer = document.querySelector('.menu-container');
        menuContainer.innerHTML = savedMenu;
    }
    
    // Verificar overflow inicial
    setTimeout(checkA4Overflow, 500);
});

// Verificar overflow cuando se edita el contenido
let overflowCheckTimeout;
document.addEventListener('input', function(e) {
    if (e.target.contentEditable === 'true') {
        clearTimeout(saveTimeout);
        saveTimeout = setTimeout(() => {
            // Auto-save to localStorage every 2 seconds after editing
            const menuContainer = document.querySelector('.menu-container');
            localStorage.setItem('menuData', menuContainer.innerHTML);
        }, 2000);
        
        // Check overflow
        clearTimeout(overflowCheckTimeout);
        overflowCheckTimeout = setTimeout(checkA4Overflow, 1000);
    }
});

// Verificar overflow cuando se agrega/elimina un item
const originalAddItem = window.addItem;
window.addItem = function(...args) {
    originalAddItem.apply(this, args);
    setTimeout(checkA4Overflow, 100);
};

const originalDeleteItem = window.deleteItem;
window.deleteItem = function(...args) {
    originalDeleteItem.apply(this, args);
    setTimeout(checkA4Overflow, 100);
};
