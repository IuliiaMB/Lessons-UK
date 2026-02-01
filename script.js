const app = document.getElementById('app');
const addButton = document.getElementById('addText');

// state - єдине джерело данних

let blocks = []

function save() {
    localStorage.setItem(page, JSON.stringify(blocks))
} 

save()