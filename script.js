document.addEventListener('DOMContentLoaded', () => {
    const elements = {
        '水': { icon: '💧' },
        '火': { icon: '🔥' },
        '土': { icon: '🌍' },
        '氣': { icon: '💨' },
        '蒸氣': { icon: '☁️' },
        '泥漿': { icon: '🟤' },
        '能量': { icon: '⚡' },
        '磚塊': { icon: '🧱' },
        '壓力': { icon: '💨' },
        '石頭': { icon: '🪨' },
        '金屬': { icon: '🔩' },
        '生命': { icon: '🌱' },
    };

    const recipes = {
        '火+水': '蒸氣',
        '土+水': '泥漿',
        '氣+火': '能量',
        '火+泥漿': '磚塊',
        '氣+氣': '壓力',
        '壓力+土': '石頭',
        '火+石頭': '金屬',
        '水+土': '生命', // Simplified for initial gameplay
    };

    const initialElements = ['水', '火', '土', '氣'];
    let discoveredElements = new Set(initialElements);
    let workspaceElements = new Map();
    let nextWorkspaceId = 0;

    const elementList = document.getElementById('element-list');
    const workspaceCanvas = document.getElementById('workspace-canvas');
    const discoveredCountSpan = document.getElementById('discovered-count');
    const totalCountSpan = document.getElementById('total-count');
    const clearButton = document.getElementById('clear-workspace');
    const placeholder = document.querySelector('.placeholder');

    function renderElementList() {
        elementList.innerHTML = '';
        const sortedDiscovered = Array.from(discoveredElements).sort();
        sortedDiscovered.forEach(name => {
            const el = document.createElement('div');
            el.className = 'element-item';
            el.draggable = true;
            el.dataset.name = name;
            el.innerHTML = `
                <span class="element-icon">${elements[name].icon}</span>
                <span class="element-name">${name}</span>
            `;
            el.addEventListener('dragstart', handleDragStart);
            elementList.appendChild(el);
        });
        updateCounts();
    }

    function updateCounts() {
        discoveredCountSpan.textContent = discoveredElements.size;
        totalCountSpan.textContent = Object.keys(elements).length;
    }

    function handleDragStart(e) {
        e.dataTransfer.setData('text/plain', e.target.dataset.name);
        e.target.classList.add('dragging');
    }

    function handleDragEnd(e) {
        e.target.classList.remove('dragging');
    }

    workspaceCanvas.addEventListener('dragover', (e) => {
        e.preventDefault();
        workspaceCanvas.classList.add('drag-over');
    });

    workspaceCanvas.addEventListener('dragleave', () => {
        workspaceCanvas.classList.remove('drag-over');
    });

    workspaceCanvas.addEventListener('drop', (e) => {
        e.preventDefault();
        workspaceCanvas.classList.remove('drag-over');
        const name = e.dataTransfer.getData('text/plain');
        
        const targetItem = e.target.closest('.workspace-item');

        if (targetItem) {
            handleDropOnItem(name, targetItem);
        } else {
            createWorkspaceItem(name, e.clientX, e.clientY);
        }
    });

    function handleDropOnItem(droppedName, targetItem) {
        const targetName = targetItem.dataset.name;
        const key1 = `${droppedName}+${targetName}`;
        const key2 = `${targetName}+${droppedName}`;

        if (recipes[key1] || recipes[key2]) {
            const resultName = recipes[key1] || recipes[key2];
            const rect = targetItem.getBoundingClientRect();
            
            // Remove old items
            workspaceElements.delete(parseInt(targetItem.id));
            targetItem.remove();

            // Create new item
            const newItem = createWorkspaceItem(resultName, rect.left, rect.top, false);
            
            if (!discoveredElements.has(resultName)) {
                discoveredElements.add(resultName);
                renderElementList();
                showNotification(`新發現: ${resultName}!`, 'success');
            }
        } else {
            showNotification('無效的組合', 'error');
            // Animate failure
            targetItem.classList.add('shake-animation');
            setTimeout(() => targetItem.classList.remove('shake-animation'), 300);
        }
    }

    function createWorkspaceItem(name, x, y, isNewDrop = true) {
        if (placeholder) placeholder.style.display = 'none';

        const id = nextWorkspaceId++;
        const el = document.createElement('div');
        el.id = id;
        el.className = 'element-item workspace-item';
        el.dataset.name = name;
        el.innerHTML = `
            <span class="element-icon">${elements[name].icon}</span>
            <span class="element-name">${name}</span>
        `;

        const canvasRect = workspaceCanvas.getBoundingClientRect();
        if (isNewDrop) {
            el.style.left = `${x - canvasRect.left - 35}px`;
            el.style.top = `${y - canvasRect.top - 35}px`;
        } else {
            el.style.left = `${x - canvasRect.left}px`;
            el.style.top = `${y - canvasRect.top}px`;
        }

        workspaceCanvas.appendChild(el);
        workspaceElements.set(id, el);
        return el;
    }

    function showNotification(message, type) {
        const notificationArea = document.getElementById('notification-area');
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        notificationArea.appendChild(notification);
        setTimeout(() => notification.remove(), 4000);
    }

    clearButton.addEventListener('click', () => {
        workspaceCanvas.innerHTML = '<div class="placeholder">將元素拖到這裡</div>';
        workspaceElements.clear();
        document.querySelector('.placeholder').style.display = 'block';
    });

    // Add dragend listener to all potential draggable items
    document.addEventListener('dragend', (e) => {
        if (e.target.classList.contains('element-item')) {
            e.target.classList.remove('dragging');
        }
    });

    function init() {
        renderElementList();
    }

    init();
});
