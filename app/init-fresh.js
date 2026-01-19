// Fresh Start Initialization - Sets everything to starting values
(function() {
    // Wait for page to load
    window.addEventListener('DOMContentLoaded', function() {
        // Clear all stored data
        localStorage.clear();
        
        // Set initial values
        const setValue = (id, value) => {
            const el = document.getElementById(id);
            if (el) el.textContent = value;
        };
        
        // Top Metrics - Starting Values
        setValue('mBalance', '1.00 SOL');
        setValue('mBalanceSub', '$140.00 USD');
        setValue('mPnl', '+$0.00');
        setValue('mPnlSub', '0.00%');
        setValue('mWr', '0%');
        setValue('mWrSub', '0 wins / 0 trades');
        setValue('mTrades', '0');
        setValue('mTradesSub', 'waiting for first trade');
        setValue('mNext', 'Ready');
        setValue('mNextSub', 'scanning markets');
        setValue('mBest', 'None Yet');
        setValue('mBestSub', 'building history');
        
        // Hot Streak
        setValue('hotStreak', '0');
        
        // Neural Status
        setValue('neuralState', 'READY');
        setValue('neuralSub', 'Awaiting first signal');
        
        // Clear positions
        const posEmpty = document.getElementById('positionsEmpty');
        const posTable = document.getElementById('positionsTableWrap');
        if (posEmpty) posEmpty.classList.remove('hidden');
        if (posTable) posTable.classList.add('hidden');
        
        // Clear recent trades list
        const recentList = document.getElementById('recentList');
        if (recentList) {
            recentList.innerHTML = '<div style="text-align:center;padding:40px;color:#7f97c6;">No trades yet - waiting for first signal</div>';
        }
        
        // Clear history table
        const historyTable = document.getElementById('historyTable');
        if (historyTable) {
            const tbody = historyTable.querySelector('tbody');
            if (tbody) tbody.innerHTML = '<tr><td colspan="8" style="text-align:center;padding:40px;color:#7f97c6;">No trade history yet</td></tr>';
        }
        setValue('histCount', '0 trades');
        setValue('pageNum', '1');
        setValue('pageTotal', '1');
        
        // Bot Evolution - Reset XP
        setValue('tierTitle', 'Beginner');
        setValue('tierSub', 'Starting Journey');
        setValue('tierBadge', 'Level 1');
        setValue('xpText', '0 XP');
        const xpBar = document.getElementById('xpBar');
        if (xpBar) xpBar.style.width = '0%';
        
        // Stats
        setValue('statAcc', '0%');
        setValue('statAdapt', '0%');
        setValue('statRisk', 'Low');
        
        // Learning Status
        setValue('lsSuccess', '0');
        setValue('lsBlocked', '0');
        setValue('lsTesting', '0');
        
        // Strategy Performance
        const stratsContainer = document.getElementById('strats');
        if (stratsContainer) {
            stratsContainer.innerHTML = `
                <div class="mini"><div class="muted tiny">CORE</div><div class="n">0%</div></div>
                <div class="mini"><div class="muted tiny">SCALP</div><div class="n">0%</div></div>
                <div class="mini"><div class="muted tiny">CONV</div><div class="n">0%</div></div>
                <div class="mini"><div class="muted tiny">REACT</div><div class="n">0%</div></div>
            `;
        }
        
        // Insights
        setValue('insightsText', 'System initialized. Ready to analyze market signals and execute trades. Waiting for first opportunity...');
        setValue('cycleBadge', 'Cycle 1');
        
        // Learning panels
        const learnLeft = document.getElementById('learnLeft');
        const learnRight = document.getElementById('learnRight');
        if (learnLeft) learnLeft.innerHTML = '<div class="muted tiny" style="padding:20px;text-align:center;">No patterns learned yet</div>';
        if (learnRight) learnRight.innerHTML = '<div class="muted tiny" style="padding:20px;text-align:center;">Building knowledge base</div>';
        
        console.log('✅ Fresh start initialized - 1 SOL balance, all values reset');
    });
})();
