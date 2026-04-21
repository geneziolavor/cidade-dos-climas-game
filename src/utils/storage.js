/**
 * Utilitário seguro para localStorage
 * Previne erros de parsing e storage cheio
 */
export const safeStorage = {
    /**
     * Obtém item do localStorage como JSON
     * @param {string} key - Chave do storage
     * @param {*} fallback - Valor padrão se não existir ou inválido
     * @returns {*} Valor parseado ou fallback
     */
    getJSON(key, fallback = null) {
        try {
            const item = localStorage.getItem(key);
            if (item === null) return fallback;
            const parsed = JSON.parse(item);
            return parsed;
        } catch (e) {
            console.warn(`[safeStorage] Erro ao ler "${key}":`, e);
            return fallback;
        }
    },

    /**
     * Salva item no localStorage como JSON
     * @param {string} key - Chave do storage
     * @param {*} value - Valor a salvar
     * @returns {boolean} True se salvou com sucesso
     */
    setJSON(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (e) {
            console.error(`[safeStorage] Erro ao salvar "${key}":`, e);
            return false;
        }
    },

    /**
     * Obtém string do localStorage
     * @param {string} key - Chave do storage
     * @param {string} fallback - Valor padrão
     * @returns {string} Valor ou fallback
     */
    getString(key, fallback = '') {
        try {
            return localStorage.getItem(key) || fallback;
        } catch (e) {
            console.warn(`[safeStorage] Erro ao ler "${key}":`, e);
            return fallback;
        }
    },

    /**
     * Remove item do localStorage
     * @param {string} key - Chave a remover
     */
    remove(key) {
        try {
            localStorage.removeItem(key);
        } catch (e) {
            console.warn(`[safeStorage] Erro ao remover "${key}":`, e);
        }
    },

    /**
     * Limpa todo o localStorage do jogo
     */
    clearGame() {
        const keys = ['gameUsers', 'currentUser', 'totalScore', 'unlockedLevels', 'soundEnabled', 'selectedCharacter'];
        keys.forEach(key => this.remove(key));
    }
};
