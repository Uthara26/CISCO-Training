const loginView = document.querySelector('#login-view');
const appView = document.querySelector('#app-view');
const loginForm = document.querySelector('#login-form');
const loginError = document.querySelector('#login-error');
const loginButton = document.querySelector('#login-button');
const employeeDialog = document.querySelector('#employee-dialog');
const employeeForm = document.querySelector('#employee-form');
const formError = document.querySelector('#employee-form-error');
const employeeRows = document.querySelector('#employee-rows');
const emptyState = document.querySelector('#empty-state');
const searchInput = document.querySelector('#search-input');
const departmentFilter = document.querySelector('#department-filter');
const statusFilter = document.querySelector('#status-filter');
const toast = document.querySelector('#toast');

let credentials = null;
let signedInUsername = '';
let employees = [];
let editingEmployeeId = null;
let toastTimer;

function encodeBasicCredentials(username, password) {
  const encoded = new TextEncoder().encode(`${username}:${password}`);
  let binary = '';
  encoded.forEach((byte) => { binary += String.fromCharCode(byte); });
  return `Basic ${btoa(binary)}`;
}

async function request(path, options = {}) {
  const headers = new Headers(options.headers || {});
  headers.set('Accept', 'application/json');
  headers.set('Authorization', encodeBasicCredentials(credentials.username, credentials.password));
  if (options.body) headers.set('Content-Type', 'application/json');

  const response = await fetch(path, { ...options, headers });
  if (response.status === 204) return null;
  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    const detail = typeof result.detail === 'string' ? result.detail : 'Request could not be completed.';
    throw new Error(response.status === 503
      ? 'The MySQL database is unavailable. Check that the server is running and .env is configured.'
      : detail);
  }
  return result;
}

function showLoginError(message) {
  loginError.textContent = message;
  loginError.hidden = !message;
}

function showApp() {
  loginView.hidden = true;
  appView.hidden = false;
  document.querySelector('#signed-in-user').textContent = signedInUsername;
}

function showLogin() {
  credentials = null;
  signedInUsername = '';
  employees = [];
  appView.hidden = true;
  loginView.hidden = false;
  loginForm.reset();
  showLoginError('');
  loginForm.elements.username.focus();
}

function showToast(message, isError = false) {
  window.clearTimeout(toastTimer);
  toast.textContent = message;
  toast.classList.toggle('error', isError);
  toast.classList.add('visible');
  toastTimer = window.setTimeout(() => toast.classList.remove('visible'), 2800);
}

function setLoginLoading(isLoading) {
  loginButton.disabled = isLoading;
  loginButton.querySelector('span:first-child').textContent = isLoading ? 'Verifying…' : 'Sign in';
}

loginForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const formData = new FormData(loginForm);
  const username = String(formData.get('username')).trim();
  const password = String(formData.get('password'));
  showLoginError('');
  setLoginLoading(true);
  credentials = { username, password };

  try {
    employees = await request('/employees');
    signedInUsername = username;
    showApp();
    renderEmployees();
  } catch (error) {
    credentials = null;
    showLoginError(error.message === 'Invalid credentials'
      ? 'Username or password is incorrect.'
      : error.message);
  } finally {
    setLoginLoading(false);
  }
});

document.querySelector('#logout-button').addEventListener('click', showLogin);
document.querySelector('#new-employee-button').addEventListener('click', () => openEmployeeDialog());
document.querySelector('#close-dialog').addEventListener('click', () => employeeDialog.close());
document.querySelector('#cancel-dialog').addEventListener('click', () => employeeDialog.close());
searchInput.addEventListener('input', renderEmployees);
departmentFilter.addEventListener('change', renderEmployees);
statusFilter.addEventListener('change', renderEmployees);

function openEmployeeDialog(employee = null) {
  editingEmployeeId = employee ? employee.id : null;
  formError.hidden = true;
  formError.textContent = '';
  employeeForm.reset();
  document.querySelector('#dialog-title').textContent = employee ? 'Edit employee' : 'Add employee';
  document.querySelector('#save-employee').textContent = employee ? 'Save changes' : 'Save employee';
  if (employee) {
    for (const [field, value] of Object.entries(employee)) {
      if (employeeForm.elements[field]) employeeForm.elements[field].value = value ?? '';
    }
  } else {
    employeeForm.elements.status.value = 'active';
  }
  employeeDialog.showModal();
}

employeeForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const payload = Object.fromEntries(new FormData(employeeForm).entries());
  const saveButton = document.querySelector('#save-employee');
  saveButton.disabled = true;
  formError.hidden = true;
  try {
    await request(editingEmployeeId ? `/employees/${editingEmployeeId}` : '/employees', {
      method: editingEmployeeId ? 'PUT' : 'POST',
      body: JSON.stringify(payload),
    });
    employeeDialog.close();
    await loadEmployees();
    showToast(editingEmployeeId ? 'Employee updated.' : 'Employee added.');
  } catch (error) {
    formError.textContent = error.message;
    formError.hidden = false;
  } finally {
    saveButton.disabled = false;
  }
});

