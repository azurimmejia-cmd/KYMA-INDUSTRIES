// URL de tu API en Google Apps Script
const scriptURL = 'https://script.google.com/macros/s/AKfycbwI-duhc8n6wAQNXW6g5Yneim91ZdVLLJtq2hR04vCm_zaOeRpxBHkVme0mfavM2-yQ/exec';

const form = document.getElementById('registrationForm');
const submitBtn = document.getElementById('submitBtn');
const loader = document.getElementById('loader');
const successMsg = document.getElementById('success-message');
const errorMsg = document.getElementById('error-message');
const retryBtn = document.getElementById('retryBtn');

// 1. FILTRO DE SEGURIDAD: Función para revisar si quedaron datos pendientes
function checkPendingLeads() {
    const pendingData = localStorage.getItem('kyma_pending_lead');
    if (pendingData) {
        console.log("Enviando lead rescatado de la memoria...");
        fetch(scriptURL, {
            method: 'POST',
            mode: 'no-cors',
            headers: { 'Content-Type': 'application/json' },
            body: pendingData
        }).then(() => {
            localStorage.removeItem('kyma_pending_lead'); 
            console.log("Lead rescatado enviado con éxito.");
        }).catch(err => console.log("Fallo al enviar lead rescatado, se intentará de nuevo."));
    }
}

// Ejecutar revisión silenciosa
checkPendingLeads();

// 2. Función principal de envío
function sendData(e) {
    if(e) e.preventDefault();

    let rawWhatsapp = document.getElementById('whatsapp').value;
    let cleanWhatsapp = rawWhatsapp.replace(/\D/g, '');

    if (cleanWhatsapp.length < 10) {
        alert('Por favor, ingresa un número de WhatsApp válido (mínimo 10 dígitos).');
        return;
    }

    submitBtn.style.display = 'none';
    errorMsg.style.display = 'none';
    loader.style.display = 'flex'; 

    const ahora = new Date();
    const fechaActual = ahora.toLocaleDateString('es-MX'); 
    const horaActual = ahora.toLocaleTimeString('es-MX'); 

    const formData = {
        name: document.getElementById('name').value,
        company: document.getElementById('company').value,
        whatsapp: cleanWhatsapp,
        fecha: fechaActual, 
        hora: horaActual    
    };

    const jsonData = JSON.stringify(formData);
    localStorage.setItem('kyma_pending_lead', jsonData);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);

    fetch(scriptURL, {
        method: 'POST',
        mode: 'no-cors',
        cache: 'no-cache',
        headers: { 'Content-Type': 'application/json' },
        body: jsonData,
        signal: controller.signal
    })
    .then(() => {
        clearTimeout(timeoutId); 
        localStorage.removeItem('kyma_pending_lead'); 
        
        loader.style.display = 'none';
        successMsg.style.display = 'flex';
        form.reset();

        setTimeout(() => {
            const mensaje = `Hola ${formData.name}, gracias por registrarte. Aquí está el catálogo técnico de KYMA.`;
            const waLink = `https://wa.me/52${formData.whatsapp}?text=${encodeURIComponent(mensaje)}`;
            window.location.href = waLink; 
        }, 3000);
    })
    .catch(error => {
        clearTimeout(timeoutId);
        console.error('Fallo de conexión:', error.message);
        
        loader.style.display = 'none';
        errorMsg.style.display = 'flex'; 
    });
}

form.addEventListener('submit', sendData);

retryBtn.addEventListener('click', () => {
    errorMsg.style.display = 'none';
    sendData(); 
});