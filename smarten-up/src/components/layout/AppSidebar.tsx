import { NavLink, useLocation } from "react-router-dom"
import { useProgress } from "@/lib/progress"
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"
import { Home, Gamepad2, MessageCircle, BarChart3, Trophy, Brain, Star, Zap, Heart } from "lucide-react"

const navigationItems = [
  {
    title: "Dashboard",
    url: "/dashboard",
    icon: Home,
    description: "Overview & Stats",
  },
  {
    title: "Learning Games",
    url: "/learning",
    icon: Gamepad2,
    description: "Interactive Learning",
  },
  {
    title: "AI Assistant",
    url: "/assistant",
    icon: MessageCircle,
    description: "Get Help & Guidance",
  },
  {
    title: "Progress",
    url: "/progress",
    icon: BarChart3,
    description: "Track Your Journey",
  },
  {
    title: "Achievements",
    url: "/achievements",
    icon: Trophy,
    description: "Badges & Rewards",
  },
  {
    title: "Roadmap / Mind Map",
    url: "/roadmap",
    icon: Brain,
    description: "Generate learning paths",
  },
]

export function AppSidebar() {
  const { state } = useSidebar()
  const location = useLocation()
  const collapsed = state === "collapsed"
  const data = useProgress()

  const isActive = (path: string) => location.pathname === path

  return (
    <Sidebar
      className={`${collapsed ? "w-16" : "w-64"} transition-all duration-300 bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950`}
      collapsible="icon"
    >
      <SidebarContent className="bg-transparent border-r border-slate-700/50">
        {/* Logo Section */}
        <div className="pl-1 pt-4 border-b border-slate-700/50">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center shadow-lg shadow-blue-500/50">
                <Brain className="w-6 h-6 text-white" />
              </div>
              <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 flex items-center justify-center shadow-lg">
                <Star className="w-2.5 h-2.5 text-white fill-white" />
              </div>
            </div>
            {!collapsed && (
              <div className="flex-1 min-w-0">
                <span className="text-sm font-bold bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
                  Learn<span className="font-black">Reinforced</span>
                </span>
                <p className="text-xs text-slate-400 mt-0.5">Master Learning</p>
              </div>
            )}
          </div>
        </div>

        {/* Navigation */}
        <SidebarGroup className="py-4">
          <SidebarGroupLabel className="text-slate-400 text-xs font-semibold uppercase tracking-wider mb-3">
            Navigation
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-2">
              {navigationItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink
                      to={item.url}
                      className={({ isActive }) =>
                        `flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-300 group relative overflow-hidden ${
                          isActive
                            ? "bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-lg shadow-blue-500/40 scale-105"
                            : "text-slate-300 hover:text-white hover:bg-slate-800/60 hover:scale-102"
                        }`
                      }
                    >
                      {isActive(item.url) && (
                        <>
                          <div className="absolute inset-0 bg-gradient-to-r from-blue-600/30 to-cyan-600/30 animate-pulse" />
                          <div className="absolute -inset-1 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-lg opacity-0 group-hover:opacity-20 blur transition-opacity duration-300" />
                        </>
                      )}

                      <div className="relative z-10 flex items-center justify-center">
                        {isActive(item.url) ? (
                          <Heart
                            className="w-5 h-5 fill-current text-red-400 animate-bounce"
                            style={{ animationDuration: "2s" }}
                          />
                        ) : (
                          <item.icon className="w-5 h-5 shrink-0 group-hover:scale-110 transition-transform duration-200" />
                        )}
                      </div>

                      {!collapsed && (
                        <div className="flex-1 min-w-0 relative z-10">
                          <div className="font-medium text-sm">{item.title}</div>
                          {!isActive(item.url) && (
                            <div className="text-xs text-slate-400 group-hover:text-slate-300 truncate transition-colors duration-200">
                              {item.description}
                            </div>
                          )}
                        </div>
                      )}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Quick Stats */}
        {!collapsed && (
          <div className="mt-auto p-4 space-y-3 border-t border-slate-700/50">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-400" />
              <span className="text-xs font-semibold text-slate-300 uppercase tracking-wide">Today's Progress</span>
            </div>

            <div className="space-y-3">
              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <span className="text-xs text-slate-400">Games Played</span>
                  <span className="text-sm font-bold text-blue-400">{data.gamesPlayed}</span>
                </div>
                <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full"
                    style={{ width: `${Math.min((data.gamesPlayed / 10) * 100, 100)}%` }}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <span className="text-xs text-slate-400">Time Spent</span>
                  <span className="text-sm font-bold text-cyan-400">45m</span>
                </div>
                <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full"
                    style={{ width: "75%" }}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <span className="text-xs text-slate-400">XP Earned</span>
                  <span className="text-sm font-bold text-amber-400">{data.xp}</span>
                </div>
                <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-amber-500 to-orange-500 rounded-full"
                    style={{ width: "60%" }}
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </SidebarContent>
    </Sidebar>
  )
}
