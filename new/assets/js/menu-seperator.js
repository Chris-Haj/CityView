// Generate separators dynamically
document.addEventListener('DOMContentLoaded', function () {
    // Find all separator containers
    const separatorContainers = document.querySelectorAll('[class^="separator"]');

    separatorContainers.forEach(container => {
        // Create outer div
        const outerDiv = document.createElement('div');
        outerDiv.className = 'elementor-element e-flex e-con-boxed e-con e-parent';

        // Create inner div
        const innerDiv = document.createElement('div');
        innerDiv.className = 'e-con-inner';

        // Create element div
        const elementDiv = document.createElement('div');
        elementDiv.className = 'elementor-element elementor-widget elementor-widget-image';

        // Create widget container
        const widgetContainer = document.createElement('div');
        widgetContainer.className = 'elementor-widget-container';

        // Create image
        const img = document.createElement('img');
        img.decoding = 'async';
        img.width = '1966';
        img.height = '170';
        img.src = './assets/Untitled-2.png';
        img.alt = '';

        // Build hierarchy
        widgetContainer.appendChild(img);
        elementDiv.appendChild(widgetContainer);
        innerDiv.appendChild(elementDiv);
        outerDiv.appendChild(innerDiv);

        // Append to container
        container.appendChild(outerDiv);
    });
});
