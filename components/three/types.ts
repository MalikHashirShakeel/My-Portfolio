/* Kept apart from stage.ts so the page can use these without loading Three.js. */
export type SceneHandle<P> = { update: (props: P) => void; dispose: () => void };
export type SceneModule<P> = {
  create: (host: HTMLElement, props: P, step: (done: number) => void) => Promise<SceneHandle<P>>;
};

export const NO_GL = "WebGL 2 is not available";
