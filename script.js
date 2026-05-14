const scriptURL = 'https://script.google.com/macros/s/AKfycbwI-duhc8n6wAQNXW6g5Yneim91ZdVLLJtq2hR04vCm_zaOeRpxBHkVme0mfavM2-yQ/exec';

const form = document.getElementById('registrationForm');
const submitBtn = document.getElementById('submitBtn');
const loader = document.getElementById('loader');
const successMsg = document.getElementById('success-message');

form.addEventListener('submit', e => {
    e.preventDefault();
    
    submitBtn.disabled = true;
    loader.style.display = 'flex';

    const formData = {
        name: document.getElementById('name').value,
        company: document.getElementById('company').value,
        whatsapp: document.getElementById('whatsapp').value,
        fecha: new Date().toLocaleDateString('es-MX'),
        hora: new Date().toLocaleTimeString('es-MX')
    };

    fetch(scriptURL, {
        method: 'POST',
        mode: 'no-cors',
        body: JSON.stringify(formData)
    })
    .then(() => {
        loader.style.display = 'none';
        successMsg.style.display = 'flex';
        form.reset();
    })
    .catch(error => {
        console.error('Error!', error.message);
        alert('Error de conexión. Intenta de nuevo.');
        loader.style.display = 'none';
        submitBtn.disabled = false;
    });
});