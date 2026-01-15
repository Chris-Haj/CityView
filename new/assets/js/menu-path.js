// Menu button configurations
const menuButtons = [
    {
        id: '413bf20',
        containerId: '91466c7',
        href: './arabicMenu.html',
        text: 'العربية'
    },
    {
        id: '2151c2c',
        containerId: 'cfacee7',
        href: './englishMenu.html',
        text: 'English'
    },
    {
        id: '1f5c7a9',
        containerId: 'b6cfeb2',
        href: './hebrewMenu.html',
        text: 'עברית'
    }
];

// Generate menu buttons dynamically
document.addEventListener('DOMContentLoaded', function () {
    const container = document.getElementById('menu-buttons');
    if (!container) return;

    menuButtons.forEach(btn => {
        // Create outer container div
        const outerDiv = document.createElement('div');
        outerDiv.className = 'elementor-element elementor-element-' + btn.containerId + ' e-flex e-con-boxed e-con e-parent';
        outerDiv.dataset.id = btn.containerId;

        // Create inner div
        const innerDiv = document.createElement('div');
        innerDiv.className = 'e-con-inner';

        // Create button element div
        const buttonElement = document.createElement('div');
        buttonElement.className = 'elementor-element elementor-align-center elementor-widget elementor-widget-button';
        buttonElement.dataset.id = btn.id;

        // Create widget container
        const widgetContainer = document.createElement('div');
        widgetContainer.className = 'elementor-widget-container';

        // Create button wrapper
        const buttonWrapper = document.createElement('div');
        buttonWrapper.className = 'elementor-button-wrapper';

        // Create button link
        const link = document.createElement('a');
        link.className = 'elementor-button elementor-button-link elementor-size-sm';
        link.href = btn.href;
        link.style.padding = '17px 28px';
        link.style.margin = '-13px';
        link.style.fontSize = '20px';
        link.style.borderRadius = '15px';

        // Create button content wrapper
        const contentWrapper = document.createElement('span');

        // Create button text span
        const textSpan = document.createElement('span');
        textSpan.textContent = btn.text;

        // Build the hierarchy
        contentWrapper.appendChild(textSpan);
        link.appendChild(contentWrapper);
        buttonWrapper.appendChild(link);
        widgetContainer.appendChild(buttonWrapper);
        buttonElement.appendChild(widgetContainer);
        innerDiv.appendChild(buttonElement);
        outerDiv.appendChild(innerDiv);

        // Append to container
        container.appendChild(outerDiv);
    });
});
