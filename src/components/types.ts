export type NavSection = { anchor: string; code: string; title: string; depth: number };
export type NavItem = { anchor: string; code: string; title: string; sections: NavSection[] };
export type NavGroup = { id: string; label: string; items: NavItem[] };
