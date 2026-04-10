(function () {
    const DATA_MUTATION_EVENT = 'app:data-mutated';

    function getToken() {
        return localStorage.getItem('token');
    }

    function roleNameToId(roleName) {
        if (!roleName) {
            return 0;
        }
        const map = {
            NON_PLAYER: 1,
            PLAYER: 2,
            COACH: 3,
            CHAIRMAN_ASSISTANT: 4,
            MEMBER_ASSISTANT: 5,
            YOUTH_PLAYER: 6
        };
        return map[String(roleName).trim()] || 0;
    }

    function getRoleIdFromToken() {
        const token = localStorage.getItem('token');
        if (!token) {
            return 0;
        }
        try {
            const parts = token.split('.');
            if (parts.length < 2) {
                return 0;
            }
            let base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
            const padding = base64.length % 4;
            if (padding) {
                base64 += '='.repeat(4 - padding);
            }
            const json = decodeURIComponent(
                atob(base64)
                    .split('')
                    .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
                    .join('')
            );
            const payload = JSON.parse(json);
            return roleNameToId(payload.role);
        } catch (e) {
            return 0;
        }
    }

    function getRoleId() {
        // Prefer JWT role claim so sidebar matches the real account even if localStorage roleId is stale
        const fromToken = getRoleIdFromToken();
        if (fromToken > 0) {
            localStorage.setItem('roleId', String(fromToken));
            return fromToken;
        }
        const raw = localStorage.getItem('roleId') ?? localStorage.getItem('role_id') ?? '';
        const parsed = Number.parseInt(String(raw).trim(), 10);
        return Number.isNaN(parsed) ? 0 : parsed;
    }

    function hasDeletePermission() {
        return getRoleId() === 5;
    }

    function isAdmin() {
        return getRoleId() === 5;
    }

    function isCoach() {
        return getRoleId() === 3;
    }

    function isMatchAssistant() {
        return getRoleId() === 4;
    }

    function getRoleLabelById(roleId) {
        switch (roleId) {
            case 1: return 'NON_PLAYER';
            case 2: return 'PLAYER';
            case 3: return 'COACH';
            case 4: return 'CHAIRMAN_ASSISTANT';
            case 5: return 'MEMBER_ASSISTANT';
            case 6: return 'YOUTH_PLAYER';
            default: return 'UNKNOWN_ROLE';
        }
    }

    function triggerRealtimeRefresh(reason = 'manual') {
        window.dispatchEvent(new CustomEvent(DATA_MUTATION_EVENT, {
            detail: {
                reason,
                timestamp: Date.now()
            }
        }));
    }

    function onDataMutated(callback, delayMs = 250) {
        let timer = null;
        const listener = () => {
            if (timer) {
                clearTimeout(timer);
            }
            timer = setTimeout(() => {
                callback();
            }, delayMs);
        };
        window.addEventListener(DATA_MUTATION_EVENT, listener);
        return function unsubscribe() {
            window.removeEventListener(DATA_MUTATION_EVENT, listener);
            if (timer) {
                clearTimeout(timer);
            }
        };
    }

    if (!window.__appCommonFetchWrapped) {
        const originalFetch = window.fetch.bind(window);
        window.fetch = async function(...args) {
            const response = await originalFetch(...args);
            try {
                const input = args[0];
                const init = args[1] || {};
                const method = String(init.method || 'GET').toUpperCase();
                const url = typeof input === 'string' ? input : (input && input.url ? input.url : '');
                const isWriteMethod = method === 'POST' || method === 'PUT' || method === 'PATCH' || method === 'DELETE';
                if (response.ok && isWriteMethod && url.includes('/api/')) {
                    triggerRealtimeRefresh(`${method} ${url}`);
                }
            } catch (error) {
                console.error('Global mutation dispatch failed:', error);
            }
            return response;
        };
        window.__appCommonFetchWrapped = true;
    }

    window.AppCommon = {
        getToken,
        getRoleId,
        getRoleLabelById,
        isAdmin,
        isCoach,
        isMatchAssistant,
        hasDeletePermission,
        triggerRealtimeRefresh,
        onDataMutated
    };
})();
