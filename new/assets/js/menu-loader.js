// Menu loader script - supports multiple languages
// Usage: Set window.menuLanguage before loading this script ('en', 'ar', or 'he')

(function () {
    const language = window.menuLanguage || 'en';
    const languageLabels = {
        en: { from: 'From' },
        ar: { from: 'من' },
        he: { from: 'מ' }
    };

    // Check if RTL language
    const isRTL = language === 'he' || language === 'ar';

    // Load and render menu from JSON
    async function loadMenu() {
        try {
            const response = await fetch('menu.json');
            const menuData = await response.json();
            const container = document.getElementById('categories-list');

            // Set text direction for RTL languages
            if (isRTL) {
                container.setAttribute('dir', 'rtl');
            }

            menuData.forEach((category, index) => {
                // Add separator image between categories (not before the first one)
                if (index > 0) {
                    const separator = document.createElement('img');
                    separator.src = './assets/Untitled-2.png';
                    separator.alt = 'Separator';
                    separator.className = 'separator-image';
                    container.appendChild(separator);
                }

                // Create category section
                const categorySection = document.createElement('div');
                categorySection.className = 'category-section';

                // Category title
                const categoryTitle = document.createElement('h2');
                categoryTitle.className = 'category-title';
                categoryTitle.textContent = language === 'en'
                    ? category.name[language].toUpperCase()
                    : category.name[language];
                categorySection.appendChild(categoryTitle);

                // Category time/description (if available)
                if (category.time) {
                    const categoryDesc = document.createElement('p');
                    categoryDesc.className = 'category-description';
                    categoryDesc.textContent = `${languageLabels[language].from} ${category.time}`;
                    categorySection.appendChild(categoryDesc);
                }

                // Add menu items
                category.items.forEach((item) => {
                    const menuItem = document.createElement('div');
                    menuItem.className = 'menu-item';

                    // Item info container
                    const itemInfo = document.createElement('div');
                    itemInfo.className = 'item-info';

                    // Item name
                    const itemName = document.createElement('div');
                    itemName.className = 'item-name';
                    itemName.textContent = item.name[language];
                    itemInfo.appendChild(itemName);

                    // Item description (if available)
                    if (item.description && item.description[language]) {
                        const itemDesc = document.createElement('div');
                        itemDesc.className = 'item-description';
                        itemDesc.textContent = item.description[language];
                        itemInfo.appendChild(itemDesc);
                    }

                    menuItem.appendChild(itemInfo);

                    // Item price
                    const itemPrice = document.createElement('div');
                    itemPrice.className = 'item-price';
                    itemPrice.textContent = `${item.price.amount} ₪`;
                    menuItem.appendChild(itemPrice);

                    categorySection.appendChild(menuItem);
                });

                container.appendChild(categorySection);
            });
        } catch (error) {
            console.error('Error loading menu:', error);
        }
    }

    // Load menu when page is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', loadMenu);
    } else {
        loadMenu();
    }
})();
