const BASE_URL = 'https://lab20-59044-default-rtdb.firebaseio.com';

const list = document.getElementById('todo-list');
const itemCountSpan = document.getElementById('item-count');
const uncheckedCountSpan = document.getElementById('unchecked-count');
const statusContainer = document.getElementById('status-container');

let todos = [];

// Завдання 6. Умовний рендеринг стану завантаження та помилок
function setStatus({ loading = false, error = '' } = {}) {
  if (loading) {
    statusContainer.innerHTML = `
      <div class="alert alert-info d-flex align-items-center" role="alert">
        <div class="spinner-border spinner-border-sm me-2" role="status"></div>
        <span>Синхронізація з базою даних Firebase...</span>
      </div>
    `;
    return;
  }

  if (error) {
    statusContainer.innerHTML = `
      <div class="alert alert-danger" role="alert">
        Помилка: ${error}
      </div>
    `;
    return;
  }

  statusContainer.innerHTML = '';
}

// Завдання 3. Отримання даних з БД (GET)
function fetchTodos() {
  setStatus({ loading: true });

  fetch(`${BASE_URL}/todos.json`)
    .then((response) => {
      if (!response.ok) {
        throw new Error(`Помилка HTTP: ${response.status}`);
      }
      return response.json();
    })
    .then((data) => {
      if (!data) {
        todos = [];
      } else {
        todos = Object.entries(data).map(([id, item]) => ({
          id,
          text: item.text,
          checked: Boolean(item.checked)
        }));
      }
      setStatus();
      render(todos);
      updateCounter();
    })
    .catch((err) => {
      console.error('Помилка завантаження з БД:', err);
      setStatus({ error: err.message });
    });
}

// Завдання 2. Додавання нової справи в БД (POST)
function addTodo(todoData) {
  setStatus({ loading: true });

  const options = {
    method: 'POST',
    body: JSON.stringify(todoData),
    headers: {
      'Content-Type': 'application/json; charset=UTF-8'
    }
  };

  return fetch(`${BASE_URL}/todos.json`, options)
    .then((response) => {
      if (!response.ok) {
        throw new Error(`Помилка додавання: ${response.status}`);
      }
      return response.json();
    })
    .then((result) => {
      console.log('Відповідь Firebase при POST:', result);
      const createdTodo = {
        id: result.name,
        ...todoData
      };
      todos.push(createdTodo);
      setStatus();
      render(todos);
      updateCounter();
    })
    .catch((err) => {
      console.error('Помилка збереження в БД:', err);
      setStatus({ error: err.message });
    });
}

function newTodo() {
  const text = prompt('Введіть нове завдання:');
  if (!text || !text.trim()) return;

  const todoPayload = {
    text: text.trim(),
    checked: false
  };

  addTodo(todoPayload);
}

// Завдання 4. Видалення справи з БД (DELETE)
function deleteTodo(id) {
  setStatus({ loading: true });

  fetch(`${BASE_URL}/todos/${id}.json`, {
    method: 'DELETE'
  })
    .then((response) => {
      if (!response.ok) {
        throw new Error(`Помилка видалення: ${response.status}`);
      }
      todos = todos.filter((todo) => todo.id !== id);
      setStatus();
      render(todos);
      updateCounter();
    })
    .catch((err) => {
      console.error('Помилка видалення з БД:', err);
      setStatus({ error: err.message });
    });
}

// Завдання 5. Оновлення стану справи в БД (PATCH)
function checkTodo(id) {
  const targetTodo = todos.find((todo) => todo.id === id);
  if (!targetTodo) return;

  const updatedChecked = !targetTodo.checked;
  setStatus({ loading: true });

  const options = {
    method: 'PATCH',
    body: JSON.stringify({ checked: updatedChecked }),
    headers: {
      'Content-Type': 'application/json; charset=UTF-8'
    }
  };

  fetch(`${BASE_URL}/todos/${id}.json`, options)
    .then((response) => {
      if (!response.ok) {
        throw new Error(`Помилка оновлення: ${response.status}`);
      }
      return response.json();
    })
    .then(() => {
      todos = todos.map((todo) =>
        todo.id === id ? { ...todo, checked: updatedChecked } : todo
      );
      setStatus();
      render(todos);
      updateCounter();
    })
    .catch((err) => {
      console.error('Помилка оновлення в БД:', err);
      setStatus({ error: err.message });
      render(todos);
    });
}

function renderTodo(todo) {
  const checkedAttr = todo.checked ? 'checked' : '';
  const textClass = todo.checked ? 'text-success text-decoration-line-through' : '';

  return `
    <li class="list-group-item">
      <input type="checkbox" class="form-check-input me-2" id="${todo.id}" ${checkedAttr} onchange="checkTodo('${todo.id}')" />
      <label for="${todo.id}"><span class="${textClass}">${todo.text}</span></label>
      <button class="btn btn-danger btn-sm float-end" onclick="deleteTodo('${todo.id}')">delete</button>
    </li>
  `;
}

function render(todosArray) {
  const markup = todosArray.map((todo) => renderTodo(todo)).join('');
  list.innerHTML = markup;
}

function updateCounter() {
  itemCountSpan.textContent = todos.length;
  const uncheckedCount = todos.filter((todo) => !todo.checked).length;
  uncheckedCountSpan.textContent = uncheckedCount;
}

document.addEventListener('DOMContentLoaded', () => {
  fetchTodos();
});