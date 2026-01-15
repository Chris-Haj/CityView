// Menu header loader - injects video and logo sections
(function () {
    function loadMenuHeader() {
        const container = document.querySelector('[data-elementor-id="12255"]');
        if (!container) return;

        // Create video section
        const videoSection = document.createElement('div');
        videoSection.className = 'elementor-element elementor-element-15d62fce e-flex e-con-boxed e-con e-parent e-lazyloaded';
        videoSection.setAttribute('data-id', '15d62fce');
        videoSection.setAttribute('data-element_type', 'container');
        videoSection.innerHTML = `
        <div class="e-con-inner">
        <div class="elementor-element elementor-element-15122af6 elementor-widget elementor-widget-video"
            data-id="15122af6" data-element_type="widget" data-widget_type="video.default">
            <div class="elementor-widget-container">
                <div class="elementor-wrapper elementor-open-inline">
                    <iframe
                        width="1521"
                        height="622"
                        src="https://www.youtube.com/embed/mPbUGlqF5iQ?autoplay=1&mute=1&loop=1&playlist=mPbUGlqF5iQ&controls=0&rel=0"
                        title="cityview"
                        frameborder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        referrerpolicy="strict-origin-when-cross-origin"
                        allowfullscreen>
                    </iframe>
                </div>

            </div>
        </div>
    </div>
        `;

        // Create image section
        const imageSection = document.createElement('div');
        imageSection.className = 'elementor-element elementor-element-6a6ddf74 e-flex e-con-boxed e-con e-parent e-lazyloaded';
        imageSection.setAttribute('data-id', '6a6ddf74');
        imageSection.setAttribute('data-element_type', 'container');
        imageSection.innerHTML = `
            <div class="e-con-inner">
                <div class="elementor-element elementor-element-272a40dc elementor-widget__width-initial elementor-widget-mobile__width-initial elementor-widget elementor-widget-image"
                    data-id="272a40dc" data-element_type="widget" data-widget_type="image.default">
                    <div class="elementor-widget-container">
                        <img fetchpriority="high" decoding="async" width="670" height="349"
                            src="./assets/CAVEARMENUGOLD.png" class="attachment-full size-full wp-image-11859" alt="">
                    </div>
                </div>
            </div>
        `;
        // Create back button section
        const buttonSection = document.createElement('div');
        buttonSection.className = 'elementor-element e-flex e-con-boxed e-con e-parent';
        buttonSection.style.textAlign = 'center';
        buttonSection.style.margin = '20px 0';
        buttonSection.innerHTML = `
            <div class="e-con-inner">
                <a href="index.html" class="menu-back-button" style="
                    display: inline-block;
                    padding: 12px 30px;
                    background-color: #4db8b8;
                    color: white;
                    text-decoration: none;
                    border-radius: 5px;
                    font-family: sans-serif;
                    font-size: 16px;
                    font-weight: 500;
                    transition: background-color 0.3s ease;
                    cursor: pointer;
                " onmouseover="this.style.backgroundColor='#3a9a9a'" onmouseout="this.style.backgroundColor='#4db8b8'">
                    ←
                </a>
            </div>
        `;

        // Insert at the beginning of container
        container.insertBefore(buttonSection, container.firstChild);
        container.insertBefore(imageSection, container.firstChild);
        container.insertBefore(videoSection, container.firstChild);
    }

    // Load when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', loadMenuHeader);
    } else {
        loadMenuHeader();
    }
})();
