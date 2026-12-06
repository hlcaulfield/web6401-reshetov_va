const tableBody = document.getElementById('comparison-body');
const tableStatus = document.getElementById('comparison-status');
const refreshDelay = 5 * 60 * 1000;

function renderCars(cars) {
    const rows = document.createDocumentFragment();

    for (const car of cars) {
        const row = document.createElement('tr');
        const typeCell = document.createElement('td');
        typeCell.className = 'comparison__cell';

        const title = document.createElement('strong');
        title.className = 'accent';
        title.textContent = car.type;
        const category = document.createElement('span');
        category.className = 'comparison__note';
        category.textContent = car.category;
        typeCell.append(title, category);
        row.append(typeCell);

        const values = [car.priority, car.practicality, car.character];
        const modifiers = ['', ' comparison__cell_center', ' comparison__cell_right'];

        for (let i = 0; i < values.length; i++) {
            const cell = document.createElement('td');
            cell.className = 'comparison__cell' + modifiers[i];
            cell.textContent = values[i];
            row.append(cell);
        }

        rows.append(row);
    }

    tableBody.replaceChildren(rows);
}

async function loadCars() {
    tableStatus.textContent = 'Загружаем данные…';
    tableStatus.classList.remove('comparison__status_error');

    try {
        const response = await fetch('http://localhost:8000/cars');
        if (!response.ok) throw new Error(`HTTP ${response.status}`);

        const result = await response.json();
        const properties = ['type', 'category', 'priority', 'practicality', 'character'];
        if (!result || !Array.isArray(result.data) || !result.data.every(
            car => car && properties.every(key => typeof car[key] === 'string')
        )) {
            throw new Error('Неверный формат данных');
        }

        renderCars(result.data);
        tableStatus.textContent = result.data.length
            ? 'Данные обновлены. Автообновление раз в 5 минут.'
            : 'Данных для сравнения пока нет.';
    } catch (error) {
        tableStatus.textContent = 'Не удалось загрузить данные. Повторная попытка через 5 минут.';
        tableStatus.classList.add('comparison__status_error');
        console.error('Ошибка загрузки:', error);
    } finally {
        setTimeout(loadCars, refreshDelay);
    }
}

loadCars();
