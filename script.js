const app = document.getElementById('app');
const addButton = document.getElementById('addText');

// state - єдине джерело данних

let blocks = []

function save() {
    localStorage.setItem('page', JSON.stringify(blocks))
} 

function load() {
    const data = localStorage.getItem('page');
    blocks = data ? JSON.parse(data) : []; // Если data: не null,не undefined,не пустая строка -значит данные есть и превращает строку обратно в обьект. Если данных нет — создаём пустой массив, чтобы: не было ошибок и код дальше мог работать. "blocks = заменяем старый массив blocks новым."  
} 

// action - бізнес логіка

function addBlock(type = 'text') {
    blocks.push({
        id: Date.now(), //унікальне число, яке можна використовувати як ідентифікатор блоку.
        type,
        content: '',
    }); // Кожен блок — це об’єкт, який описує один блок контенту.
    update() // Вона оновлює інтерфейс користувача після зміни масиву blocks.Наприклад, малює блоки на сторінці або зберігає їх у localStorage.
} // type допомагає розрізняти блоки. Якщо викликаємо: addBlock() Ми нічого не передали в type.Тоді JS використовує значення за замовчуванням 'text'.Усередині функції type === 'text'.Якщо викликаємо:addBlock('image')-Ми передали 'image'.Тоді type === 'image'




function deleteBlock(id) {
    blocks = blocks.filter(b => b.id !== id);
    update()
} // b — це один блок з масиву blocks.filter бере кожен блок по черзі.filter працює ТАК:якщо true → елемент залишається, аякщо false → елемент викидається.А !== каже: залишай ВСІ блоки,ЯКІ НЕ МАЮТЬ цього id”


function updateBlock(id, content) {
    const b = blocks.find(b => b.id === id);
    if (b) b.content = content; // Ми перевіряємо, що блок реально знайшли (b не undefined).Потім поклали текст всередину коробки.Ми не додаємо нові блоки, ми змінюємо тільки текст в існуючому блокові.if (b)означає:“Якщо ми щось знайшли (b не undefined) — робимо далі,якщо b не існує (undefined) — нічого не робимо, не буде помилки.” Перевіряємо, що блок існує (if (b)).Змінюємо його текст (b.content = content).Якщо блок знайдено — зміни його текст. Ми хочемо змінити об’єкт на місці, а не створювати новий масив тому find.
    save() // зберігаємо зміни
}


function moveBlock(fromId, toId) {
    const fromIndex = blocks.findIndex(b => b.id === fromId);
    const toIndex = blocks.findIndex(b => b.id === toId);
    const moved = blocks.splice(fromIndex, 1)[0]; // витягли блок із масиву та зберегли його в змінну.[0] → ми беремо перший елемент масиву, тобто наш блок, який ми видалили.[0] потрібен, бо splice повертає масив видалених елементів, а нам потрібен сам блок. splice завжди повертає масив видалених елементів.Нам потрібен тільки сам об’єкт блоку, а не масив.[0] витягує перший елемент цього масиву.
    blocks.splice(toIndex, 0, moved); //start → вставляємо на початок масиву.0 → нічого не видаляємо.moved → вставляємо наш блок
    update()
} //Знаходимо індекс блока, який переміщаємо.Знаходимо індекс блока, перед яким вставляємо.Витягуємо блок із масиву (splice(fromIndex, 1)).Вставляємо його на нове місце (splice(toIndex, 0, moved)).Оновлюємо сторінку (update()).Ця функція змінює порядок блоків у blocks, не створюючи новий масив.


// render - тільки UR

function render() {
    app.innerHTML = '';
    blocks.forEach(block => app.append(renderBlock(block)))
} // renderBlock(block) → створює DOM-елемент для блоку.app.append(...) → вставляє його в контейнер app, тобто на сторінку.Повторюється для кожного блоку, щоб відобразити всі блоки масиву.Це ключова частина функції render, бо саме вона малює блоки на сторінці. append — це метод DOM-елементів (як app), який додає новий елемент всередину цього елемента.“Встав мені всередину цього контейнера ще один елемент”. Мета функції render:Основна мета: намалювати всі блоки на сторінці (app — це контейнер для блоків).Викликається після будь-яких змін у масиві blocks:додавання блоку (addBlock),видалення блоку (deleteBlock),переміщення блоків (moveBlock),редагування блоку (updateBlock).Іншими словами, це “оновлення DOM відповідно до стану масиву blocks”.


function renderBlock(block) {
    const el = document.createElement('div');
    el.className = 'block';
    el.draggable = true; //вмикає можливість перетягувати HTML ел. Без цього drag не працює


    const textarea = document.createElement('textarea');
    textarea.className = 'my-textarea'
    textarea.value = block.content; // value — це властивість textarea, яка зберігає текст всередині поля.Беремо текст із об’єкта block.Записуємо цей текст у textarea. textarea показує цей текст користувачу.blocks — це база даних,textarea — це поле на екрані.Означає:"Візьми текст із бази і покажи його користувачу".textarea.value = block.content - встівляє початкові дані в поле

    textarea.oninput = (e) => {
        updateBlock(block.id, e.target.value)
    } //oninput — це подія (event).Вона спрацьовує КОЖЕН раз, коли користувач змінює текст у textarea. Коли користувач змінює текст. updateBlock(block.id, новий текст) - оновлюэться дані блока. textarea.oninput - слідкує за змінами тексту. updateBlock() - оновлює дані після введення. e.target.value - ми беремо текст із елемента, де спрацювала подія

    const del = document.createElement('button');
    del.textContent = '❌';
    del.className = 'delBtn';
    del.onclick = () => deleteBlock(block.id);

    el.ondragstart = () => { //коли користувач починає тягнути блок
        el.dataset.dragging = block.id; // записуємо у HTML атрибут: data-dragging='id'.Таким способом запамятвуємо який блок зараз тягнуть
    }

    el.ondragover = (e) => e.preventDefault(); //дозволяємо drop.За замовчуванням браузер забороняэ drop.Тому потрібно preventDefault()
    el.ondrop = () => { //коли блок відпускають.
        const fromId = +document.querySelector('[data-dragging]').dataset.dragging;
        moveBlock(fromId, block.id)
    } //знаходимо блок  який тягнули document.querySelector('[data-dragging]').Шукаэмо елемент з атрибутом data-dragging. Отримуэмо його id (берем значення атрибута)- dataset.dragging. Викликаємо переміщення moveBlock(fromId, block.id).Тобто перемісти блок From - To.

    el.append(textarea, del); //Метод append() додає дочірні елементи всередину іншого елемента. parent.append(child1, child2, ...)

    return el

    } 

// helper 

function update() {
    save();
    render()
}

// block init

addButton.onclick = () => addBlock();
load();
render()







