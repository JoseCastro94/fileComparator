let mapPROD = new Map();
let mapDEV = new Map();

const prodInput = document.getElementById('prodFolder');
const devInput = document.getElementById('devFolder');
const prodCount = document.getElementById('prodCount');
const devCount = document.getElementById('devCount');

prodInput.addEventListener('change', () => { mapPROD = buildMap(prodInput.files); prodCount.textContent = `${mapPROD.size} archivos seleccionados`; });
devInput.addEventListener('change', () => { mapDEV = buildMap(devInput.files); devCount.textContent = `${mapDEV.size} archivos seleccionados`; });

function buildMap(fileList) {
    const m = new Map();
    for (const f of fileList) {
        const rel = f.webkitRelativePath ? f.webkitRelativePath.split('/').slice(1).join('/') : f.name;
        m.set(rel, f);
    }
    return m;
}

function withPrefix(prefix, relPath) {
    if (!prefix) return relPath;
    let p = prefix.replace(/\\+/g, '/');
    if (!p.endsWith('/')) p += '/';
    return p + relPath.replace(/^\/+/, '');
}

document.getElementById('btnComparar').addEventListener('click', async () => {
    const out = document.getElementById('outputFolder').value || '';

    const nombresPROD = [...mapPROD.keys()];
    const nombresDEV = [...mapDEV.keys()];

    const setPROD = new Set(nombresPROD.map(n => n.toLowerCase()));
    const setDEV = new Set(nombresDEV.map(n => n.toLowerCase()));

    const nuevos = nombresDEV.filter(n => !setPROD.has(n.toLowerCase())).map(n => withPrefix(out, n));
    const eliminados = nombresPROD.filter(n => !setDEV.has(n.toLowerCase())).map(n => withPrefix(out, n));

    const inter = nombresPROD.filter(n => setDEV.has(n.toLowerCase()));
    const modificados = [];
    for (const name of inter) {
        const devKey = nombresDEV.find(k => k.toLowerCase() === name.toLowerCase()) || name;
        const iguales = await archivosIgualesPorLinea(mapPROD.get(name), mapDEV.get(devKey));
        if (!iguales) modificados.push(withPrefix(out, name));
    }

    renderLista('listaNuevos', 'countNuevos', nuevos);
    renderLista('listaEliminados', 'countEliminados', eliminados);
    renderLista('listaModificados', 'countModificados', modificados);
});

function renderLista(idLista, idCount, arr) {
    document.getElementById(idLista).textContent = arr.length ? arr.join('\n') : '(Ninguno)';
    document.getElementById(idCount).textContent = `Cantidad: ${arr.length}`;
}

async function archivosIgualesPorLinea(file1, file2) {
    const text1 = await file1.text();
    const text2 = await file2.text();
    const lines1 = text1.replace(/\r/g, '').split('\n');
    const lines2 = text2.replace(/\r/g, '').split('\n');
    if (lines1.length !== lines2.length) return false;
    for (let i = 0; i < lines1.length; i++) if (lines1[i] !== lines2[i]) return false;
    return true;
}

function copiarTexto(id) {
    const texto = document.getElementById(id).textContent;
    navigator.clipboard.writeText(texto);

    Toastify({
        text: "Texto copiado al portapapeles!",
        duration: 2500,
        close: true,
        gravity: "bottom",
        position: "right",
        backgroundColor: "#4f46e5",
        stopOnFocus: true,
    }).showToast();
}

document.getElementById('btnLimpiar').addEventListener('click', () => {
    mapPROD.clear(); mapDEV.clear();
    prodInput.value = ''; devInput.value = '';
    prodCount.textContent = '0 archivos seleccionados';
    devCount.textContent = '0 archivos seleccionados';
    renderLista('listaNuevos', 'countNuevos', []);
    renderLista('listaEliminados', 'countEliminados', []);
    renderLista('listaModificados', 'countModificados', []);
});