let selectedPriority = 'Normal';
const notes = [];

const noteInput = document.getElementById('noteInput');
const priorityButtons = document.querySelectorAll('.priority-button');
const notesContainer = document.getElementById('notesContainer');
const addNoteButton = document.getElementById('addNoteButton');
const saveToFileButton = document.getElementById('saveToFileButton');
const saveToXlsButton = document.getElementById('saveToXlsButton'); // <-- Novo botão XLS

// Evento de clique nos botões de prioridade
priorityButtons.forEach(button => {
    button.addEventListener('click', () => {
        selectedPriority = button.dataset.priority;
        priorityButtons.forEach(btn => btn.classList.remove('selected'));
        button.classList.add('selected');
    });
});

// Adicionar nova nota
addNoteButton.addEventListener('click', () => {
    const text = noteInput.value.trim();
    if (text) {
        const now = new Date();
        const hora = now.toLocaleTimeString('pt-BR', {
            hour: '2-digit',
            minute: '2-digit'
        });

        const note = {
            text,
            priority: selectedPriority,
            time: hora
        };

        notes.push(note);
        renderNotes();
        noteInput.value = '';
        selectedPriority = 'Normal';
        priorityButtons.forEach(btn => {
            btn.classList.remove('selected');
            if (btn.dataset.priority === 'Normal') btn.classList.add('selected');
        });
    }
});

// Renderizar todas as notas
function renderNotes() {
    notesContainer.innerHTML = '';
    notes.forEach((note, index) => {
        const noteDiv = document.createElement('div');
        noteDiv.className = `note ${note.priority.toLowerCase()}`;

        const priorityText = document.createElement('div');
        priorityText.className = 'note-priority';
        priorityText.textContent = `Periodo: ${note.priority}`;

        const noteText = document.createElement('div');
        noteText.className = 'note-text';
        noteText.textContent = note.text;

        const timeText = document.createElement('div');
        timeText.className = 'note-time';
        timeText.textContent = `Adicionado às ${note.time}`;

        const actionsDiv = document.createElement('div');
        actionsDiv.className = 'note-actions';

        const copyBtn = document.createElement('button');
        copyBtn.textContent = 'Copiar';
        copyBtn.onclick = () => {
            navigator.clipboard.writeText(note.text);
            alert('Texto copiado para a área de transferência.');
        };

        const shareBtn = document.createElement('button');
        shareBtn.textContent = 'Enviar';
        shareBtn.onclick = () => {
            if (navigator.share) {
                navigator.share({
                    title: 'Nota',
                    text: note.text
                }).catch(() => alert('Não foi possível compartilhar a nota.'));
            } else {
                alert('Recurso de compartilhamento não suportado no seu navegador.');
            }
        };

        const deleteBtn = document.createElement('button');
        deleteBtn.textContent = 'Excluir';
        deleteBtn.style.color = 'red';
        deleteBtn.onclick = () => {
            if (confirm('Tem certeza que deseja excluir esta nota?')) {
                notes.splice(index, 1);
                renderNotes();
            }
        };

        actionsDiv.append(copyBtn, shareBtn, deleteBtn);
        noteDiv.append(priorityText, noteText, timeText, actionsDiv);
        notesContainer.appendChild(noteDiv);
    });
}

// Salvar todas as notas em um arquivo .txt
saveToFileButton.addEventListener('click', () => {
    if (notes.length === 0) {
        alert('Nenhuma nota para salvar.');
        return;
    }

    let content = 'Lista de Notas:\n\n';
    notes.forEach((note, i) => {
        content += `Nota ${i + 1}:\n`;
        content += `Prioridade: ${note.priority}\n`;
        content += `Texto: ${note.text}\n`;
        content += `Horário: ${note.time}\n`;
        content += `---------------------------\n`;
    });

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.download = 'notas.txt';
    link.click();

    URL.revokeObjectURL(url);
});

// NOVO: Salvar todas as notas em um arquivo .xls
saveToXlsButton.addEventListener('click', () => {
    if (notes.length === 0) {
        alert('Nenhuma nota para salvar.');
        return;
    }

    let table = `
    <html xmlns:x="urn:schemas-microsoft-com:office:excel">
    <head>
        <meta charset="UTF-8">
    </head>
    <body>
        <table border="1">
            <tr>
                <th>#</th>
                <th>Prioridade</th>
                <th>Texto</th>
                <th>Horário</th>
            </tr>`;


    notes.forEach((note, index) => {
        table += `
            <tr>
                <td>${index + 1}</td>
                <td>${note.priority}</td>
                <td>${note.text}</td>
                <td>${note.time}</td>
            </tr>`;
    });

    table += `</table>`;

    const blob = new Blob([table], { type: 'application/vnd.ms-excel' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.download = 'notas.xls';
    link.click();

    URL.revokeObjectURL(url);
});
