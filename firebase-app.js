// Тестова заміна Firebase App: працює без мережі й без справжньої бази
export const initializeApp = (o, name) => ({ options: o || {}, name: name || "[DEFAULT]" });
export const getApp = () => ({ options: {} });
