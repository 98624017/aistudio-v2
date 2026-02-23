import { lazy, Suspense, useMemo } from 'react';
import { useSearchParams } from 'react-router';
import { Sidebar } from '../components/layout/Sidebar';
import { TOOLS } from '@aistudio/shared';
import type { ToolId } from '@aistudio/shared';

/** Map of tool ID to lazy-loaded component */
const TOOL_COMPONENTS: Record<string, ReturnType<typeof lazy>> = {
  gif: lazy(() => import('../tools/gif').then((m) => ({ default: m.GifTool }))),
  ecommerce: lazy(() => import('../tools/ecommerce').then((m) => ({ default: m.EcommerceTool }))),
  wechat: lazy(() => import('../tools/wechat').then((m) => ({ default: m.WechatTool }))),
  xiaohongshu: lazy(() => import('../tools/xiaohongshu').then((m) => ({ default: m.XiaohongshuTool }))),
  studio: lazy(() => import('../tools/studio').then((m) => ({ default: m.StudioTool }))),
  mockup: lazy(() => import('../tools/mockup').then((m) => ({ default: m.MockupTool }))),
  portrait: lazy(() => import('../tools/portrait').then((m) => ({ default: m.PortraitTool }))),
  aipbr: lazy(() => import('../tools/aipbr').then((m) => ({ default: m.AIPBRTool }))),
  hdr: lazy(() => import('../tools/hdr').then((m) => ({ default: m.HDRTool }))),
  travel: lazy(() => import('../tools/travel').then((m) => ({ default: m.TravelTool }))),
  'cover-maker': lazy(() => import('../tools/cover-maker').then((m) => ({ default: m.CoverMakerTool }))),
  pawstudio: lazy(() => import('../tools/pawstudio').then((m) => ({ default: m.PawStudioTool }))),
  packing: lazy(() => import('../tools/packing').then((m) => ({ default: m.PackingTool }))),
  storyboard: lazy(() => import('../tools/storyboard').then((m) => ({ default: m.StoryboardTool }))),
  'prompt-master': lazy(() => import('../tools/prompt-master').then((m) => ({ default: m.PromptMasterTool }))),
};

function ToolLoader() {
  return (
    <div className="flex h-full items-center justify-center py-20">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
    </div>
  );
}

export function AIToolsPage() {
  const [searchParams] = useSearchParams();
  const toolId = (searchParams.get('tool') ?? TOOLS[0]?.id) as ToolId;
  const tool = TOOLS.find((t) => t.id === toolId);
  const ToolComponent = useMemo(() => TOOL_COMPONENTS[toolId], [toolId]);

  return (
    <div className="flex h-[calc(100dvh-3.5rem)]">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <div className="border-b border-[var(--color-border)] px-6 py-4">
          <h1 className="text-lg font-semibold text-white">
            {tool?.icon} {tool?.name ?? 'Select a Tool'}
          </h1>
          {tool && <p className="mt-0.5 text-sm text-gray-400">{tool.description}</p>}
        </div>
        <div className="flex-1 overflow-y-auto">
          {ToolComponent ? (
            <Suspense fallback={<ToolLoader />}>
              <ToolComponent />
            </Suspense>
          ) : (
            <div className="flex h-full items-center justify-center text-center text-gray-500">
              <div>
                <p className="mb-2 text-4xl">🛠️</p>
                <p className="text-lg font-medium text-gray-400">Tool not found</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
