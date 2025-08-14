import { useLocation } from "wouter";
import { Trophy, Play, Users, User } from "lucide-react";

const navItems = [
  { path: "/leaderboard", icon: Trophy, label: "Leaderboard" },
  { path: "/study", icon: Play, label: "Study" },
  { path: "/friends", icon: Users, label: "Friends" },
  { path: "/profile", icon: User, label: "Profile" },
];

export default function Navigation() {
  const [location, setLocation] = useLocation();

  const isActive = (path: string) => {
    if (path === "/leaderboard") {
      return location === "/" || location === "/leaderboard";
    }
    return location === path;
  };

  return (
    <div className="fixed bottom-0 left-1/2 transform -translate-x-1/2 w-full max-w-md bg-white border-t border-gray-200">
      <div className="flex justify-around py-2">
        {navItems.map((item) => {
          const IconComponent = item.icon;
          const active = isActive(item.path);
          
          return (
            <button
              key={item.path}
              onClick={() => setLocation(item.path)}
              className={`flex flex-col items-center py-2 px-4 transition-colors ${
                active ? "text-accent-blue" : "text-gray-400 hover:text-gray-600"
              }`}
              data-testid={`nav-${item.label.toLowerCase()}`}
            >
              <IconComponent className="w-6 h-6 mb-1" />
              <span className="text-xs font-medium">{item.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}