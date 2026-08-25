export type MessageAction = {
  type: 'message';
  label: string;
  text: string;
};

export type RichMenuArea = {
  bounds: { x: number; y: number; width: number; height: number };
  action: MessageAction;
};

export type RichMenuConfig = {
  size: { width: number; height: number };
  selected: boolean;
  name: string;
  chatBarText: string;
  areas: RichMenuArea[];
};

export type RichMenuSummary = {
  richMenuId: string;
  name: string;
  chatBarText: string;
  selected: boolean;
};

