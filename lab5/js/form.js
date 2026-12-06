class ConsultationRequest {
    constructor(name, email, agreement) {
        this.name = name;
        this.email = email;
        this.agreement = agreement;
    }

    print() {
        console.log(
            `Заявка на консультацию\nИмя: ${this.name}\nПочта: ${this.email}`
        );
    }
}

const form = document.getElementById('request-form');
const nameInput = document.getElementById('request-name');
const emailInput = document.getElementById('request-email');
const agreementInput = document.getElementById('request-agreement');
const statusMessage = document.getElementById('request-status');
const submitButton = form.querySelector('button');

function validateField(field) {
    let message = '';
    if (field === nameInput && !nameInput.value.trim()) {
        message = 'Укажите имя.';
    } else if (field === emailInput && !emailInput.validity.valid) {
        message = 'Введите почту в формате name@example.com.';
    } else if (field === agreementInput && !agreementInput.checked) {
        message = 'Подтвердите согласие на обработку данных.';
    }
    statusMessage.textContent = message;
    statusMessage.classList.toggle('request-form__status_error', message !== '');
    return message === '';
}

form.addEventListener('input', function (event) {
    validateField(event.target);
});

form.addEventListener('submit', async function (event) {
    event.preventDefault();
    for (const field of [nameInput, emailInput, agreementInput]) {
        if (!validateField(field)) {
            field.focus();
            return;
        }
    }

    const request = new ConsultationRequest(
        nameInput.value.trim(), emailInput.value.trim(), agreementInput.checked
    );
    submitButton.disabled = true;
    statusMessage.textContent = 'Отправляем заявку…';

    try {
        const response = await fetch('http://localhost:8000/requests', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(request)
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);

        request.print();
        form.reset();
        statusMessage.textContent = 'Спасибо за заявку!';
        statusMessage.classList.remove('request-form__status_error');
    } catch (error) {
        statusMessage.textContent = 'Не удалось отправить заявку. Попробуйте ещё раз.';
        statusMessage.classList.add('request-form__status_error');
        console.error('Ошибка отправки:', error);
    } finally {
        submitButton.disabled = false;
    }
});
