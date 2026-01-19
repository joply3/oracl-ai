// Reset all stored data on page load
localStorage.removeItem('ORACL_SLIME_STATS_V34');
localStorage.removeItem('oracl_trencher_cfg_v3');
localStorage.removeItem('oracl_trencher_history_v3');

// Copy to clipboard function
window.copyToClipboard = function(text, buttonElement) {
    navigator.clipboard.writeText(text).then(() => {
        const originalHTML = buttonElement.innerHTML;
        buttonElement.innerHTML = '✓ Copied!';
        buttonElement.style.color = '#46ffb6';
        setTimeout(() => {
            buttonElement.innerHTML = originalHTML;
            buttonElement.style.color = '';
        }, 2000);
    }).catch(() => {
        alert('Failed to copy. Please copy manually: ' + text);
    });
};

// Open DexScreener for token
window.openDexScreener = function(tokenAddress) {
    window.open('https://dexscreener.com/solana/' + tokenAddress, '_blank');
};

// Make all navigation buttons work
document.addEventListener('DOMContentLoaded', function() {
    // Navigation pills - scroll to sections
    document.querySelectorAll('.pill[data-scroll]').forEach(pill => {
        pill.addEventListener('click', function() {
            const target = document.querySelector(this.dataset.scroll);
            if (target) {
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });
    
    // Make token addresses copyable and clickable
    setTimeout(() => {
        enhanceTokenAddresses();
    }, 1000);
});

function enhanceTokenAddresses() {
    // Find all token displays and add copy/link functionality
    document.querySelectorAll('.item, .table td').forEach(element => {
        const text = element.textContent;
        // Look for Solana addresses (base58, typically 32-44 characters)
        const addressMatch = text.match(/[1-9A-HJ-NP-Za-km-z]{32,44}/);
        if (addressMatch) {
            const address = addressMatch[0];
            const tokenName = text.split(address)[0].trim();
            
            if (tokenName && element.querySelector('.t')) {
                const nameElement = element.querySelector('.t');
                const addressElement = element.querySelector('.m') || nameElement.nextElementSibling;
                
                // Make name clickable to DexScreener
                if (nameElement && !nameElement.dataset.enhanced) {
                    nameElement.style.cursor = 'pointer';
                    nameElement.style.textDecoration = 'underline';
                    nameElement.title = 'View on DexScreener';
                    nameElement.onclick = () => openDexScreener(address);
                    nameElement.dataset.enhanced = 'true';
                }
                
                // Add copy button for address
                if (addressElement && !addressElement.dataset.enhanced) {
                    const copyBtn = document.createElement('span');
                    copyBtn.innerHTML = ' 📋';
                    copyBtn.style.cursor = 'pointer';
                    copyBtn.style.opacity = '0.6';
                    copyBtn.title = 'Copy address';
                    copyBtn.onclick = (e) => {
                        e.stopPropagation();
                        copyToClipboard(address, copyBtn);
                    };
                    addressElement.appendChild(copyBtn);
                    addressElement.dataset.enhanced = 'true';
                }
            }
        }
    });
}

// Re-enhance when content changes
const observer = new MutationObserver(() => {
    enhanceTokenAddresses();
});

document.addEventListener('DOMContentLoaded', () => {
    const listElements = document.querySelectorAll('.list, .table');
    listElements.forEach(el => {
        observer.observe(el, { childList: true, subtree: true });
    });
});
