import { createFileRoute } from '@tanstack/react-router';
// The route generator supplies the route literal types during Vite builds.
// @ts-expect-error Generated route types are unavailable before the first build.
export const Route=createFileRoute('/')({component:()=>null});
