/**
 * TRUE when the page runs inside an iframe (Canvas editor and previews).
 */
export const isEditor = () => window.self !== window.top;
