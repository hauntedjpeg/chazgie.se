import { getProjects } from "@/lib/projects"

import { DesktopIcons } from "./desktop-icons"
import { DesktopMenu } from "./desktop-menu"

/**
 * The whole screen. The wallpaper runs under the floating menubar; icons, the
 * right-click menu and windows (one per route slot) sit in the area below it.
 */
export function Desktop({ children }: { children: React.ReactNode }) {
  const projects = getProjects().map(({ slug, title }) => ({ slug, title }))

  return (
    <main className="os-desktop fixed inset-0 overflow-clip">
      <DesktopMenu>
        <div className="absolute inset-x-0 top-menubar bottom-0">
          <DesktopIcons projects={projects} />
        </div>
      </DesktopMenu>
      {/* Windows are positioned in this layer, below the floating menubar. */}
      <div
        id="desktop"
        className="pointer-events-none absolute inset-x-0 top-menubar bottom-0"
      >
        {children}
      </div>
    </main>
  )
}
