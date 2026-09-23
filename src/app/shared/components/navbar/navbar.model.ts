export interface NavbarSection {
  title?: string;
  items: Array<{
    label: string;
    icon?: string;
    route?: string;
    active?: boolean;
    dotColor?: string;
  }>;
}
