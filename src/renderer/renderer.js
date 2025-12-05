// --- renderer.js (повністю оновлений) ---

const tablesDiv = document.getElementById("tables");
const newTableNameInput = document.getElementById("newTableName");
const fieldsContainer = document.getElementById("fieldsContainer");
const addFieldBtn = document.getElementById("addFieldBtn");
const createDynamicTableBtn = document.getElementById("createDynamicTableBtn");

const recordForm = document.getElementById("recordForm");
const recordsDiv = document.getElementById("records");
const currentTableTitle = document.getElementById("currentTableTitle");

const filterSection = document.getElementById("filterSection");
const filterFieldNameInput = document.getElementById("filterFieldName");
const filterOperatorInput = document.getElementById("filterOperator");
const filterValueInput = document.getElementById("filterValue");

const sortSection = document.getElementById("sortSection");
const sortFieldNameInput = document.getElementById("sortFieldName");
const sortDirectionSelect = document.getElementById("sortDirection");

let currentTable = null;
let currentTableSchema = [];

/* ============================================================
   ТАБЛИЦІ
============================================================ */
async function refreshTables() {
    const tables = await window.api.listTables();
    tablesDiv.innerHTML = "";
    tables.forEach(name => {
        const div = document.createElement("div");
        div.textContent = name;
        div.className = "table-item";
        div.onclick = () => selectTable(name);
        tablesDiv.appendChild(div);
    });
}

async function selectTable(name) {
    currentTable = name;
    currentTableTitle.textContent = `Таблиця: ${name}`;

    currentTableSchema = await window.api.getTableSchema(name);
    renderRecordForm();

    recordForm.style.display = "block";
    filterSection.style.display = "block";
    sortSection.style.display = "block";

    await loadRecords();
}

/* ============================================================
   ФОРМА ДОДАВАННЯ ЗАПИСУ
============================================================ */
function renderRecordForm() {
    recordForm.innerHTML = "<h4>Додати запис</h4>";

    currentTableSchema.forEach(f => {
        const div = document.createElement("div");
        div.className = "form-group";

        if (f.type === "enum") {
            const select = document.createElement("select");
            select.id = `field_${f.name}`;
            f.enumValues.forEach(v => {
                const opt = document.createElement("option");
                opt.value = v;
                opt.textContent = v;
                select.appendChild(opt);
            });
            div.appendChild(select);
        } else {
            div.innerHTML = `<input id="field_${f.name}" placeholder="${f.name} (${f.type})" />`;
        }

        recordForm.appendChild(div);
    });

    const btn = document.createElement("button");
    btn.textContent = "Додати";
    btn.onclick = addRecord;
    recordForm.appendChild(btn);

    // Fix focus issue
    setTimeout(() => {
        document.querySelectorAll("input, select").forEach(el => el.blur());
    }, 30);
}

async function addRecord() {
    if (!currentTable) return;

    const data = {};
    currentTableSchema.forEach(f => {
        const el = document.getElementById(`field_${f.name}`);
        let val = el.value;

        if (f.type === "integer" || f.type === "real") val = Number(val);
        data[f.name] = val;
    });

    const result = await window.api.addRecord(currentTable, data);
    if (result.error) alert(result.error);

    await loadRecords();
}

/* ============================================================
   РЕНДЕР ТАБЛИЦІ
============================================================ */
async function loadRecords() {
    const rec = await window.api.getRecords(currentTable);
    renderRecords(rec);
}

function renderRecords(records) {
    if (!records || records.length === 0) {
        recordsDiv.innerHTML = "<p>Записів немає.</p>";
        return;
    }

    const keys = Object.keys(records[0].data);
    let html = "<table><thead><tr><th>ID</th>";

    keys.forEach(k => html += `<th>${k}</th>`);
    html += "</tr></thead><tbody>";

    records.forEach(r => {
        html += "<tr>";
        html += `<td>${r.id}</td>`;
        keys.forEach(k => html += `<td>${r.data[k]}</td>`);
        html += "</tr>";
    });

    html += "</tbody></table>";
    recordsDiv.innerHTML = html;
}