async function removeEmployee(employee) {
  const name = `${employee.first_name} ${employee.last_name}`;
  if (!window.confirm(`Remove ${name} from the directory?`)) return;
  try {
    await request(`/employees/${employee.id}`, { method: 'DELETE' });
    await loadEmployees();
    showToast(`${name} removed.`);
  } catch (error) {
    showToast(error.message, true);
  }
}

async function loadEmployees() {
  const errorBox = document.querySelector('#directory-error');
  errorBox.hidden = true;
  try {
    employees = await request('/employees');
    renderEmployees();
  } catch (error) {
    errorBox.textContent = error.message;
    errorBox.hidden = false;
  }
}

function renderDepartmentOptions() {
  const selected = departmentFilter.value;
  const departments = [...new Set(employees.map((employee) => employee.department))]
    .sort((left, right) => left.localeCompare(right));
  departmentFilter.replaceChildren(new Option('All departments', ''));
  departments.forEach((department) => departmentFilter.add(new Option(department, department)));
  if (departments.includes(selected)) departmentFilter.value = selected;
}

function getVisibleEmployees() {
  const query = searchInput.value.trim().toLocaleLowerCase();
  const department = departmentFilter.value;
  const status = statusFilter.value;
  return employees.filter((employee) => {
    const searchable = [employee.first_name, employee.last_name, employee.email, employee.job_title, employee.department]
      .join(' ').toLocaleLowerCase();
    return (!query || searchable.includes(query))
      && (!department || employee.department === department)
      && (!status || employee.status === status);
  });
}

function initialsFor(employee) {
  return `${employee.first_name.charAt(0)}${employee.last_name.charAt(0)}`.toLocaleUpperCase();
}

function formatDate(value) {
  const parsed = new Date(`${value}T00:00:00`);
  return new Intl.DateTimeFormat(undefined, { year: 'numeric', month: 'short', day: 'numeric' }).format(parsed);
}

function createCell(className = '') {
  const cell = document.createElement('td');
  if (className) cell.className = className;
  return cell;
}

function renderEmployeeRow(employee) {
  const row = document.createElement('tr');
  const identityCell = createCell();
  const identity = document.createElement('div');
  identity.className = 'employee-cell';
  const avatar = document.createElement('span');
  avatar.className = 'avatar';
  avatar.textContent = initialsFor(employee);
  const text = document.createElement('div');
  const name = document.createElement('div');
  name.className = 'employee-name';
  name.textContent = `${employee.first_name} ${employee.last_name}`;
  const email = document.createElement('div');
  email.className = 'employee-email';
  email.textContent = employee.email;
  text.append(name, email);
  identity.append(avatar, text);
  identityCell.append(identity);

  const departmentCell = createCell();
  departmentCell.textContent = employee.department;
  const titleCell = createCell();
  titleCell.textContent = employee.job_title;
  const dateCell = createCell();
  dateCell.textContent = formatDate(employee.hire_date);
  const statusCell = createCell();
  const statusPill = document.createElement('span');
  statusPill.className = `status-pill${employee.status === 'inactive' ? ' inactive' : ''}`;
  statusPill.textContent = employee.status;
  statusCell.append(statusPill);

  const actionsCell = createCell();
  const actions = document.createElement('div');
  actions.className = 'row-actions';
  const editButton = document.createElement('button');
  editButton.className = 'row-action';
  editButton.type = 'button';
  editButton.textContent = 'Edit';
  editButton.setAttribute('aria-label', `Edit ${employee.first_name} ${employee.last_name}`);
  editButton.addEventListener('click', () => openEmployeeDialog(employee));
  const deleteButton = document.createElement('button');
  deleteButton.className = 'row-action delete';
  deleteButton.type = 'button';
  deleteButton.textContent = 'Remove';
  deleteButton.setAttribute('aria-label', `Remove ${employee.first_name} ${employee.last_name}`);
  deleteButton.addEventListener('click', () => removeEmployee(employee));
  actions.append(editButton, deleteButton);
  actionsCell.append(actions);

  row.append(identityCell, departmentCell, titleCell, dateCell, statusCell, actionsCell);
  return row;
}

function renderEmployees() {
  renderDepartmentOptions();
  const visibleEmployees = getVisibleEmployees();
  employeeRows.replaceChildren(...visibleEmployees.map(renderEmployeeRow));
  emptyState.hidden = visibleEmployees.length > 0;
  document.querySelector('#visible-count').textContent = `${visibleEmployees.length} ${visibleEmployees.length === 1 ? 'record' : 'records'}`;
  document.querySelector('#total-count').textContent = String(employees.length);
  document.querySelector('#active-count').textContent = String(employees.filter((employee) => employee.status === 'active').length);
  document.querySelector('#department-count').textContent = String(new Set(employees.map((employee) => employee.department)).size);
}
