// Password Protection for Settings
(function() {
    // CHANGE THIS PASSWORD (it will be hashed)
    const ADMIN_PASSWORD = 'xsnf.FyN!57W';
    
    // Simple hash function (for basic protection)
    function simpleHash(str) {
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
            const char = str.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash;
        }
        return hash.toString(36);
    }
    
    const HASHED_PASSWORD = simpleHash(ADMIN_PASSWORD);
    let isAuthenticated = false;
    
    // Check if already authenticated in this session
    const sessionAuth = sessionStorage.getItem('oracl_auth');
    if (sessionAuth === HASHED_PASSWORD) {
        isAuthenticated = true;
    }
    
    // Intercept settings button
    document.addEventListener('DOMContentLoaded', function() {
        const settingsBtn = document.getElementById('settingsBtn');
        const settingsModal = document.getElementById('settingsModal');
        const modalBackdrop = document.getElementById('modalBackdrop');
        
        if (settingsBtn) {
            // Remove any existing click handlers
            const newSettingsBtn = settingsBtn.cloneNode(true);
            settingsBtn.parentNode.replaceChild(newSettingsBtn, settingsBtn);
            
            newSettingsBtn.addEventListener('click', function(e) {
                e.preventDefault();
                e.stopPropagation();
                
                if (!isAuthenticated) {
                    // Show password prompt
                    showPasswordPrompt();
                } else {
                    // Allow access to settings
                    openSettings();
                }
            });
        }
        
        // Also protect direct modal opening
        const originalOpen = () => {
            if (settingsModal && modalBackdrop) {
                settingsModal.classList.remove('hidden');
                modalBackdrop.classList.remove('hidden');
            }
        };
        
        function openSettings() {
            originalOpen();
        }
        
        window.openSettings = openSettings;
    });
    
    function showPasswordPrompt() {
        const password = prompt('🔒 Enter admin password to access settings:');
        
        if (password === null) {
            // User cancelled
            return;
        }
        
        if (password === ADMIN_PASSWORD) {
            // Correct password
            isAuthenticated = true;
            sessionStorage.setItem('oracl_auth', HASHED_PASSWORD);
            
            // Open settings
            const settingsModal = document.getElementById('settingsModal');
            const modalBackdrop = document.getElementById('modalBackdrop');
            if (settingsModal && modalBackdrop) {
                settingsModal.classList.remove('hidden');
                modalBackdrop.classList.remove('hidden');
            }
            
            console.log('✅ Authenticated');
        } else {
            // Wrong password
            alert('❌ Incorrect password. Settings access denied.');
        }
    }
    
    // Add logout functionality
    window.logoutAdmin = function() {
        isAuthenticated = false;
        sessionStorage.removeItem('oracl_auth');
        alert('🔓 Logged out. Refresh page to continue as public user.');
    };
    
    console.log('🔒 Settings protected. Admin password required.');
})();