/* ============================================================
   СОРТУВАННЯ
============================================================ */
document.getElementById("sortBtn").onclick = async () => {
    const field = sortFieldNameInput.value.trim();
    if (!field) return alert("Вкажіть поле");

    const asc = sortDirectionSelect.value === "asc";
    await window.api.sortTable(currentTable, field, asc);

    loadRecords();
};

/* ============================================================
   ФІЛЬТРАЦІЯ
============================================================ */
document.getElementById("filterBtn").onclick = async () => {
    const field = filterFieldNameInput.value.trim();
    if (!field) return alert("Поле необхідне");

    const op = filterOperatorInput.value.trim() || "=";
    const val = filterValueInput.value;
    const res = await window.api.filterTable(currentTable, field, op, val);

    renderRecords(res);
};

document.getElementById("resetFilterBtn").onclick = () => loadRecords();

/* ============================================================
   SAVE / LOAD
============================================================ */
document.getElementById("saveDbBtn").onclick = async () => {
    const r = await window.api.saveDatabase();
    if (r.success) alert("Збережено у файл: " + r.file);
};

document.getElementById("loadDbBtn").onclick = async () => {
    const r = await window.api.loadDatabase();
    if (r.success) {
        alert("Базу завантажено");
        refreshTables();
    }
};

/* ============================================================
   СТВОРЕННЯ ПОЛЯ ТАБЛИЦІ
============================================================ */
addFieldBtn.onclick = () => {
    const div = document.createElement("div");
    div.className = "field-row";

    div.innerHTML = `
        <input placeholder="Назва поля" class="field-name"/>

        <select class="field-type">
            <option value="integer">Integer</option>
            <option value="real">Real</option>
            <option value="string">String</option>
            <option value="char">Char</option>
            <option value="email">Email</option>
            <option value="enum">Enum</option>
        </select>

        <input placeholder="Max length" class="field-maxlen" style="display:none;" />
        <input placeholder="Enum значення (через кому)" class="field-enum" style="display:none;" />

        <label><input type="checkbox" class="field-required"/> Обов'язкове</label>
    `;

    const typeSel = div.querySelector(".field-type");
    const maxLen = div.querySelector(".field-maxlen");
    const enumBox = div.querySelector(".field-enum");

    typeSel.onchange = () => {
        const t = typeSel.value;
        maxLen.style.display = t === "string" ? "inline-block" : "none";
        enumBox.style.display = t === "enum" ? "inline-block" : "none";
    };

    fieldsContainer.appendChild(div);
};

/* ============================================================
   СТВОРИТИ ТАБЛИЦЮ
============================================================ */
createDynamicTableBtn.onclick = async () => {
    const name = newTableNameInput.value.trim();
    if (!name) return alert("Назва таблиці обов'язкова.");

    const rows = fieldsContainer.querySelectorAll(".field-row");
    if (rows.length === 0) return alert("Має бути хоча б одне поле.");

    const fields = [];
    for (const row of rows) {
        const n = row.querySelector(".field-name").value.trim();
        const t = row.querySelector(".field-type").value;
        const req = row.querySelector(".field-required").checked;

        if (!n) return alert("Кожне поле повинно мати назву.");

        let fld = { name: n, type: t, isRequired: req };

        const maxLen = row.querySelector(".field-maxlen").value.trim();
        const enums = row.querySelector(".field-enum").value.trim();

        if (t === "string" && maxLen) fld.maxLength = Number(maxLen);
        if (t === "enum") {
            if (!enums) return alert("Enum поле повинно мати значення.");
            fld.enumValues = enums.split(",").map(e => e.trim());
        }

        fields.push(fld);
    }

    const res = await window.api.createTable(name, fields);
    if (!res.success) return alert(res.error);

    alert("Таблицю створено");
    fieldsContainer.innerHTML = "";
    newTableNameInput.value = "";

    refreshTables();
};

refreshTables();
