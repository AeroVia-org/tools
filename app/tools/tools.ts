import {
  FaBroadcastTower,
  FaCalculator,
  FaCamera,
  FaCompass,
  FaDraftingCompass,
  FaMapMarkedAlt,
  FaPaperPlane,
  FaPlaneDeparture,
  FaRocket,
  FaSatellite,
  FaStar,
  FaTools,
} from "react-icons/fa";
import type { IconType } from "react-icons/lib";
import { TOOL_CATALOG } from "@packages/backend/tools";
import type { BaseTool } from "@packages/backend/tools";

type Tool = BaseTool & {
  icon: IconType;
};

const categoryIconMap: Record<BaseTool["category"], IconType> = {
  "General Utilities": FaCalculator,
  "Atmospheric & Flight": FaPlaneDeparture,
  Aerodynamics: FaDraftingCompass,
  Propulsion: FaRocket,
  "Orbital Mechanics": FaSatellite,
  Structures: FaTools,
  Communications: FaBroadcastTower,
  "Mission Planning": FaMapMarkedAlt,
  Astronomy: FaStar,
  Navigation: FaCompass,
  "UAV Operations": FaPaperPlane,
  "Photography / Imaging": FaCamera,
};

export const allTools: Tool[] = TOOL_CATALOG.map((tool) => ({
  ...tool,
  icon: categoryIconMap[tool.category],
}));

export function getToolByKey(key: string): Tool {
  return allTools.find((tool) => tool.key === key)!;
}
